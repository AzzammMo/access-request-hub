
namespace AccessRequest.Api.DTOs;

public class AccessRequestResponse
{
    public int Id { get; set; }

    public string ClientRequestId { get; set; } = string.Empty;

    public int RequesterId { get; set; }

    public string RequesterName { get; set; } = string.Empty;

    public int ApplicationId { get; set; }

    public string ApplicationName { get; set; } = string.Empty;

    public int? AssignedApproverId { get; set; }

    public string? AssignedApproverName { get; set; }

    public string Environment { get; set; } = string.Empty;

    public string AccessLevel { get; set; } = string.Empty;

    public string Justification { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public string CurrentApprovalStage { get; set; } = string.Empty;

    public string PolicyVersion { get; set; } = string.Empty;

    public int Version { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    public DateTime UpdatedAtUtc { get; set; }
}
