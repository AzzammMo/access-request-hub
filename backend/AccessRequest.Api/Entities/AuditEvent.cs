
using AccessRequest.Api.Enums;

namespace AccessRequest.Api.Entities;

public class AuditEvent
{
    public int Id { get; set; }

    public int AccessRequestId { get; set; }

    public AccessRequest AccessRequest { get; set; } = null!;

    // User performing the action
    public int ActorId { get; set; }

    public User Actor { get; set; } = null!;

    public string Action { get; set; } = string.Empty;

    public RequestStatus? FromStatus { get; set; }

    public RequestStatus? ToStatus { get; set; }

    public ApprovalStage? FromStage { get; set; }

    public ApprovalStage? ToStage { get; set; }

    public string? Reason { get; set; }

    public DateTime CreatedAtUtc { get; set; }
}
