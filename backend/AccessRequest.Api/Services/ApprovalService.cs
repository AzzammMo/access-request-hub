
using AccessRequest.Api.Data;
using AccessRequest.Api.DTOs;
using AccessRequest.Api.Entities;
using AccessRequest.Api.Enums;
using Microsoft.EntityFrameworkCore;
using AccessRequestEntity = AccessRequest.Api.Entities.AccessRequest;

namespace AccessRequest.Api.Services;

public class ApprovalService : IApprovalService
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUserService;

    public ApprovalService(
        ApplicationDbContext db,
        ICurrentUserService currentUserService)
    {
        _db = db;
        _currentUserService = currentUserService;
    }

    // =============================================
    // APPROVAL INBOX
    // =============================================

    public async Task<ServiceResult<List<AccessRequestResponse>>>
        GetInboxAsync(CancellationToken cancellationToken = default)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
            return ServiceResult<List<AccessRequestResponse>>.Fail(
                401, "Authentication required.");

        if (user.Role != UserRole.Manager &&
            user.Role != UserRole.SystemOwner)
            return ServiceResult<List<AccessRequestResponse>>.Fail(
                403, "You are not authorized to access approval inbox.");

        var query = _db.AccessRequests
            .AsNoTracking()
            .Where(x =>
                x.Status == RequestStatus.Pending &&
                x.AssignedApproverId == user.Id);

        if (user.Role == UserRole.Manager)
        {
            query = query.Where(x =>
                x.CurrentApprovalStage == ApprovalStage.Manager &&
                x.Requester.ManagerId == user.Id);
        }
        else
        {
            query = query.Where(x =>
                x.CurrentApprovalStage == ApprovalStage.SystemOwner &&
                x.Application.SystemOwnerId == user.Id);
        }

        var requests = await query
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .Include(x => x.AssignedApprover)
            .OrderBy(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return ServiceResult<List<AccessRequestResponse>>.Ok(
            requests.Select(MapRequest).ToList());
    }

    // =============================================
    // APPROVE
    // =============================================

    public async Task<ServiceResult<AccessRequestResponse>> ApproveAsync(
        int id,
        ApprovalActionDto dto,
        CancellationToken cancellationToken = default)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
            return ServiceResult<AccessRequestResponse>.Fail(
                401, "Authentication required.");

        await using var transaction =
            await _db.Database.BeginTransactionAsync(cancellationToken);

        var request = await _db.AccessRequests
            .AsNoTracking()
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (request == null)
            return ServiceResult<AccessRequestResponse>.Fail(
                404, "Access request not found.");

        if (request.RequesterId == user.Id)
            return ServiceResult<AccessRequestResponse>.Fail(
                403, "Requester cannot approve their own request.");

        if (request.Status != RequestStatus.Pending)
            return ServiceResult<AccessRequestResponse>.Fail(
                409, "Request is already in a terminal state.");

        if (request.Version != dto.Version)
            return ServiceResult<AccessRequestResponse>.Fail(
                409, "Request version is stale. Refresh and try again.");

        var isManagerApproval =
            request.CurrentApprovalStage == ApprovalStage.Manager &&
            user.Role == UserRole.Manager &&
            request.Requester.ManagerId == user.Id &&
            request.AssignedApproverId == user.Id;

        var isOwnerApproval =
            request.CurrentApprovalStage == ApprovalStage.SystemOwner &&
            user.Role == UserRole.SystemOwner &&
            request.Application.SystemOwnerId == user.Id &&
            request.AssignedApproverId == user.Id;

        if (!isManagerApproval && !isOwnerApproval)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                403, "You are not the assigned approver for this stage.");
        }

        var fromStatus = request.Status;
        var fromStage = request.CurrentApprovalStage;

        var highRisk =
            request.Environment == AccessEnvironment.Production ||
            request.AccessLevel == AccessLevel.Admin;

        var needsSystemOwner =
            isManagerApproval && highRisk;

        var nextStatus = needsSystemOwner
            ? RequestStatus.Pending
            : RequestStatus.Approved;

        var nextStage = needsSystemOwner
            ? ApprovalStage.SystemOwner
            : fromStage;

        int? nextApproverId = needsSystemOwner
            ? request.Application.SystemOwnerId
            : null;

        if (needsSystemOwner)
        {
            if (nextApproverId == null ||
                nextApproverId == user.Id)
            {
                return ServiceResult<AccessRequestResponse>.Fail(
                    409, "Invalid System Owner assignment.");
            }
        }

        var now = DateTime.UtcNow;

        // Atomic conditional update:
        // Only one action can update the same version.
        var affected = await _db.AccessRequests
            .Where(x =>
                x.Id == id &&
                x.Version == dto.Version &&
                x.Status == RequestStatus.Pending &&
                x.AssignedApproverId == user.Id &&
                x.CurrentApprovalStage == fromStage)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(x => x.Status, nextStatus)
                .SetProperty(x => x.CurrentApprovalStage, nextStage)
                .SetProperty(x => x.AssignedApproverId, nextApproverId)
                .SetProperty(x => x.Version, x => x.Version + 1)
                .SetProperty(x => x.UpdatedAtUtc, now),
                cancellationToken);

        if (affected != 1)
        {
            await transaction.RollbackAsync(cancellationToken);

            return ServiceResult<AccessRequestResponse>.Fail(
                409, "Concurrent action detected. Refresh the request.");
        }

        var audit = new AuditEvent
        {
            AccessRequestId = id,
            ActorId = user.Id,
            Action = "Approved",
            FromStatus = fromStatus,
            ToStatus = nextStatus,
            FromStage = fromStage,
            ToStage = nextStage,
            Reason = dto.Reason,
            CreatedAtUtc = now
        };

        _db.AuditEvents.Add(audit);

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        var updated = await _db.AccessRequests
            .AsNoTracking()
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .Include(x => x.AssignedApprover)
            .SingleAsync(x => x.Id == id, cancellationToken);

        return ServiceResult<AccessRequestResponse>.Ok(
            MapRequest(updated),
            needsSystemOwner
                ? "Manager approved. Request forwarded to System Owner."
                : "Request approved successfully.");
    }

    // =============================================
    // REJECT
    // =============================================

    public async Task<ServiceResult<AccessRequestResponse>> RejectAsync(
        int id,
        ApprovalActionDto dto,
        CancellationToken cancellationToken = default)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
            return ServiceResult<AccessRequestResponse>.Fail(
                401, "Authentication required.");

        if (string.IsNullOrWhiteSpace(dto.Reason))
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "Rejection reason is required.");

        if (dto.Reason.Trim().Length > 1000)
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "Rejection reason cannot exceed 1000 characters.");

        await using var transaction =
            await _db.Database.BeginTransactionAsync(cancellationToken);

        var request = await _db.AccessRequests
            .AsNoTracking()
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (request == null)
            return ServiceResult<AccessRequestResponse>.Fail(
                404, "Access request not found.");

        if (request.RequesterId == user.Id)
            return ServiceResult<AccessRequestResponse>.Fail(
                403, "Requester cannot reject their own request.");

        if (request.Status != RequestStatus.Pending)
            return ServiceResult<AccessRequestResponse>.Fail(
                409, "Request is already in a terminal state.");

        if (request.Version != dto.Version)
            return ServiceResult<AccessRequestResponse>.Fail(
                409, "Request version is stale. Refresh and try again.");

        var isManagerApproval =
            request.CurrentApprovalStage == ApprovalStage.Manager &&
            user.Role == UserRole.Manager &&
            request.Requester.ManagerId == user.Id &&
            request.AssignedApproverId == user.Id;

        var isOwnerApproval =
            request.CurrentApprovalStage == ApprovalStage.SystemOwner &&
            user.Role == UserRole.SystemOwner &&
            request.Application.SystemOwnerId == user.Id &&
            request.AssignedApproverId == user.Id;

        if (!isManagerApproval && !isOwnerApproval)
            return ServiceResult<AccessRequestResponse>.Fail(
                403, "You are not the assigned approver for this stage.");

        var fromStatus = request.Status;
        var fromStage = request.CurrentApprovalStage;
        var now = DateTime.UtcNow;

        var affected = await _db.AccessRequests
            .Where(x =>
                x.Id == id &&
                x.Version == dto.Version &&
                x.Status == RequestStatus.Pending &&
                x.AssignedApproverId == user.Id &&
                x.CurrentApprovalStage == fromStage)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(x => x.Status, RequestStatus.Rejected)
                .SetProperty(x => x.AssignedApproverId, (int?)null)
                .SetProperty(x => x.Version, x => x.Version + 1)
                .SetProperty(x => x.UpdatedAtUtc, now),
                cancellationToken);

        if (affected != 1)
        {
            await transaction.RollbackAsync(cancellationToken);

            return ServiceResult<AccessRequestResponse>.Fail(
                409, "Concurrent action detected. Refresh the request.");
        }

        _db.AuditEvents.Add(new AuditEvent
        {
            AccessRequestId = id,
            ActorId = user.Id,
            Action = "Rejected",
            FromStatus = fromStatus,
            ToStatus = RequestStatus.Rejected,
            FromStage = fromStage,
            ToStage = fromStage,
            Reason = dto.Reason.Trim(),
            CreatedAtUtc = now
        });

        await _db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        var updated = await _db.AccessRequests
            .AsNoTracking()
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .Include(x => x.AssignedApprover)
            .SingleAsync(x => x.Id == id, cancellationToken);

        return ServiceResult<AccessRequestResponse>.Ok(
            MapRequest(updated),
            "Request rejected successfully.");
    }

    // =============================================
    // MAPPING
    // =============================================

    private static AccessRequestResponse MapRequest(
        AccessRequestEntity request)
    {
        return new AccessRequestResponse
        {
            Id = request.Id,
            ClientRequestId = request.ClientRequestId,
            RequesterId = request.RequesterId,
            RequesterName = request.Requester.FullName,
            ApplicationId = request.ApplicationId,
            ApplicationName = request.Application.Name,
            AssignedApproverId = request.AssignedApproverId,
            AssignedApproverName = request.AssignedApprover?.FullName,
            Environment = request.Environment.ToString(),
            AccessLevel = request.AccessLevel.ToString(),
            Justification = request.Justification,
            Status = request.Status.ToString(),
            CurrentApprovalStage = request.CurrentApprovalStage.ToString(),
            PolicyVersion = request.PolicyVersion,
            Version = request.Version,
            CreatedAtUtc = request.CreatedAtUtc,
            UpdatedAtUtc = request.UpdatedAtUtc
        };
    }
}
