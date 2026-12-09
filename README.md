# Access Request Hub

<p align="center">
  <strong>A Fullstack Access Request Management System</strong>
</p>

<p align="center">
  An end-to-end application for managing internal access requests through policy-driven approvals, controlled state transitions, and traceable audit records.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white" alt=".NET 10">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8">
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white" alt="MySQL 8">
  <img src="https://img.shields.io/badge/Integration_Tests-11_Passed-success" alt="11 Integration Tests Passed">
</p>

---

## 1. Project Overview

Access Request Hub is a fullstack application developed to manage internal application access requests through a structured and policy-driven approval process.

In many organizations, application access is requested through informal communication channels such as email or chat. Although these channels are convenient, they can create operational challenges: approval responsibilities become unclear, request histories are difficult to consolidate, duplicate submissions may occur, and important decisions are not always recorded consistently.

Access Request Hub addresses these challenges by introducing a centralized workflow that connects request submission, managerial review, application ownership approval, and audit tracking.

The system is designed around an important engineering principle: **a business-critical workflow must be enforced by the backend, not merely represented by the frontend.**

This means that authorization, approval routing, request status transitions, duplicate protection, and concurrency validation are handled by server-side application logic and supported by database constraints.

### Engineering Objectives

The implementation focuses on five core objectives:

1. **Workflow correctness** — ensure requests follow the appropriate approval sequence based on their risk classification.
2. **Authorization integrity** — ensure only the designated approver can perform an approval action.
3. **Data consistency** — prevent duplicate requests and conflicting state transitions.
4. **Auditability** — preserve a traceable record of important request and approval events.
5. **Reproducibility** — provide database migrations, seed data, automated tests, and setup instructions for repeatable execution.

---

## 2. Application Preview

The following screenshots illustrate the application from operational monitoring to request submission and approval management.

### 2.1 Dashboard Overview

<p align="center">
  <img src="docs/01-dashboard.png" alt="Access Request Hub Dashboard" width="100%">
</p>

<p align="center">
  <em>Dashboard overview for monitoring access request activities and workflow information.</em>
</p>

The dashboard provides an operational overview of the request management process. It serves as the initial point for understanding the application's request activity and current workflow context.

### 2.2 Request Management

<p align="center">
  <img src="docs/02-request-management.png" alt="Access Request Hub Request Management" width="100%">
</p>

<p align="center">
  <em>Request submission and personal request management, including status visibility.</em>
</p>

The request management interface allows users to submit access requests by specifying the target application, environment, access level, and business justification. Users can also review their submitted requests and monitor their progress.

### 2.3 Approval and Audit Trail

<p align="center">
  <img src="docs/03-approval-audit.png" alt="Access Request Hub Approval and Audit Trail" width="100%">
</p>

<p align="center">
  <em>Approval management and request history for tracking decisions and workflow transitions.</em>
</p>

The approval interface presents assigned requests to authorized approvers. Request details and audit history provide additional context for understanding how a request progressed through the approval process.

---

## 3. Core Business Workflow

The approval process is based on the relationship between the requester, the requester's manager, and the system owner of the target application.

### 3.1 Approval Policy

A request is considered high-risk when it involves either:

- Access to the Production environment.
- Administrative (`Admin`) access privileges.

High-risk requests require an additional System Owner approval after Manager approval.

| Environment | Access Level | Required Approval |
|---|---|---|
| NonProduction | Read | Manager |
| Production | Read | Manager → System Owner |
| NonProduction | Admin | Manager → System Owner |
| Production | Admin | Manager → System Owner |

This policy ensures that requests involving elevated privileges or production resources receive additional authorization.

### 3.2 Request Lifecycle

```mermaid
flowchart TD
    A[Requester submits request] --> B[Backend validation]
    B --> C[Manager approval]
    C -->|Reject| R[Rejected]
    C -->|Approve| D{High-risk request?}
    D -->|No| E[Approved]
    D -->|Yes| F[System Owner approval]
    F -->|Reject| R
    F -->|Approve| E
    R --> G[Audit history]
    E --> G
```

### 3.3 State Transition Principles

A request follows a controlled lifecycle:

- A newly created request starts with `Pending` status and is assigned to its Manager.
- A standard request becomes `Approved` after Manager approval.
- A high-risk request remains `Pending` and is forwarded to its designated System Owner after Manager approval.
- A rejection terminates the workflow and requires a rejection reason.
- `Approved` and `Rejected` are terminal states in the implemented workflow.

