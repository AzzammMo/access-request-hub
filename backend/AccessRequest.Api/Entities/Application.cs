
namespace AccessRequest.Api.Entities;

public class Application
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    // System Owner
    public int SystemOwnerId { get; set; }

    public User SystemOwner { get; set; } = null!;

    public ICollection<AccessRequest> AccessRequests { get; set; }
        = new List<AccessRequest>();
}
