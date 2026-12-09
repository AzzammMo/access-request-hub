
using System.ComponentModel.DataAnnotations;

namespace AccessRequest.Api.DTOs;

public class CreateAccessRequestDto
{
    [Required]
    [StringLength(36, MinimumLength = 36)]
    public string ClientRequestId { get; set; } = string.Empty;

    [Required]
    public int ApplicationId { get; set; }

    [Required]
    public string Environment { get; set; } = string.Empty;

    [Required]
    public string AccessLevel { get; set; } = string.Empty;

    [Required]
    [StringLength(2000, MinimumLength = 10)]
    public string Justification { get; set; } = string.Empty;
}