The backend validates the current request state, approval stage, assigned approver, and expected request version before accepting an action.

This prevents the frontend from independently determining whether an approval is valid.

---

## 4. Technical Architecture

The application uses a separated frontend and backend architecture. The frontend is responsible for user interaction and presentation, while the backend owns business rules, authorization, persistence, and workflow execution.

### 4.1 Architecture Overview

```mermaid
flowchart TB
    U[User / Browser]
    FE[React Frontend]
    API[ASP.NET Core Web API]
    AUTH[Current User Context]
    SVC[Application Services]
    DB[(MySQL Database)]
    AUDIT[Audit Events]

    U --> FE
    FE -->|HTTP / JSON| API
    API --> AUTH
    API --> SVC
    SVC --> DB
    SVC --> AUDIT
    AUDIT --> DB
```

### 4.2 Frontend Layer

**React 19 and Vite**

The frontend provides the application interface and communicates with the backend through RESTful HTTP endpoints.

Its responsibilities include:

- Rendering dashboard, request management, and approval interfaces.
- Managing the active demo user context.
- Submitting request and approval actions.
- Displaying request status, validation feedback, and audit information.
- Handling asynchronous API responses and user interaction states.

Axios is used as the HTTP client, while the application context provides shared user information across the interface.

The frontend is not treated as a trusted enforcement boundary. Hiding an approval button, for example, is not sufficient to secure an approval operation. The backend independently validates the user's authority before changing request state.

### 4.3 Backend Layer

**ASP.NET Core Web API on .NET 10**

The backend exposes REST endpoints and coordinates the application's business operations.

The main responsibilities are separated into:

- **Controllers** — receive HTTP requests, bind input, and return appropriate responses.
- **DTOs** — define the data exchanged between the frontend and backend.
- **Services** — implement request management, approval policies, and business validation.
- **Data** — configure Entity Framework Core and database relationships.
- **Models** — represent application entities and persisted domain information.
- **Migrations** — maintain reproducible database schema changes.

This separation keeps HTTP handling distinct from business logic and persistence concerns.

### 4.4 Persistence Layer

**MySQL and Entity Framework Core**

MySQL stores users, applications, access requests, and audit events.

Entity Framework Core provides object-relational mapping and database operations. Database migrations make the schema reproducible, while relational constraints help preserve data integrity.

The database is not merely a storage destination: it also participates in enforcing important invariants, such as unique request identifiers and valid entity relationships.

---

## 5. Engineering Decisions and Implementation Experiments

This section explains the main engineering problems addressed during implementation, the mechanisms selected, and how their behavior can be evaluated.

### 5.1 Server-Side Authorization

**Problem**

A frontend interface may hide actions from users who should not be allowed to perform them. However, frontend visibility is not a security boundary. A user can still attempt to call an API endpoint directly.

**Implementation**

The backend resolves the current user context and validates authorization inside the application services.

For an approval action, the service checks:

- Whether a valid user context exists.
- Whether the request is still `Pending`.
- Whether the user has the role required for the current approval stage.
- Whether the user is the designated approver.
- Whether the requester is attempting to approve their own request.
- Whether the submitted request version is current.

**How to verify**

1. Create an access request as Alice.
2. Switch to a user who is not assigned as its approver.
3. Attempt to approve the request through the application or API.
4. Verify that the backend rejects the action.

**Expected outcome:** An unauthorized user cannot change the request state, even if an API request is manually submitted.

### 5.2 Idempotent Request Creation

**Problem**

Network delays, repeated clicks, or client retries can cause the same request submission to reach the backend more than once.

Without duplicate protection, one business operation could produce multiple request records.

**Implementation**

The application uses `ClientRequestId` as an idempotency identifier.

The identifier is associated with a unique database constraint. When the same requester submits a request with an existing identifier, the service returns the existing request rather than creating another business record.

The implementation also distinguishes requests belonging to different users, preventing an identifier from being reused to retrieve another user's request.

**How to verify**

1. Generate a `ClientRequestId`.
2. Submit a request using that identifier.
3. Submit the same operation again with the same identifier and requester.
4. Inspect the response and database records.
5. Repeat with a different requester to evaluate the ownership restriction.

**Expected outcome:** Repeated submissions using the same identifier do not create duplicate business records for the same requester.

