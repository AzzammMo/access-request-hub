# Access Request Hub

\<p align="center">
&#x20; \*\*A Fullstack Access Request Management System\*\*

A centralized platform for managing internal application access requests, multi-level approvals, and auditable workflow transitions.

\</p>

\<p align="center">   ![.NET]\([https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet\&logoColor=white))   ![React]\([https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black](https://img.shields.io/badge/React-19-61DAFB?logo=react\&logoColor=black))   ![Vite]\([https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white](https://img.shields.io/badge/Vite-8-646CFF?logo=vite\&logoColor=white))   ![MySQL]\([https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql\&logoColor=white))   ![Tests]\([https://img.shields.io/badge/Integration_Tests-11_Passed-success](https://img.shields.io/badge/Integration_Tests-11_Passed-success)) \</p>

---

## Overview

Access Request Hub is a fullstack application designed to centralize internal application access requests and approval workflows.

Traditional access request processes often rely on emails or chat messages, making it difficult to track approval progress, prevent duplicate submissions, and maintain a reliable audit history.

This project addresses those challenges through a structured workflow that connects request submission, managerial approval, application ownership approval, and audit tracking in one system.

The application was developed as an end-to-end engineering assessment, emphasizing backend-enforced business rules, data consistency, authorization, idempotency, concurrency control, and reproducible development environments.

## Application Preview

The following screenshots provide an overview of the application's main interface and workflow.

### 01. Dashboard Overview



*Centralized overview of access request activities and workflow information.*

### 02. Request Management



*Request submission and personal request management, including request status tracking.*

### 03. Approval and Audit Trail



*Approval workflow and request history, providing visibility into decisions and audit events.*

---

## Key Features

### 1. Access Request Management

- Submit internal application access requests.
- Select application, environment, and access level.
- Validate request justification.
- View personal request history and request details.
- Track request status throughout the approval lifecycle.

### 2. Multi-Level Approval Workflow

- Manager approval as the first approval stage.
- System Owner approval for high-risk requests.
- Application ownership validation.
- Request rejection with mandatory justification.
- Protection against unauthorized and self-approval actions.

### 3. Risk-Based Approval Policy

Requests are classified as high-risk when they involve either Production environment access or Admin-level access.

| Request condition     | Approval workflow      |
| --------------------- | ---------------------- |
| NonProduction + Read  | Manager                |
| Production + Read     | Manager → System Owner |
| NonProduction + Admin | Manager → System Owner |
| Production + Admin    | Manager → System Owner |

### 4. Audit Trail

- Record request creation and approval decisions.
- Maintain a chronological history of important workflow transitions.
- Associate audit events with the relevant request.
- Preserve audit records through the normal application workflow.

### 5. Data Integrity and Reliability

- Idempotent request creation using `ClientRequestId`.
- Optimistic concurrency protection using request versioning.
- Atomic persistence of critical workflow changes and audit events.
- Server-side authorization and validation.
- Relational database constraints and foreign key relationships.

### 6. Demo User Switching

The application provides a simulated user switcher for demonstrating different roles and approval responsibilities without requiring an external identity provider.

---

## Technology Stack

| Layer             | Technology                              |
| ----------------- | --------------------------------------- |
| Frontend          | React, JavaScript                       |
| Build Tool        | Vite                                    |
| Styling           | Tailwind CSS                            |
| Backend           | ASP.NET Core Web API                    |
| Runtime           | .NET 10                                 |
| ORM               | Entity Framework Core                   |
| Database          | MySQL                                   |
| HTTP Client       | Axios                                   |
| API Documentation | Swagger / OpenAPI                       |
| Testing           | xUnit, ASP.NET Core Integration Testing |
| Version Control   | Git                                     |

---

## Architecture

The application follows a separated frontend and backend architecture.

```text
access-request-hub/
│
├── backend/
│   └── AccessRequest.Api/
│       ├── Controllers/
│       ├── Data/
│       ├── DTOs/
│       ├── Models/
│       ├── Services/
│       ├── Migrations/
│       ├── Program.cs
│       └── appsettings.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── tests/
│   └── AccessRequest.Tests/
│
├── docs/
│   └── images/
│
├── AccessRequestHub.slnx
├── PLAN.md
├── AI_USAGE.md
├── REVIEW.md
├── INTEGRITY.md
└── README.md
```

### Request Lifecycle

```mermaid
flowchart TD
    A[Requester submits access request] --> B[Manager Approval]
    B -->|Reject| C[Rejected]
    B -->|Approve| D{High-Risk Request?}
    D -->|No| E[Approved]
    D -->|Yes| F[System Owner Approval]
    F -->|Reject| C
    F -->|Approve| E
    C --> G[Audit Trail]
    E --> G
```

High-risk requests are those involving Production environment access or Admin-level permissions.

---

## Prerequisites

Before running the application, ensure the following tools are installed:

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) (Node.js 20.19+ or compatible)
- npm
- [MySQL](https://dev.mysql.com/downloads/) or Laragon
- Git

Verify the installations:

```powershell
dotnet --version
node --version
npm --version
git --version
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd access-request-hub
```

### 2. Configure the Database

Create a MySQL database for the application, or use a dedicated development database.

Update the connection string in:

`backend/AccessRequest.Api/appsettings.json`

Example:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=access_request_hub;User=root;Password=;"
  }
}
```

Adjust the database name, username, and password according to your local MySQL configuration.

Do not commit real database credentials.

### 3. Apply Database Migrations

From the repository root:

```powershell
dotnet ef database update `
  --project backend/AccessRequest.Api `
  --startup-project backend/AccessRequest.Api
