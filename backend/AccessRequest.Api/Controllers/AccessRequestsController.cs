
using AccessRequest.Api.DTOs;
using AccessRequest.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace AccessRequest.Api.Controllers;

[ApiController]
[Route("api/requests")]
public class AccessRequestsController : ControllerBase
{
    private readonly IAccessRequestService _service;

    public AccessRequestsController(
        IAccessRequestService service)
    {
        _service = service;
    }

    // =============================================
    // POST: /api/requests
    // =============================================

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateAccessRequestDto dto,
        CancellationToken cancellationToken)
    {
        var result = await _service.CreateAsync(
            dto, cancellationToken);

        if (!result.Success)
        {
            return StatusCode(result.StatusCode, new
            {
                success = false,
                message = result.Message
            });
        }

        if (result.StatusCode == 201)
        {
            return StatusCode(201, new
            {
                success = true,
                message = result.Message,
                data = result.Data
            });
        }

        return Ok(new
        {
            success = true,
            message = result.Message,
            data = result.Data
        });
    }

    // =============================================
    // GET: /api/requests/my
    // =============================================

    [HttpGet("my")]
    public async Task<IActionResult> GetMyRequests(
        CancellationToken cancellationToken)
    {
        var result = await _service.GetMyRequestsAsync(
            cancellationToken);

        return StatusCode(result.StatusCode, new
        {
            success = result.Success,
            message = result.Message,
            data = result.Data
        });
    }

    // =============================================
    // GET: /api/requests/{id}
    // =============================================

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var result = await _service.GetByIdAsync(
            id, cancellationToken);

        return StatusCode(result.StatusCode, new
        {
            success = result.Success,
            message = result.Message,
            data = result.Data
        });
    }

    // =============================================
    // GET: /api/requests/{id}/audit
    // =============================================

    [HttpGet("{id:int}/audit")]
    public async Task<IActionResult> GetAudit(
        int id,
        CancellationToken cancellationToken)
    {
        var result = await _service.GetAuditAsync(
            id, cancellationToken);

        return StatusCode(result.StatusCode, new
        {
            success = result.Success,
            message = result.Message,
            data = result.Data
        });
    }

    // =============================================
    // POST: /api/requests/{id}/approve
    // =============================================

    [HttpPost("{id:int}/approve")]
    public async Task<IActionResult> Approve(
        int id,
        [FromBody] ApprovalActionDto dto,
        [FromServices] IApprovalService approvalService,
        CancellationToken cancellationToken)
    {
        var result = await approvalService.ApproveAsync(
            id, dto, cancellationToken);

        return StatusCode(result.StatusCode, new
        {
            success = result.Success,
            message = result.Message,
            data = result.Data
        });
    }

    // =============================================
    // POST: /api/requests/{id}/reject
    // =============================================

    [HttpPost("{id:int}/reject")]
    public async Task<IActionResult> Reject(
        int id,
        [FromBody] ApprovalActionDto dto,
        [FromServices] IApprovalService approvalService,
        CancellationToken cancellationToken)
    {
        var result = await approvalService.RejectAsync(
            id, dto, cancellationToken);

        return StatusCode(result.StatusCode, new
        {
            success = result.Success,
            message = result.Message,
            data = result.Data
        });
    }

}