**Engineering consideration:** Application-level duplicate checks alone are insufficient when requests arrive concurrently. The database uniqueness constraint is an important part of the protection mechanism.

### 5.3 Optimistic Concurrency Control

**Problem**

Two approval actions may be submitted against the same request at nearly the same time.

For example, an approver may open a request in two browser tabs. Both tabs initially display the same request version. If both actions are accepted without concurrency validation, the system could process conflicting decisions based on stale information.

**Implementation**

Each request has a `Version` value.

An approval or rejection action includes the version observed by the client. The backend uses a conditional database update that checks the request identity, current version, status, assigned approver, and approval stage.

A successful state transition increments the version. If another operation has already changed the request, the stale operation cannot satisfy the original conditions and is rejected as a conflict.

**How to verify**

1. Retrieve a pending request and record its current version.
2. Prepare two approval operations using that same version.
3. Execute both operations against the same request.
4. Inspect the responses and final database state.

**Expected outcome:** Only one competing state transition succeeds. The stale operation receives a conflict response instead of overwriting the newer state.

This approach is an example of optimistic concurrency: operations proceed without holding a long-running lock, while conflicting writes are detected at update time.

### 5.4 Transactional Workflow and Audit Persistence

**Problem**

A workflow transition and its audit record represent two related business outcomes.

If the request becomes approved but its corresponding audit event is not persisted, the system loses important traceability. The opposite situation is also undesirable: an audit event should not claim that an approval occurred if the request transition failed.

**Implementation**

Critical workflow changes and their corresponding audit events are persisted within the same database transaction.

The application records important events such as request creation, approval decisions, and rejection decisions.

This creates a consistent relationship between the current request state and the recorded workflow history.

**How to verify**

1. Submit a request and inspect its initial audit history.
2. Approve or reject the request using an authorized user.
3. Retrieve the request and its audit history.
4. Compare the final state with the recorded event.

**Expected outcome:** A successful workflow transition is accompanied by its corresponding audit record. A failed transaction should not leave a partially persisted business operation.

### 5.5 Risk-Based Approval Routing

**Problem**

Not all access requests carry the same level of operational risk.

A standard read-only request in a non-production environment does not require the same approval depth as production access or administrative privileges.

**Implementation**

The backend classifies requests using the environment and access level.

- NonProduction + Read requires Manager approval.
- Production + Read requires Manager followed by System Owner approval.
- NonProduction + Admin requires Manager followed by System Owner approval.
- Production + Admin requires Manager followed by System Owner approval.

After Manager approval, the service either completes a standard request or forwards a high-risk request to the application owner.

**How to verify**

Create requests for each combination of environment and access level. Approve each request as its assigned Manager and inspect the resulting approval stage and assigned approver.

**Expected outcome:** The workflow follows the configured approval policy rather than relying on a user-selected approval path.

---

## 6. Data Model and Integrity

The application uses a relational data model centered on four primary entities.

| Entity | Responsibility |
|---|---|
| Users | Stores user identities, roles, and reporting relationships. |
| Applications | Stores application information and its designated System Owner. |
| Access Requests | Stores request details, approval state, assignment, and version information. |
| Audit Events | Stores chronological records of important request events. |

### Important Integrity Mechanisms

- Primary keys identify individual records.
- Foreign keys maintain relationships between requests, users, applications, and audit events.
- A unique constraint protects `ClientRequestId`.
- Request versioning supports optimistic concurrency.
- Restricted deletion behavior protects referenced business records.
- Database migrations provide a repeatable schema creation process.
- Audit events are preserved through the normal workflow rather than being treated as disposable request metadata.

The design separates the current state of a request from its historical event records. This makes it possible to inspect both the latest workflow outcome and the decisions that led to it.

---

## 7. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 | Component-based user interface |
| Build Tool | Vite | Frontend development and production build |
| Styling | Tailwind CSS | Interface styling |
| Backend | ASP.NET Core Web API | REST API and application services |
| Runtime | .NET 10 | Backend execution |
| ORM | Entity Framework Core | Data access and migrations |
| Database | MySQL | Relational persistence |
| HTTP Client | Axios | Frontend API communication |
| API Documentation | Swagger / OpenAPI | API exploration and documentation |
| Testing | xUnit | Automated backend integration tests |
| Version Control | Git | Source history and release tracking |

---

