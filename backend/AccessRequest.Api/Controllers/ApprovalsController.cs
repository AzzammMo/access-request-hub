
using AccessRequest.Api.DTOs;
using AccessRequest.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace AccessRequest.Api.Controllers;

[ApiController]
[Route("api/approvals")]
public class ApprovalsController : ControllerBase
{
    private readonly IApprovalService _approvalService;

    public ApprovalsController(IApprovalService approvalService)
    {
        _approvalService = approvalService;
    }

    // GET: /api/approvals/inbox

    [HttpGet("inbox")]
    public async Task<IActionResult> GetInbox(
        CancellationToken cancellationToken)
    {
        var result = await _approvalService.GetInboxAsync(
            cancellationToken);

        return StatusCode(result.StatusCode, new
        {
            success = result.Success,
            message = result.Message,
            data = result.Data
        });
    }
}