```

The migration creates the relational database schema and initializes the seeded master data and demo users.

If the EF CLI is not installed:

```powershell
dotnet tool install --global dotnet-ef
```

### 4. Run the Backend

Open a terminal from the repository root:

```powershell
dotnet restore
dotnet run --project backend/AccessRequest.Api
```

Backend development URL:

```text
http://localhost:5219
```

Swagger documentation:

```text
http://localhost:5219/swagger
```

Health check:

```text
http://localhost:5219/api/health
```

Database health check:

```text
http://localhost:5219/api/health/database
```

### 5. Configure the Frontend

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:5219/api
```

### 6. Run the Frontend

```powershell
npm run dev
```

Frontend development URL:

```text
http://localhost:5173
```

The backend and frontend must both be running for the application to work correctly.

---

## Demo Users

The application includes five seeded users representing the required business roles.

| User  | Email                                              | Role         | Responsibility                     |
| ----- | -------------------------------------------------- | ------------ | ---------------------------------- |
| Alice | [alice@example.local](mailto\:alice@example.local) | Requester    | Submits access requests            |
| Bob   | [bob@example.local](mailto\:bob@example.local)     | Manager      | Approves Alice's requests          |
| Carol | [carol@example.local](mailto\:carol@example.local) | SystemOwner  | Owns CRM                           |
| Dana  | [dana@example.local](mailto\:dana@example.local)   | SystemOwner  | Owns Finance Portal                |
| Erin  | [erin@example.local](mailto\:erin@example.local)   | AdminAuditor | Reviews requests and audit history |

### Seeded Applications

| Application    | System Owner |
| -------------- | ------------ |
| CRM            | Carol        |
| Finance Portal | Dana         |

### Available Access Options

**Environments**

- NonProduction
- Production

**Access Levels**

- Read
- Admin

---

## Demonstration Scenarios

The following scenarios demonstrate the critical business workflows implemented in Phase 1.

### Scenario 1 — Standard Access Request

1. Switch to Alice.
2. Submit a request for CRM.
3. Select NonProduction and Read.
4. Switch to Bob.
5. Open the Approval Inbox.
6. Approve the request.

Expected result: The request transitions to `Approved` after Manager approval.

### Scenario 2 — Production Access Request

1. Switch to Alice.
2. Submit a CRM request with Production and Read.
3. Switch to Bob and approve.
4. Switch to Carol and approve.

Expected result: The request progresses from Manager approval to System Owner approval before reaching `Approved`.

### Scenario 3 — Administrative Access Request

1. Switch to Alice.
2. Submit a Finance Portal request with NonProduction and Admin.
3. Switch to Bob and approve.

Expected result: The request is forwarded to Dana for System Owner approval.

### Scenario 4 — Rejected Request

1. Switch to Alice and submit a request.
2. Switch to Bob.
3. Reject the request with a valid reason.
4. Open the request detail.

Expected result: The request becomes `Rejected`, the rejection reason is recorded, and the audit history contains the decision.

### Scenario 5 — Authorization Protection