## 8. Project Structure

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
│   ├── 01-dashboard.png
│   ├── 02-request-management.png
│   └── 03-approval-audit.png
│
├── AccessRequestHub.slnx
├── PLAN.md
├── AI_USAGE.md
├── REVIEW.md
├── INTEGRITY.md
└── README.md
```

---

## 9. Demo Environment

The application includes five seeded users representing the required business roles.

| User | Email | Role | Responsibility |
|---|---|---|---|
| Alice | alice@example.local | Requester | Submits access requests |
| Bob | bob@example.local | Manager | Reviews Alice's requests |
| Carol | carol@example.local | SystemOwner | Owns CRM |
| Dana | dana@example.local | SystemOwner | Owns Finance Portal |
| Erin | erin@example.local | AdminAuditor | Reviews requests and audit history |

### Seeded Applications

| Application | System Owner |
|---|---|
| CRM | Carol |
| Finance Portal | Dana |

### Available Access Options

**Environments**
- NonProduction
- Production

**Access Levels**
- Read
- Admin

### Demo Authentication

The application uses a simulated user context through the `X-Demo-User` HTTP header in Development mode.

This mechanism makes it possible to demonstrate different roles and approval responsibilities without configuring an external identity provider.

It is intended for local development and assessment demonstrations, not production authentication.

---

## 10. Demonstration Scenarios

The following scenarios provide a practical walkthrough of the implemented business rules.

### Scenario 1 — Standard Access Request

1. Switch to Alice.
2. Submit a CRM request.
3. Select NonProduction and Read.
4. Switch to Bob.
5. Open the Approval Inbox.
6. Approve the request.

**Expected result:** The request becomes `Approved` after Manager approval.

### Scenario 2 — Production Access Request

1. Switch to Alice.
2. Submit a CRM request with Production and Read.
3. Switch to Bob and approve.
4. Switch to Carol and approve.

**Expected result:** The request is forwarded to the CRM System Owner after Manager approval and becomes `Approved` after the second approval.

### Scenario 3 — Administrative Access Request

1. Switch to Alice.
2. Submit a Finance Portal request with NonProduction and Admin.
3. Switch to Bob and approve.
4. Switch to Dana and review the request.

**Expected result:** The request requires System Owner approval from Dana before it can become `Approved`.

### Scenario 4 — Rejected Request

1. Switch to Alice and submit a request.
2. Switch to Bob.
3. Reject the request with a valid reason.
4. Open the request detail and inspect the audit history.

**Expected result:** The request becomes `Rejected`, the reason is recorded, and the rejection is visible in the audit history.

### Scenario 5 — Unauthorized Approval

Attempt to approve a request using a user who is not its assigned approver.

**Expected result:** The backend denies the operation and preserves the existing request state.

### Scenario 6 — Duplicate Request Submission

Submit the same request again using the same `ClientRequestId`.

**Expected result:** The existing request is returned for the same requester rather than creating a duplicate business record.

### Scenario 7 — Concurrent Approval

Execute two approval operations using the same request version.

**Expected result:** One state transition succeeds, while the competing stale operation receives a conflict response.

---

## 11. Automated Testing and Verification

Automated integration testing is used to evaluate the backend behavior through application-level requests rather than testing isolated methods alone.

The test suite focuses on critical business behavior, including request creation, approval routing, authorization, rejection, idempotency, and concurrency.

### 11.1 Test Coverage

| Test Area | What Is Verified |
|---|---|
| Request creation | A valid requester can submit an access request. |
| Standard approval | Manager approval completes a standard request. |
| High-risk approval | Manager approval forwards a high-risk request. |
| System Owner approval | The designated owner can complete the second approval stage. |
| Audit history | Workflow decisions can be retrieved from audit records. |
| Authorization | Unauthorized and self-approval actions are rejected. |
| Concurrency | A stale request version cannot overwrite a newer transition. |
| Rejection | A valid rejection reason is stored with the final state. |
| Idempotency | Repeated submissions do not create duplicate business records. |

<blockquote>
  **Verification result:** 11 integration tests passed during the implementation verification.
</blockquote>

### 11.2 Test Database Isolation

The integration tests use a dedicated MySQL database named `access_request_hub_test`.

This separates test execution from the development database and reduces the risk of test operations modifying application development data.

Configure the test database connection in PowerShell:

```powershell
$env:ACCESS_REQUEST_TEST_CONNECTION = "Server=localhost;Port=3306;Database=access_request_hub_test;User=root;Password=;"
```

Run the test suite from the repository root:

```powershell
dotnet test
```

The reported test result should always be interpreted alongside the actual output of the test command.

### 11.3 Frontend Build Verification

From the frontend directory:

```powershell
cd frontend
npm install
npm run build
```

A successful production build verifies that the frontend source can be compiled by the configured Vite build process.

---

## 12. API Reference

The backend exposes RESTful endpoints for user context, request management, approvals, and audit history.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Retrieve demo users |
| GET | `/api/me` | Retrieve current demo user |
| POST | `/api/requests` | Create an access request |
| GET | `/api/requests/my` | Retrieve current user's requests |
| GET | `/api/requests/{id}` | Retrieve request details |
| GET | `/api/requests/{id}/audit` | Retrieve request audit history |
| GET | `/api/approvals/inbox` | Retrieve assigned approval inbox |
| POST | `/api/requests/{id}/approve` | Approve a request |
| POST | `/api/requests/{id}/reject` | Reject a request |

Interactive API documentation is available through Swagger when the backend is running in Development mode:

`http://localhost:5219/swagger`

