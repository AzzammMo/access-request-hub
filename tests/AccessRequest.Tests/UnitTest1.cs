
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Xunit;

namespace AccessRequest.Tests;

public class AccessRequestIntegrationTests
    : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public AccessRequestIntegrationTests(
        CustomWebApplicationFactory factory)
    {
        factory.InitializeDatabaseAsync()
            .GetAwaiter()
            .GetResult();

        _client = factory.CreateClient();
    }

    // =========================================================
    // HELPER METHODS
    // =========================================================

    private void SetUser(string email)
    {
        _client.DefaultRequestHeaders.Remove("X-Demo-User");
        _client.DefaultRequestHeaders.Add("X-Demo-User", email);
    }

    private async Task<int> CreateRequestAsync(
        string environment = "NonProduction",
        string accessLevel = "Read")
    {
        SetUser("alice@example.local");

        var payload = new
        {
            clientRequestId = Guid.NewGuid().ToString(),
            applicationId = 1,
            environment,
            accessLevel,
            justification = "Integration test access request"
        };

        var response = await _client.PostAsJsonAsync(
            "/api/requests",
            payload);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var json = await response.Content
            .ReadFromJsonAsync<JsonElement>();

        return json.GetProperty("data")
            .GetProperty("id")
            .GetInt32();
    }

    // =========================================================
    // TEST 1: CREATE REQUEST
    // Requester berhasil membuat access request.
    // =========================================================

    [Fact]
    public async Task CreateRequest_AsRequester_ReturnsCreated()
    {
        SetUser("alice@example.local");

        var payload = new
        {
            clientRequestId = Guid.NewGuid().ToString(),
            applicationId = 1,
            environment = "NonProduction",
            accessLevel = "Read",
            justification = "Integration test access request"
        };

        var response = await _client.PostAsJsonAsync(
            "/api/requests",
            payload);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var json = await response.Content
            .ReadFromJsonAsync<JsonElement>();

        var data = json.GetProperty("data");

        Assert.Equal("Pending", data.GetProperty("status").GetString());
        Assert.Equal("Manager", data.GetProperty("currentApprovalStage").GetString());
        Assert.Equal(1, data.GetProperty("version").GetInt32());
    }

    // =========================================================
    // TEST 2: MANAGER APPROVAL
    // NonProduction + Read langsung Approved.
    // =========================================================

    [Fact]
    public async Task ManagerApproval_NonProductionRead_ReturnsApproved()
    {
        var requestId = await CreateRequestAsync();

        SetUser("bob@example.local");

        var payload = new
        {
            version = 1,
            reason = "Approved by integration test"
        };

        var response = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            payload);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var json = await response.Content
            .ReadFromJsonAsync<JsonElement>();

        var data = json.GetProperty("data");

        Assert.Equal("Approved", data.GetProperty("status").GetString());
        Assert.Equal(2, data.GetProperty("version").GetInt32());
    }

    // =========================================================
    // TEST 3: MANAGER FORWARDS TO SYSTEM OWNER
    // Production + Read memerlukan persetujuan lanjutan.
    // =========================================================

    [Fact]
    public async Task ManagerApproval_ProductionRead_ForwardsToSystemOwner()
    {
        var requestId = await CreateRequestAsync("Production", "Read");

        SetUser("bob@example.local");

        var payload = new
        {
            version = 1,
            reason = "Manager approved production access"
        };

        var response = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            payload);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var json = await response.Content
            .ReadFromJsonAsync<JsonElement>();

        var data = json.GetProperty("data");

        Assert.Equal("Pending", data.GetProperty("status").GetString());
        Assert.Equal("SystemOwner", data.GetProperty("currentApprovalStage").GetString());
        Assert.Equal(3, data.GetProperty("assignedApproverId").GetInt32());
        Assert.Equal(2, data.GetProperty("version").GetInt32());
    }

    // =========================================================
    // TEST 4: SYSTEM OWNER APPROVAL
    // System Owner menyelesaikan approval Production.
    // =========================================================

    [Fact]
    public async Task SystemOwnerApproval_ProductionRead_ReturnsApproved()
    {
        var requestId = await CreateRequestAsync("Production", "Read");

        SetUser("bob@example.local");

        var managerPayload = new
        {
            version = 1,
            reason = "Manager approved production access"
        };

        var managerResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            managerPayload);

        Assert.Equal(HttpStatusCode.OK, managerResponse.StatusCode);

        SetUser("carol@example.local");

        var ownerPayload = new
        {
            version = 2,
            reason = "System Owner approved production access"
        };

        var ownerResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            ownerPayload);

        Assert.Equal(HttpStatusCode.OK, ownerResponse.StatusCode);

        var json = await ownerResponse.Content
            .ReadFromJsonAsync<JsonElement>();

        var data = json.GetProperty("data");

        Assert.Equal("Approved", data.GetProperty("status").GetString());
        Assert.Equal(3, data.GetProperty("version").GetInt32());
        Assert.Equal(
            JsonValueKind.Null,
            data.GetProperty("assignedApproverId").ValueKind);
    }

    // =========================================================
    // TEST 5: AUDIT TRAIL
    // Seluruh aktivitas approval tercatat.
    // =========================================================

    [Fact]
    public async Task GetAuditTrail_AfterApproval_ReturnsAllEvents()
    {
        var requestId = await CreateRequestAsync("Production", "Read");

        SetUser("bob@example.local");

        var managerPayload = new
        {
            version = 1,
            reason = "Manager approved production access"
        };

        var managerResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            managerPayload);

        Assert.Equal(HttpStatusCode.OK, managerResponse.StatusCode);

        SetUser("carol@example.local");

        var ownerPayload = new
        {
            version = 2,
            reason = "System Owner approved production access"
        };

        var ownerResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            ownerPayload);

        Assert.Equal(HttpStatusCode.OK, ownerResponse.StatusCode);

        SetUser("alice@example.local");

        var response = await _client.GetAsync(
            $"/api/requests/{requestId}/audit");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var json = await response.Content
            .ReadFromJsonAsync<JsonElement>();

        var events = json.GetProperty("data");

        Assert.True(events.GetArrayLength() >= 3);

        var actions = events.EnumerateArray()
            .Select(item => item.GetProperty("action").GetString())
            .ToList();

        Assert.Contains("RequestCreated", actions);
        Assert.Equal(2, actions.Count(action => action == "Approved"));
    }

    // =========================================================
    // TEST 6: SELF APPROVAL
    // Requester tidak boleh menyetujui request sendiri.
    // =========================================================

    [Fact]
    public async Task SelfApproval_ByRequester_ReturnsForbidden()
    {
        var requestId = await CreateRequestAsync();

        SetUser("alice@example.local");

        var payload = new
        {
            version = 1,
            reason = "Trying to approve my own request"
        };

        var response = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            payload);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    // =========================================================
    // TEST 7: UNAUTHORIZED ACCESS
    // User yang bukan pemilik atau approver tidak boleh
    // mengakses detail request.
    // =========================================================

    [Fact]
    public async Task GetRequest_ByUnauthorizedUser_ReturnsForbidden()
    {
        var requestId = await CreateRequestAsync();

        SetUser("dana@example.local");

        var response = await _client.GetAsync(
            $"/api/requests/{requestId}");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    // =========================================================
    // TEST 8: STALE VERSION
    // Approval dengan versi lama harus ditolak.
    // =========================================================

    [Fact]
    public async Task Approval_WithStaleVersion_ReturnsConflict()
    {
        var requestId = await CreateRequestAsync();

        SetUser("bob@example.local");

        var firstPayload = new
        {
            version = 1,
            reason = "First approval"
        };

        var firstResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            firstPayload);

        Assert.Equal(HttpStatusCode.OK, firstResponse.StatusCode);

        var stalePayload = new
        {
            version = 1,
            reason = "Attempt using outdated version"
        };

        var secondResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            stalePayload);

        Assert.Equal(HttpStatusCode.Conflict, secondResponse.StatusCode);
    }

    // =========================================================
    // TEST 9: MANAGER REJECTION
    // Manager dapat menolak access request.
    // =========================================================

    [Fact]
    public async Task ManagerRejection_ReturnsRejected()
    {
        var requestId = await CreateRequestAsync();

        SetUser("bob@example.local");

        var payload = new
        {
            version = 1,
            reason = "Access request does not meet business requirements"
        };

        var response = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/reject",
            payload);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var json = await response.Content
            .ReadFromJsonAsync<JsonElement>();

        var data = json.GetProperty("data");

        Assert.Equal("Rejected", data.GetProperty("status").GetString());
        Assert.Equal(2, data.GetProperty("version").GetInt32());
        Assert.Equal(
            JsonValueKind.Null,
            data.GetProperty("assignedApproverId").ValueKind);
    }

    // =========================================================
    // TEST 10: IDEMPOTENCY
    // ClientRequestId yang sama tidak menghasilkan request
    // duplikat untuk requester yang sama.
    // =========================================================

    [Fact]
    public async Task DuplicateRequest_WithSameClientRequestId_ReturnsExistingRequest()
    {
        SetUser("alice@example.local");

        var clientRequestId = Guid.NewGuid().ToString();

        var payload = new
        {
            clientRequestId,
            applicationId = 1,
            environment = "NonProduction",
            accessLevel = "Read",
            justification = "Testing idempotent request creation"
        };

        var firstResponse = await _client.PostAsJsonAsync(
            "/api/requests",
            payload);

        Assert.Equal(HttpStatusCode.Created, firstResponse.StatusCode);

        var firstJson = await firstResponse.Content
            .ReadFromJsonAsync<JsonElement>();

        var firstId = firstJson.GetProperty("data")
            .GetProperty("id")
            .GetInt32();

        var secondResponse = await _client.PostAsJsonAsync(
            "/api/requests",
            payload);

        Assert.Equal(HttpStatusCode.OK, secondResponse.StatusCode);

        var secondJson = await secondResponse.Content
            .ReadFromJsonAsync<JsonElement>();

        var secondId = secondJson.GetProperty("data")
            .GetProperty("id")
            .GetInt32();

        Assert.Equal(firstId, secondId);
    }

    // =========================================================
    // TEST 11: ADMIN ACCESS APPROVAL
    // NonProduction + Admin harus diteruskan ke System Owner.
    // Alice -> Finance Portal -> Bob -> Dana.
    // =========================================================

    [Fact]
    public async Task ManagerApproval_NonProductionAdmin_ForwardsToSystemOwner()
    {
        SetUser("alice@example.local");

        var payload = new
        {
            clientRequestId = Guid.NewGuid().ToString(),
            applicationId = 2,
            environment = "NonProduction",
            accessLevel = "Admin",
            justification = "Requesting administrative access for integration testing"
        };

        var createResponse = await _client.PostAsJsonAsync(
            "/api/requests",
            payload);

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var createJson = await createResponse.Content
            .ReadFromJsonAsync<JsonElement>();

        var requestId = createJson.GetProperty("data")
            .GetProperty("id")
            .GetInt32();

        SetUser("bob@example.local");

        var approvalPayload = new
        {
            version = 1,
            reason = "Manager approved administrative access"
        };

        var approvalResponse = await _client.PostAsJsonAsync(
            $"/api/requests/{requestId}/approve",
            approvalPayload);

        Assert.Equal(HttpStatusCode.OK, approvalResponse.StatusCode);

        var approvalJson = await approvalResponse.Content
            .ReadFromJsonAsync<JsonElement>();

        var data = approvalJson.GetProperty("data");

        Assert.Equal("Pending", data.GetProperty("status").GetString());
        Assert.Equal("SystemOwner", data.GetProperty("currentApprovalStage").GetString());
        Assert.Equal(4, data.GetProperty("assignedApproverId").GetInt32());
        Assert.Equal(2, data.GetProperty("version").GetInt32());
    }
}
