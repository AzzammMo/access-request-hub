using AccessRequest.Api.Services;
using AccessRequest.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// ======================================
// 1. SERVICES
// ======================================

builder.Services.AddControllers();

// Current User / Demo Authentication
builder.Services.AddHttpContextAccessor();

builder.Services.AddScoped<
    ICurrentUserService,
    CurrentUserService
>();

builder.Services.AddScoped<
    IAccessRequestService,
    AccessRequestService
>();

builder.Services.AddScoped<
    IApprovalService,
    ApprovalService
>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ======================================
// 2. DATABASE CONFIGURATION
// ======================================

var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection");

if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Database connection string is missing."
    );
}

builder.Services.AddDbContext<ApplicationDbContext>(
    options =>
    {
        options.UseMySQL(connectionString);
    }
);

// ======================================
// 3. CORS CONFIGURATION
// ======================================

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// ======================================
// 4. BUILD APPLICATION
// ======================================

var app = builder.Build();

// ======================================
// 5. SWAGGER
// ======================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ======================================
// 6. MIDDLEWARE
// ======================================

app.UseCors("FrontendPolicy");

// HTTPS redirection sementara tidak digunakan
// karena kita sedang menguji HTTP lokal.

app.MapControllers();

// ======================================
// 7. API HEALTH CHECK
// ======================================

app.MapGet("/api/health", () =>
{
    return Results.Ok(new
    {
        success = true,
        application = "Access Request Hub",
        message = "Access Request Hub API is running."
    });
});

// ======================================
// 8. DATABASE HEALTH CHECK
// ======================================

app.MapGet("/api/health/database", async (
    ApplicationDbContext db) =>
{
    var connected = await db.Database.CanConnectAsync();

    return Results.Ok(new
    {
        success = connected,
        database = "MySQL",
        message = connected
            ? "Database connection successful."
            : "Database connection failed."
    });
});

// ======================================
// 9. RUN APPLICATION
// ======================================

app.Run();
public partial class Program { }
