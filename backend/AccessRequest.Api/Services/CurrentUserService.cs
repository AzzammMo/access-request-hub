
using AccessRequest.Api.Data;
using AccessRequest.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace AccessRequest.Api.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IHostEnvironment _environment;

    public CurrentUserService(
        ApplicationDbContext dbContext,
        IHttpContextAccessor httpContextAccessor,
        IHostEnvironment environment)
    {
        _dbContext = dbContext;
        _httpContextAccessor = httpContextAccessor;
        _environment = environment;
    }

    public async Task<User?> GetCurrentUserAsync(
        CancellationToken cancellationToken = default)
    {
        // Demo authentication is only allowed in Development.
        if (!_environment.IsDevelopment())
        {
            return null;
        }

        var email = _httpContextAccessor
            .HttpContext?
            .Request
            .Headers["X-Demo-User"]
            .FirstOrDefault();

        if (string.IsNullOrWhiteSpace(email))
        {
            return null;
        }

        email = email.Trim().ToLowerInvariant();

        var user = await _dbContext.Users
            .AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.Email == email,
                cancellationToken
            );

        return user;
    }
}
