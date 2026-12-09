
using AccessRequest.Api.Data;
using AccessRequest.Api.DTOs;
using AccessRequest.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AccessRequest.Api.Controllers;

[ApiController]
[Route("api")]
public class UsersController : ControllerBase
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public UsersController(
        ApplicationDbContext dbContext,
        ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    // =====================================
    // GET: /api/users
    // =====================================

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers(
        CancellationToken cancellationToken)
    {
        var users = await _dbContext.Users
            .AsNoTracking()
            .OrderBy(x => x.Id)
            .Select(x => new UserResponse
            {
                Id = x.Id,
                Email = x.Email,
                FullName = x.FullName,
                Role = x.Role.ToString(),
                ManagerId = x.ManagerId
            })
            .ToListAsync(cancellationToken);

        return Ok(new
        {
            success = true,
            data = users
        });
    }

    // =====================================
    // GET: /api/me
    // =====================================

    [HttpGet("me")]
    public async Task<IActionResult> GetCurrentUser(
        CancellationToken cancellationToken)
    {
        var user = await _currentUserService
            .GetCurrentUserAsync(cancellationToken);

        if (user == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid or missing demo user identity."
            });
        }

        var response = new UserResponse
        {
            Id = user.Id,
            Email = user.Email,
            FullName = user.FullName,
            Role = user.Role.ToString(),
            ManagerId = user.ManagerId
        };

        return Ok(new
        {
            success = true,
            message = "Current user retrieved successfully.",
            data = response
        });
    }
}
