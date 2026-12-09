# Access Request Hub — Implementation Plan

## 1. Problem Understanding

Access Request Hub is an internal application designed to manage application access requests through a structured approval workflow.

The system supports four roles:
- Requester
- Manager
- System Owner
- Admin Auditor

The main objective is to ensure that access requests are validated, authorized, processed through the appropriate approval stages, and recorded in an auditable history.

## 2. Architecture Overview

The application uses a separated frontend and backend architecture.

### Backend
- Platform: ASP.NET Core Web API (.NET 10)
- Data access: Entity Framework Core
- Database: MySQL
- API documentation: Swagger / OpenAPI
- Testing: xUnit and ASP.NET Core WebApplicationFactory

### Frontend
- Framework: React
- Build tool: Vite
- Language: JavaScript (JSX)

### Main Components

The backend is responsible for:
- Request creation and validation.
- Role-based authorization.
- Approval and rejection workflows.
- Idempotency handling.
- Optimistic concurrency control.
- Audit event persistence.

The frontend provides the user interface for:
- Switching between seeded demo users.
- Creating access requests.
- Viewing personal requests.
- Processing approval inbox items.
- Viewing request details and audit history.

## 3. Data Model

The application uses four primary entities:

| Entity | Responsibility |
|---|---|
| Users | Stores user identities, roles, and manager relationships. |
| Applications | Stores applications and their assigned System Owners. |
| AccessRequests | Stores request details, approval status, workflow stage, and concurrency version. |
| AuditEvents | Records important request and approval activities. |

Relationships:
- A requester can have multiple access requests.
- A user can be associated with a manager.
- An application is associated with a System Owner.
- An access request can have multiple audit events.

## 4. Business Rules

The implementation enforces the following rules:

1. Every access request starts at the Manager approval stage.
2. Non-high-risk requests can be approved directly by the Manager.
3. Production or Admin access requests require an additional System Owner approval.
4. Managers can only process requests assigned to them at the Manager stage.
5. System Owners can only process requests assigned to them for their applications.
6. Requesters cannot approve their own requests.
7. Rejection requires a reason.
8. Approved and Rejected requests are terminal states.
9. Duplicate submissions using the same ClientRequestId are handled idempotently.
10. Approval actions validate the request version to prevent stale updates.
11. Critical workflow transitions generate audit events.
12. PolicyVersion is stored when a request is created.

## 5. Implementation Order

The implementation was organized into the following stages:

1. Establish the solution structure and backend configuration.
2. Define domain entities, database relationships, and seed data.
3. Implement database migration and persistence configuration.
4. Develop request creation, retrieval, and authorization logic.
5. Implement Manager and System Owner approval workflows.
6. Add idempotency, concurrency protection, and audit logging.
7. Develop frontend pages and API integration.
8. Implement integration tests for critical business scenarios.
9. Prepare technical documentation and verify reproducibility.

## 6. Testing Strategy

Backend integration tests are used to verify critical application behavior, including:

- Successful request creation.
- Standard Manager approval.
- High-risk approval forwarding to the System Owner.
- Final System Owner approval.
- Request rejection.
- Audit trail retrieval.
- Unauthorized access and self-approval prevention.
- Stale version conflict handling.
- Idempotent duplicate submission.

The integration test environment uses a dedicated MySQL database to avoid affecting the application's main database.

## 7. Engineering Trade-offs

### 7.1 Demo Identity Selection

A development-only user selection mechanism using the X-Demo-User header was implemented to simplify role-based workflow demonstrations.

This mechanism is restricted to the Development environment. It is not intended to replace production authentication.

### 7.2 Optimistic Concurrency

Request versioning is used to detect stale approval actions. This avoids relying solely on frontend state and ensures that conflicting updates are rejected by the backend.

### 7.3 Relational Database

MySQL was selected to provide relational integrity through foreign keys, unique constraints, and transactional persistence.

### 7.4 Integration Testing

Integration tests were prioritized for critical workflow behavior because authorization, persistence, concurrency, and audit logging need to be verified together.

## 8. Plan Changes and Implementation Notes

This document was prepared retrospectively to reflect the implementation and decisions made during development.

During implementation, particular attention was given to:
- Separating the test database from the main application database.
- Ensuring approval transitions and audit events are persisted consistently.
- Handling duplicate submissions and stale approval actions at the backend.
- Keeping demo identity selection restricted to development.

Further improvements, including production authentication and additional operational hardening, are documented separately in REVIEW.md.
