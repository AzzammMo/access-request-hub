
using System.ComponentModel.DataAnnotations;

namespace AccessRequest.Api.DTOs;

public class ApprovalActionDto
{
    [Range(1, int.MaxValue)]
    public int Version { get; set; }

    [StringLength(1000)]
    public string? Reason { get; set; }
}
