
using AccessRequest.Api.Entities;

namespace AccessRequest.Api.Services;

public interface ICurrentUserService
{
    Task<User?> GetCurrentUserAsync(
        CancellationToken cancellationToken = default
    );
}
