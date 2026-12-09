
using AccessRequest.Api.Data;
using AccessRequest.Api.DTOs;
using AccessRequest.Api.Entities;
using AccessRequest.Api.Enums;
using Microsoft.EntityFrameworkCore;
using AccessRequestEntity = AccessRequest.Api.Entities.AccessRequest;

namespace AccessRequest.Api.Services;

public class AccessRequestService : IAccessRequestService
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUserService _currentUserService;

    public AccessRequestService(
        ApplicationDbContext db,
        ICurrentUserService currentUserService)
    {
        _db = db;
        _currentUserService = currentUserService;
    }

    // =============================================
    // CREATE REQUEST
    // =============================================

    public async Task<ServiceResult<AccessRequestResponse>> CreateAsync(
        CreateAccessRequestDto dto,
        CancellationToken cancellationToken = default)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                401, "Authentication required.");
        }

        if (user.Role != UserRole.Requester)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                403, "Only Requesters can create access requests.");
        }

        if (!Guid.TryParse(dto.ClientRequestId, out var requestGuid))
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "ClientRequestId must be a valid GUID.");
        }

        var clientRequestId = requestGuid.ToString();

        // Check existing idempotency key
        var existing = await _db.AccessRequests
            .AsNoTracking()
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .Include(x => x.AssignedApprover)
            .SingleOrDefaultAsync(
                x => x.ClientRequestId == clientRequestId,
                cancellationToken);

        if (existing != null)
        {
            if (existing.RequesterId != user.Id)
            {
                return ServiceResult<AccessRequestResponse>.Fail(
                    409, "ClientRequestId already belongs to another request.");
            }

            return ServiceResult<AccessRequestResponse>.Ok(
                MapRequest(existing),
                "Existing request returned. No duplicate created.");
        }

        if (user.ManagerId == null)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "Requester has no assigned manager.");
        }

        var application = await _db.Applications
            .Include(x => x.SystemOwner)
            .SingleOrDefaultAsync(
                x => x.Id == dto.ApplicationId,
                cancellationToken);

        if (application == null)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "Invalid application.");
        }

        if (!Enum.TryParse<AccessEnvironment>(
                dto.Environment, true, out var environment) ||
            !Enum.IsDefined(environment))
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "Environment must be NonProduction or Production.");
        }

        if (!Enum.TryParse<AccessLevel>(
                dto.AccessLevel, true, out var accessLevel) ||
            !Enum.IsDefined(accessLevel))
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "AccessLevel must be Read or Admin.");
        }

        if (string.IsNullOrWhiteSpace(dto.Justification) ||
            dto.Justification.Trim().Length < 10)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                400, "Justification must contain at least 10 characters.");
        }

        var now = DateTime.UtcNow;

        var request = new AccessRequestEntity
        {
            ClientRequestId = clientRequestId,

            RequesterId = user.Id,

            ApplicationId = application.Id,

            AssignedApproverId = user.ManagerId,

            Environment = environment,

            AccessLevel = accessLevel,

            Justification = dto.Justification.Trim(),

            Status = RequestStatus.Pending,

            CurrentApprovalStage = ApprovalStage.Manager,

            PolicyVersion = "v1",

            Version = 1,

            CreatedAtUtc = now,

            UpdatedAtUtc = now
        };

        var audit = new AuditEvent
        {
            AccessRequest = request,

            ActorId = user.Id,

            Action = "RequestCreated",

            FromStatus = null,

            ToStatus = RequestStatus.Pending,

            FromStage = null,

            ToStage = ApprovalStage.Manager,

            Reason = null,

            CreatedAtUtc = now
        };

        _db.AccessRequests.Add(request);
        _db.AuditEvents.Add(audit);

        try
        {
            // Request and audit are saved atomically.
            await _db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            // A concurrent duplicate may have won the unique-key race.
            var duplicate = await _db.AccessRequests
                .AsNoTracking()
                .Include(x => x.Requester)
                .Include(x => x.Application)
                .Include(x => x.AssignedApprover)
                .SingleOrDefaultAsync(
                    x => x.ClientRequestId == clientRequestId,
                    cancellationToken);

            if (duplicate != null)
            {
                if (duplicate.RequesterId != user.Id)
                {
                    return ServiceResult<AccessRequestResponse>.Fail(
                        409, "ClientRequestId already belongs to another request.");
                }

                return ServiceResult<AccessRequestResponse>.Ok(
                    MapRequest(duplicate),
                    "Existing request returned. No duplicate created.");
            }

            throw;
        }

        await _db.Entry(request)
            .Reference(x => x.Requester)
            .LoadAsync(cancellationToken);

        await _db.Entry(request)
            .Reference(x => x.Application)
            .LoadAsync(cancellationToken);

        await _db.Entry(request)
            .Reference(x => x.AssignedApprover)
            .LoadAsync(cancellationToken);

        return ServiceResult<AccessRequestResponse>.Created(
            MapRequest(request));
    }

    // =============================================
    // MY REQUESTS
    // =============================================

    public async Task<ServiceResult<List<AccessRequestResponse>>>
        GetMyRequestsAsync(
            CancellationToken cancellationToken = default)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
        {
            return ServiceResult<List<AccessRequestResponse>>.Fail(
                401, "Authentication required.");
        }

        var requests = await _db.AccessRequests
            .AsNoTracking()
            .Where(x => x.RequesterId == user.Id)
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .Include(x => x.AssignedApprover)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return ServiceResult<List<AccessRequestResponse>>.Ok(
            requests.Select(MapRequest).ToList());
    }

    // =============================================
    // REQUEST DETAIL
    // =============================================

    public async Task<ServiceResult<AccessRequestResponse>> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                401, "Authentication required.");
        }

        var request = await _db.AccessRequests
            .AsNoTracking()
            .Include(x => x.Requester)
            .Include(x => x.Application)
            .Include(x => x.AssignedApprover)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (request == null)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                404, "Access request not found.");
        }

        var isRequester = request.RequesterId == user.Id;

        var isAssignedApprover =
            request.AssignedApproverId == user.Id;

        var isAdminAuditor =
            user.Role == UserRole.AdminAuditor;

        if (!isRequester && !isAssignedApprover && !isAdminAuditor)
        {
            return ServiceResult<AccessRequestResponse>.Fail(
                403, "You are not authorized to view this request.");
        }

        return ServiceResult<AccessRequestResponse>.Ok(
            MapRequest(request));
    }

    // =============================================
    // AUDIT HISTORY
    // =============================================

    public async Task<ServiceResult<List<AuditEventResponse>>>
        GetAuditAsync(
            int id,
            CancellationToken cancellationToken = default)
    {
        var detail = await GetByIdAsync(id, cancellationToken);

        if (!detail.Success)
        {
            return ServiceResult<List<AuditEventResponse>>.Fail(
                detail.StatusCode,
                detail.Message);
        }

        var events = await _db.AuditEvents
            .AsNoTracking()
            .Where(x => x.AccessRequestId == id)
            .Include(x => x.Actor)
            .OrderBy(x => x.CreatedAtUtc)
            .ThenBy(x => x.Id)
            .Select(x => new AuditEventResponse
            {
                Id = x.Id,
                ActorId = x.ActorId,
                ActorName = x.Actor.FullName,
                Action = x.Action,
                FromStatus = x.FromStatus.HasValue
                    ? x.FromStatus.Value.ToString()
                    : null,
                ToStatus = x.ToStatus.HasValue
                    ? x.ToStatus.Value.ToString()
                    : null,
                FromStage = x.FromStage.HasValue
                    ? x.FromStage.Value.ToString()
                    : null,
                ToStage = x.ToStage.HasValue
                    ? x.ToStage.Value.ToString()
                    : null,
                Reason = x.Reason,
                CreatedAtUtc = x.CreatedAtUtc
            })
            .ToListAsync(cancellationToken);

        return ServiceResult<List<AuditEventResponse>>.Ok(events);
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
            AssignedApproverName =
                request.AssignedApprover?.FullName,

            Environment = request.Environment.ToString(),
            AccessLevel = request.AccessLevel.ToString(),

            Justification = request.Justification,

            Status = request.Status.ToString(),

            CurrentApprovalStage =
                request.CurrentApprovalStage.ToString(),

            PolicyVersion = request.PolicyVersion,

            Version = request.Version,

            CreatedAtUtc = request.CreatedAtUtc,
            UpdatedAtUtc = request.UpdatedAtUtc
        };
    }
}