---

## 13. Running the Application Locally

### 13.1 Prerequisites

Install the following tools:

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

### 13.2 Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd access-request-hub
```

### 13.3 Configure MySQL

Create a development database and configure the connection string in:

`backend/AccessRequest.Api/appsettings.json`

Example:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=access_request_hub;User=root;Password=;"
  }
}
```

Replace the connection values according to your local MySQL configuration.

Do not commit real credentials to version control.

### 13.4 Apply Database Migrations

From the repository root:

```powershell
dotnet ef database update `
  --project backend/AccessRequest.Api `
  --startup-project backend/AccessRequest.Api
```

If the EF CLI is not installed:

```powershell
dotnet tool install --global dotnet-ef
```

### 13.5 Start the Backend

```powershell
dotnet restore
dotnet run --project backend/AccessRequest.Api
```

The backend is available at:

`http://localhost:5219`

Useful endpoints:

- Swagger: `http://localhost:5219/swagger`
- Health: `http://localhost:5219/api/health`
- Database health: `http://localhost:5219/api/health/database`

### 13.6 Configure and Start the Frontend

Open another terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5219/api
```

Start the development server:

```powershell
npm run dev
```

The frontend is available at:

`http://localhost:5173`

Both frontend and backend must be running for the application to operate correctly.

---

## 14. Security Considerations and Known Limitations

The implementation prioritizes backend-enforced authorization, data integrity, and workflow consistency. However, the current submission is an assessment-oriented MVP rather than a production-ready enterprise deployment.

### Implemented Controls

- Backend authorization checks for request and approval operations.
- Development-only simulated user identity.
- Idempotency protection for request creation.
- Optimistic concurrency for approval and rejection operations.
- Relational database constraints.
- Transactional persistence of critical workflow changes and audit events.
- Request rejection with a required reason.

### Known Limitations

The following capabilities are outside the current Phase 1 implementation:

- Production identity provider integration, such as SSO/OIDC.
- Real email and notification services.
- Automated access provisioning to external applications.
- Production cloud deployment and infrastructure.
- Advanced reporting and enterprise analytics.

The demo authentication mechanism must be replaced with an appropriate production identity and authentication solution before real organizational use.

---

## 15. Engineering Documentation

Additional engineering evidence and implementation decisions are documented separately.

| Document | Description |
|---|---|
| [PLAN.md](PLAN.md) | Problem understanding, architecture, implementation sequence, testing strategy, and technical trade-offs. |
| [AI_USAGE.md](AI_USAGE.md) | AI-assisted development interactions, accepted or modified suggestions, and verification. |
| [REVIEW.md](REVIEW.md) | Engineering review findings, severity, known limitations, and deferred improvements. |
| [INTEGRITY.md](INTEGRITY.md) | Engineering ownership declaration, AI usage, and work provenance. |

---

## 16. Assessment Scope

This repository represents the Phase 1 implementation of Access Request Hub.

The implemented vertical slice covers:

**Create Request → Manager Approval → System Owner Approval (when required) → Approval or Rejection → Audit Trail**

The implementation prioritizes business-rule enforcement, authorization, idempotency, concurrency protection, database consistency, automated integration testing, and reproducible engineering documentation.

Further capabilities are intentionally deferred until additional requirements are provided.

---

## License

This repository was developed for an engineering assessment. All rights and usage are subject to the applicable assessment and submission terms.
