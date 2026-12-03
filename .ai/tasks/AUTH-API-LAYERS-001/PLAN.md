# AUTH-API-LAYERS-001

Date: 2026-12-03. Status: approved by user in conversation; implemented and verified.

## Verified findings
- Routed AccessComponent calls AccountApi directly; LearnerSession stores JWT/account/expiry only in memory.
- Existing AuthManagement/AuthService implement legacy CRM/OTP responses and endpoints.
- Learner services use ApiClient; AdminApi/ShadowingApi additionally download blobs with HttpClient.
- HttpCore legacy defaults invoke AuthTokenService and HandleHttp, which are incompatible with the learner Bearer/ProblemDetail flow.
- Existing uncommitted changes include access, account API, auth guard, routes, sidebar and config. Preserve them.

## Proposed implementation
1. Add typed request support in HttpCore for the current API, including query/body/FormData/blob and raw HTTP errors. Route ApiClient through it while preserving ProblemDetail mapping and scoped Bearer interceptor behavior.
2. Introduce domain management classes for services under data/services/learner (account, learning, review, match, telegram, shadowing, admin). Move consuming components to management injection; keep HTTP paths/DTO contracts in services.
3. Replace active AuthService/AuthManagement behavior with current email/password login/register/logout. AccessComponent uses AuthManagement; management establishes/clears LearnerSession. Adapt compiled legacy auth consumers as needed without inventing OTP/reset endpoints absent from the current API.
4. Persist accessToken/expiresAt/account in a namespaced localStorage record; restore synchronously before guards/interceptors need the session. Validate stored data/expiry, clear invalid or expired state and clear on logout/401. Persist profile/preference updates too; never store passwords.
5. Add focused HTTP/management/session tests for request contracts, reload restoration, invalid/expired storage, account updates and logout/401 cleanup. Update existing orchestration test providers for the management boundary.

## Verification and handoff
- Run relevant Jasmine/Karma suites headlessly, TypeScript/template checks and one build using existing tooling; record commands and exit codes.
- Review diff/status, preserving pre-existing edits. Run change_report.py, review its output, and update verified data-access/auth/core module memory and task RESULT.
- No dependencies, backend changes, deployment, commits or pushes.

## Risks
- Shared HTTP transport and multiple component injections require regression checks across learner/admin/shadowing flows.
- localStorage survives reload/browser restart until server expiry; there is no refresh endpoint in the current contract. Storage failures must leave the current session usable in memory.
