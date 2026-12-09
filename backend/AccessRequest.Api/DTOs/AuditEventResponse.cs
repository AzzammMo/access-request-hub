
namespace AccessRequest.Api.DTOs;

public class AuditEventResponse
{
    public int Id { get; set; }

    public int ActorId { get; set; }

    public string ActorName { get; set; } = string.Empty;

    public string Action { get; set; } = string.Empty;

    public string? FromStatus { get; set; }

    public string? ToStatus { get; set; }

    public string? FromStage { get; set; }

    public string? ToStage { get; set; }

    public string? Reason { get; set; }

    public DateTime CreatedAtUtc { get; set; }
}