Attempt to approve a request using a user who is not the assigned approver.

Expected result: The backend rejects the unauthorized action.

### Scenario 6 — Duplicate Submission

Submit the same request again using the same `ClientRequestId`.

Expected result: The existing request is returned rather than creating a duplicate business record.

### Scenario 7 — Concurrent Approval

Submit two approval actions against the same request version.

Expected result: Only one state transition succeeds. The competing stale action receives a conflict response.

---

## Automated Testing

The backend integration test suite validates the application's critical business behavior and authorization rules.

### Test Coverage

| Area                  | Validation                                       |
| --------------------- | ------------------------------------------------ |
| Request creation      | Successful requester submission                  |
| Standard approval     | Manager approval                                 |
| High-risk approval    | Manager-to-System Owner escalation               |
| System Owner approval | Final approval                                   |
| Audit trail           | Approval history retrieval                       |
| Authorization         | Self-approval and unauthorized access protection |
| Concurrency           | Stale version conflict                           |
| Rejection             | Rejection reason and final status                |
| Idempotency           | Duplicate request protection                     |

**Verified test result:** 11 integration tests passed.

### Run the Tests

Configure the dedicated test database connection in PowerShell:

```powershell
$env:ACCESS_REQUEST_TEST_CONNECTION = "Server=localhost;Port=3306;Database=access_request_hub_test;User=root;Password=;"
```

Run the integration test suite:

```powershell
dotnet test
```

The integration tests use a dedicated test database to isolate test execution from the application's development database.

---

## API Overview

The backend exposes RESTful endpoints for user context, request management, approvals, and audit history.

| Method | Endpoint                     | Description                      |
| ------ | ---------------------------- | -------------------------------- |
| GET    | `/api/users`                 | Retrieve demo users              |
| GET    | `/api/me`                    | Retrieve current demo user       |
| POST   | `/api/requests`              | Create an access request         |
| GET    | `/api/requests/my`           | Retrieve current user's requests |
| GET    | `/api/requests/{id}`         | Retrieve request details         |
| GET    | `/api/requests/{id}/audit`   | Retrieve request audit history   |
| GET    | `/api/approvals/inbox`       | Retrieve assigned approval inbox |
| POST   | `/api/requests/{id}/approve` | Approve a request                |
| POST   | `/api/requests/{id}/reject`  | Reject a request                 |

Interactive API documentation is available through Swagger when the backend is running in Development mode.

---

## Security and Engineering Considerations

The implementation emphasizes correctness and backend-enforced business rules.

- Authorization is validated by backend services rather than relying solely on frontend visibility.
- Demo identity is supplied through the `X-Demo-User` request header in Development mode.
- Demo identity simulation is not intended as production authentication.
- Request creation uses idempotency protection.
- Approval and rejection operations use optimistic concurrency.
- Critical state transitions are persisted with their associated audit events.
- Database credentials should be managed outside version control.

---

## Engineering Documentation

Additional engineering evidence is provided in the repository:

| Document                     | Purpose                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------- |
| [PLAN.md](PLAN.md)           | Architecture, implementation plan, testing strategy, and technical trade-offs |
| [AI_USAGE.md](AI_USAGE.md)   | AI-assisted development interactions and verification                         |
| [REVIEW.md](REVIEW.md)       | Engineering review, known limitations, and deferred work                      |
| [INTEGRITY.md](INTEGRITY.md) | Engineering ownership and provenance declaration                              |

---

## Scope and Limitations

This submission focuses on the Phase 1 MVP and its core end-to-end workflow.

The following capabilities are intentionally outside the current implementation scope:

- Production identity provider integration (SSO/OIDC).
- Real email and notification services.
- Automated access provisioning to external applications.
- Cloud deployment and production infrastructure.
- Advanced reporting and enterprise analytics.

The demo authentication mechanism is intended for local assessment and development only.

---

## Assessment Scope

This repository implements the Phase 1 Access Request Hub requirements, focusing on a stable and reproducible vertical slice:

**Create Request → Manager Approval → System Owner Approval (when required) → Rejection or Approval → Audit Trail**

The implementation prioritizes backend correctness, authorization, idempotency, concurrency protection, database consistency, automated tests, and engineering documentation.

---

## License

This repository was developed for an engineering assessment. All rights and usage are subject to the applicable assessment and submission terms.
