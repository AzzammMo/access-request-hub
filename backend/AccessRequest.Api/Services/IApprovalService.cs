
using AccessRequest.Api.DTOs;

namespace AccessRequest.Api.Services;

public interface IApprovalService
{
    Task<ServiceResult<List<AccessRequestResponse>>> GetInboxAsync(
        CancellationToken cancellationToken = default);

    Task<ServiceResult<AccessRequestResponse>> ApproveAsync(
        int id,
        ApprovalActionDto dto,
        CancellationToken cancellationToken = default);

    Task<ServiceResult<AccessRequestResponse>> RejectAsync(
        int id,
        ApprovalActionDto dto,
        CancellationToken cancellationToken = default);
}
