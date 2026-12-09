
using AccessRequest.Api.Enums;

namespace AccessRequest.Api.Entities;

public class AccessRequest
{
    public int Id { get; set; }

    // Idempotency key from client
    public string ClientRequestId { get; set; } = string.Empty;

    // Requester
    public int RequesterId { get; set; }

    public User Requester { get; set; } = null!;

    // Application
    public int ApplicationId { get; set; }

    public Application Application { get; set; } = null!;

    // Currently assigned approver
    public int? AssignedApproverId { get; set; }

    public User? AssignedApprover { get; set; }

    // Request details
    public AccessEnvironment Environment { get; set; }

    public AccessLevel AccessLevel { get; set; }

    public string Justification { get; set; } = string.Empty;

    // Workflow
    public RequestStatus Status { get; set; }

    public ApprovalStage CurrentApprovalStage { get; set; }

    // Policy snapshot
    public string PolicyVersion { get; set; } = "v1";

    // Optimistic concurrency token
    public int Version { get; set; } = 1;

    // Timestamps
    public DateTime CreatedAtUtc { get; set; }

    public DateTime UpdatedAtUtc { get; set; }

    // Audit history
    public ICollection<AuditEvent> AuditEvents { get; set; }
        = new List<AuditEvent>();
}
