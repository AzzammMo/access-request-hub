
using AccessRequest.Api.DTOs;

namespace AccessRequest.Api.Services;

public interface IAccessRequestService
{
    Task<ServiceResult<AccessRequestResponse>> CreateAsync(
        CreateAccessRequestDto dto,
        CancellationToken cancellationToken = default);

    Task<ServiceResult<List<AccessRequestResponse>>> GetMyRequestsAsync(
        CancellationToken cancellationToken = default);

    Task<ServiceResult<AccessRequestResponse>> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    Task<ServiceResult<List<AuditEventResponse>>> GetAuditAsync(
        int id,
        CancellationToken cancellationToken = default);
}
