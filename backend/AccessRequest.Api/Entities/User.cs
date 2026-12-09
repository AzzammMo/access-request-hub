
using AccessRequest.Api.Enums;

namespace AccessRequest.Api.Entities;

public class User
{
    public int Id { get; set; }

    public string Email { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    // Self-referencing relationship
    public int? ManagerId { get; set; }

    public User? Manager { get; set; }

    public ICollection<User> DirectReports { get; set; }
        = new List<User>();

    // Applications owned by this user
    public ICollection<Application> OwnedApplications { get; set; }
        = new List<Application>();
}
