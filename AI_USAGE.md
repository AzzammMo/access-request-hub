# AI Usage Documentation

## 1. Overview

AI-assisted tools were used during the development of Access Request Hub to support engineering activities, including architecture discussions, implementation guidance, debugging, test design, and technical documentation.

AI was treated as an engineering assistant rather than an autonomous decision-maker. Suggestions were reviewed against the assessment requirements, existing codebase, application behavior, and test results before being incorporated.

The implementation decisions, code integration, debugging, and final verification remained under my responsibility.

## 2. AI Tools Used

| Tool | Purpose |
|---|---|
| ChatGPT | Architecture discussions, implementation guidance, code review, debugging, test scenarios, and documentation assistance. |

AI assistance was primarily used during the development and validation of the backend, frontend integration, and engineering documentation.

## 3. Significant AI-Assisted Interactions

### 3.1 Architecture and Business Workflow Design

**Problem:** The application required a structured approval workflow involving Requesters, Managers, and System Owners, with different paths depending on access risk.

**AI Suggestion:** Use a service-oriented backend structure, separate request management from approval processing, and implement sequential approval stages based on environment and access level.

**My Decision:** Accepted the architectural direction and adapted it to the assessment's actual business rules. I implemented separate `AccessRequestService` and `ApprovalService` responsibilities and ensured that workflow authorization was enforced on the backend.

**Reason:** Separating request creation from approval processing makes business responsibilities clearer and reduces the risk of mixing validation, authorization, and workflow transition logic.

### 3.2 Idempotency and Concurrency Protection

**Problem:** Duplicate submissions and simultaneous approval actions could result in inconsistent business records or workflow states.

**AI Suggestion:** Introduce a client-generated request identifier for idempotency and a version-based concurrency mechanism for approval operations.

**My Decision:** Accepted and implemented the approach using `ClientRequestId`, a unique database index, and a concurrency `Version` field. Approval and rejection operations also use conditional database updates to ensure that only valid state transitions succeed.

**Reason:** These mechanisms provide stronger consistency guarantees than relying on frontend validation or checking request status only before an update.

### 3.3 Integration Testing and Database Isolation

**Problem:** The application required integration tests that could validate actual API behavior without modifying the main development database.

**AI Suggestion:** Use ASP.NET Core integration testing with a custom `WebApplicationFactory` and a dedicated test database.

**My Decision:** Accepted and configured a separate MySQL test database, replacing the application's database configuration during test execution. I then executed the integration test suite to verify critical business scenarios.

**Reason:** Isolating test data prevents automated tests from interfering with the main development environment and makes test execution more predictable.

### 3.4 Frontend and Backend Authentication Debugging

**Problem:** The frontend displayed an authentication error even though the backend endpoints returned valid JSON when accessed directly.

**AI Suggestion:** Inspect API response handling, Axios configuration, authentication headers, and the React context initialization flow.

**My Decision:** Used direct HTTP requests and browser developer tools to compare backend responses with frontend expectations. I reviewed the response structure, corrected frontend integration issues, and aligned the authentication provider with the actual API contract.

**Reason:** This debugging process demonstrated that a successful backend response does not automatically guarantee successful frontend integration. Both sides must agree on response structure, headers, and state initialization.

### 3.5 Engineering Documentation and Self-Review

**Problem:** The assessment required more than a working application. It also required evidence of engineering decisions, testing strategy, AI usage, and production-readiness considerations.

**AI Suggestion:** Organize the evidence into separate documents covering the implementation plan, AI usage, self-review, integrity declaration, and setup instructions.

**My Decision:** Adopted the documentation structure while reviewing each statement against the actual implementation and assessment requirements.

**Reason:** Clear engineering documentation makes the implementation easier to evaluate, reproduce, and maintain. It also makes design decisions and known limitations explicit.

## 4. Three Things AI Got Wrong

AI-generated suggestions were not always directly applicable to the existing codebase. The following examples demonstrate why independent verification was necessary.

### 4.1 Incorrect Frontend Module References

**AI Suggestion:** A revised authentication implementation was discussed using different context module names and import paths.

**What Was Wrong:** The suggested import paths did not consistently match the actual files in the frontend project. This resulted in module resolution errors and missing exports during the Vite build process.

**How I Addressed It:** I inspected the actual frontend directory structure, reviewed `main.jsx` and the context modules, corrected the import references, and ran `npm run build` to verify the module exports.

**Lesson Learned:** AI-generated code must be checked against the actual project structure. A logically correct implementation can still fail because of incorrect module references.

### 4.2 Incomplete Frontend API Response Diagnosis

**AI Suggestion:** Initial debugging focused on response parsing and HTTP caching behavior.

**What Was Wrong:** The first diagnosis did not immediately identify the actual integration issue. The backend `/api/users` and `/api/me` endpoints were returning valid JSON, while the frontend continued displaying an authentication error.

**How I Addressed It:** I independently tested the endpoints using PowerShell, inspected response status codes and content types, reviewed browser Network and Console panels, and compared the API contract with frontend authentication logic.

**Lesson Learned:** Debugging should be evidence-driven. A frontend error message alone is insufficient to establish whether the problem originates from the backend, network layer, or frontend state management.

### 4.3 Overly Broad Implementation Suggestions

**AI Suggestion:** Some proposed solutions introduced additional changes beyond the immediate problem being addressed.

**What Was Wrong:** Applying multiple changes simultaneously could introduce new errors and make the original issue harder to isolate.

**How I Addressed It:** I narrowed the scope of each change, inspected the affected files, and verified the result through targeted commands and application testing before proceeding.

**Lesson Learned:** Engineering changes should be incremental and traceable. Each modification must have a clear purpose and a verifiable outcome.

## 5. Verification and Responsibility

AI-generated recommendations were not treated as proof of correctness.

The following verification practices were used throughout development:

- Reviewing generated code against the existing project architecture.
- Checking API responses through direct HTTP requests.
- Inspecting browser developer tools during frontend integration.
- Running backend integration tests against a dedicated test database.
- Running the frontend production build.
- Reviewing business rules and authorization behavior against the assessment requirements.

The final implementation and its technical decisions remain my responsibility. I must be able to explain the application's architecture, business logic, security considerations, testing approach, and known limitations.

## 6. Final Statement

AI assistance accelerated selected development and documentation activities, but engineering judgment remained essential throughout the process.

The experience reinforced the importance of validating assumptions, understanding generated code, investigating failures using evidence, and ensuring that every implementation decision is consistent with the application's requirements.