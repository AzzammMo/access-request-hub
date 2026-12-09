using AccessRequest.Api.Entities;
using AccessRequest.Api.Enums;
using Microsoft.EntityFrameworkCore;
using AccessRequestEntity = AccessRequest.Api.Entities.AccessRequest;


namespace AccessRequest.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    public DbSet<Application> Applications => Set<Application>();

    public DbSet<AccessRequestEntity> AccessRequests
    => Set<AccessRequestEntity>();

    public DbSet<AuditEvent> AuditEvents => Set<AuditEvent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // =====================================
        // USERS
        // =====================================

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Email)
                .HasMaxLength(150)
                .IsRequired();

            entity.HasIndex(x => x.Email)
                .IsUnique();

            entity.Property(x => x.FullName)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.Role)
                .HasConversion<string>()
                .HasMaxLength(30)
                .IsRequired();

            entity.HasOne(x => x.Manager)
                .WithMany(x => x.DirectReports)
                .HasForeignKey(x => x.ManagerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // =====================================
        // APPLICATIONS
        // =====================================

        modelBuilder.Entity<Application>(entity =>
        {
            entity.ToTable("applications");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .HasMaxLength(100)
                .IsRequired();

            entity.HasIndex(x => x.Name)
                .IsUnique();

            entity.HasOne(x => x.SystemOwner)
                .WithMany(x => x.OwnedApplications)
                .HasForeignKey(x => x.SystemOwnerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // =====================================
        // ACCESS REQUESTS
        // =====================================

       modelBuilder.Entity<AccessRequestEntity>(entity =>
        {
            entity.ToTable("access_requests");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.ClientRequestId)
                .HasMaxLength(36)
                .IsRequired();

            entity.HasIndex(x => x.ClientRequestId)
                .IsUnique();

            entity.HasIndex(x => new
            {
                x.RequesterId,
                x.CreatedAtUtc
            });

            entity.HasIndex(x => new
            {
                x.AssignedApproverId,
                x.Status,
                x.CurrentApprovalStage
            });

            entity.Property(x => x.Environment)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.AccessLevel)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.Status)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.CurrentApprovalStage)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.Justification)
                .HasMaxLength(2000)
                .IsRequired();

            entity.Property(x => x.PolicyVersion)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.Version)
                .IsConcurrencyToken();

            entity.Property(x => x.CreatedAtUtc)
                .HasColumnType("datetime(6)");

            entity.Property(x => x.UpdatedAtUtc)
                .HasColumnType("datetime(6)");

            entity.HasOne(x => x.Requester)
                .WithMany()
                .HasForeignKey(x => x.RequesterId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.Application)
                .WithMany(x => x.AccessRequests)
                .HasForeignKey(x => x.ApplicationId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.AssignedApprover)
                .WithMany()
                .HasForeignKey(x => x.AssignedApproverId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // =====================================
        // AUDIT EVENTS
        // =====================================

        modelBuilder.Entity<AuditEvent>(entity =>
        {
            entity.ToTable("audit_events");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Action)
                .HasMaxLength(50)
                .IsRequired();

            entity.Property(x => x.FromStatus)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.ToStatus)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.FromStage)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.ToStage)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(x => x.Reason)
                .HasMaxLength(1000);

            entity.Property(x => x.CreatedAtUtc)
                .HasColumnType("datetime(6)");

            entity.HasIndex(x => new
            {
                x.AccessRequestId,
                x.CreatedAtUtc
            });

            entity.HasOne(x => x.AccessRequest)
                .WithMany(x => x.AuditEvents)
                .HasForeignKey(x => x.AccessRequestId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.Actor)
                .WithMany()
                .HasForeignKey(x => x.ActorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // =====================================
        // SEED USERS
        // =====================================

        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Email = "alice@example.local",
                FullName = "Alice",
                Role = UserRole.Requester,
                ManagerId = 2
            },
            new User
            {
                Id = 2,
                Email = "bob@example.local",
                FullName = "Bob",
                Role = UserRole.Manager,
                ManagerId = null
            },
            new User
            {
                Id = 3,
                Email = "carol@example.local",
                FullName = "Carol",
                Role = UserRole.SystemOwner,
                ManagerId = null
            },
            new User
            {
                Id = 4,
                Email = "dana@example.local",
                FullName = "Dana",
                Role = UserRole.SystemOwner,
                ManagerId = null
            },
            new User
            {
                Id = 5,
                Email = "erin@example.local",
                FullName = "Erin",
                Role = UserRole.AdminAuditor,
                ManagerId = null
            }
        );

        // =====================================
        // SEED APPLICATIONS
        // =====================================

        modelBuilder.Entity<Application>().HasData(
            new Application
            {
                Id = 1,
                Name = "CRM",
                SystemOwnerId = 3
            },
            new Application
            {
                Id = 2,
                Name = "Finance Portal",
                SystemOwnerId = 4
            }
        );
    }
}
