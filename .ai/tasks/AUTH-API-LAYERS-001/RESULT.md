# AUTH-API-LAYERS-001 — result draft

Generated: 2026-12-03
Base: `HEAD` | HEAD: `7bd97b6`

## Changed / untracked paths (not proof of task ownership)
- `.ai/tasks/AUTH-API-LAYERS-001/PLAN.md`
- `.ai/tasks/AUTH-API-LAYERS-001/migrate.cjs`
- `src/app/common/constants/enum/web-routes.ts`
- `src/app/core/auth/learner-session.service.spec.ts`
- `src/app/core/auth/learner-session.service.ts`
- `src/app/core/guards/auth.guard.ts`
- `src/app/core/services/http-core.service.ts`
- `src/app/data/management/account-management.ts`
- `src/app/data/management/admin-management.ts`
- `src/app/data/management/auth-management.spec.ts`
- `src/app/data/management/auth-management.ts`
- `src/app/data/management/learning-management.ts`
- `src/app/data/management/match-management.ts`
- `src/app/data/management/review-management.ts`
- `src/app/data/management/shadowing-management.ts`
- `src/app/data/management/telegram-management.ts`
- `src/app/data/services/auth/auth.service.ts`
- `src/app/data/services/learner/account-api.service.ts`
- `src/app/data/services/learner/admin-api.service.ts`
- `src/app/data/services/learner/api-client.service.ts`
- `src/app/data/services/learner/learner-api.spec.ts`
- `src/app/data/services/learner/learning-api.service.ts`
- `src/app/data/services/learner/shadowing-api.service.ts`
- `src/app/lib/components/layout/header/header.component.ts`
- `src/app/lib/components/layout/sidebar/sidebar.component.html`
- `src/app/lib/components/learner/learner-behavior.spec.ts`
- `src/app/lib/components/learner/published-audio.component.ts`
- `src/app/lib/components/learner/recording-list.component.ts`
- `src/app/lib/components/learner/shadowing-activity.component.ts`
- `src/app/lib/components/learner/shadowing.spec.ts`
- `src/app/screen/admin/accounts.component.ts`
- `src/app/screen/admin/admin-authoring.spec.ts`
- `src/app/screen/admin/lessons.component.ts`
- `src/app/screen/admin/question-editor.component.ts`
- `src/app/screen/admin/questions.component.ts`
- `src/app/screen/auth/access/access.component.html`
- `src/app/screen/auth/access/access.component.ts`
- `src/app/screen/auth/login/login.component.ts`
- `src/app/screen/learn/catalog.component.ts`
- `src/app/screen/learn/lesson.component.ts`
- `src/app/screen/play/match-result.component.ts`
- `src/app/screen/play/play.component.ts`
- `src/app/screen/play/room.component.ts`
- `src/app/screen/practice/practice-flow.spec.ts`
- `src/app/screen/practice/practice.component.ts`
- `src/app/screen/practice/result.component.ts`
- `src/app/screen/profile/history.component.ts`
- `src/app/screen/profile/preferences.component.ts`
- `src/app/screen/profile/recordings.component.ts`
- `src/app/screen/review/item-history.component.ts`
- `src/app/screen/review/review.component.ts`
- `src/app/screen/telegram/delivery.component.ts`
- `src/app/screen/telegram/telegram.component.ts`
- `src/app/screen/today/today.component.ts`
- `src/assets/config.json`

## Functional summary
- Approved plan implemented. Controllers inject domain management classes; services retain endpoint/DTO contracts. ApiClient centralizes query/ProblemDetail conversion and delegates JSON/FormData/Blob HTTP to HttpCore.
- AuthManagement → AuthService now uses current email/password login/register/logout. AccessComponent establishes state through management. LoginComponent delegates to AccessComponent; unrouted reset sample methods reject locally because the current API has no reset/OTP contract.
- LearnerSession persists accessToken/account/absolute expiry under localStorage key learning-english.session.v1 and restores synchronously before guards/interceptors. Account replacements persist too. Invalid/expired storage, logout and private 401 remove state; passwords are never persisted. Storage failures retain the memory session.
- AuthGuard now reads LearnerSession; Header clears local credentials and returns to login even when server logout fails. Existing trusted-origin Bearer boundaries, query/body/204/ProblemDetail and private media path checks remain covered.
- Existing user edits in routes/sidebar/access template/config preserved; edits to access/account API/guard were integrated with this request. The path inventory above includes those pre-existing edits and is not a task-ownership list. Additional module-memory updates after report generation are listed below.

## Tests and checks
- npx tsc --noEmit -p tsconfig.spec.json — exit 0.
- npm run build — sandbox attempt exit 1 (Windows parent-path access denied); elevated retry exit 0, production build complete. Initial bundle 833.11 kB exceeds configured 500 kB warning; crypto-js CommonJS and CSS selector warnings remain. Shared HttpCore references legacy helpers; no new dependency was installed.
- npm.cmd test -- --watch=false --browsers=ChromeHeadless (CHROME_BIN points to installed Chrome; outside sandbox) — exit 0, full suite 116/116 passed.
- npm.cmd test -- --watch=false --browsers=ChromeHeadless --include=src/app/data/management/auth-management.spec.ts — exit 0, 7/7 passed after adding the final restored-token/private-401 regression case. The full suite was not repeated after this test-only addition; the final TypeScript check also passed after removing unused auth forwarding methods from the new AccountManagement (authentication is owned by AuthManagement).
- Initial npm test invocation in PowerShell did not forward options; sandbox Chrome could not start due GPU/cache permissions, so that watcher was stopped (exit 1). Corrected command uses npm.cmd and the explicit headless arguments.
- change_report.py --task AUTH-API-LAYERS-001 --base HEAD — exit 0 using installed Python 3.11.9 executable. Default python shim initially failed (exit 1, no pyenv version selected); no environment configuration changed.
- node .ai/tasks/AUTH-API-LAYERS-001/migrate.cjs — exit 0; 26 controllers use management, no direct learner domain service imports remain in components.
- git diff/status reviewed. Full git diff --check exits 1 for pre-existing trailing whitespace in sidebar.component.html:4. git diff --check excluding that file exits 0.

## Risks / unresolved items
- No live backend/browser sign-in or microphone smoke was performed; verification uses Angular HTTP testing and headless component/session tests.
- localStorage survives browser restart until server expiry. No refresh endpoint is used; expired/revoked tokens require login. Cross-tab session synchronization is outside this task.
- If remote logout fails, local credentials are cleared, but server revocation cannot be guaranteed; the backend expiry remains authoritative.

## Module memory updated
- PROJECT_INDEX.md and CONVENTIONS.md updated for the active layers and persistent auth.
- auth SUMMARY/LOGIC/HISTORY; core and data-access SUMMARY/HISTORY; admin-authoring and shadowing SUMMARY/HISTORY updated with verified entry points and results.
- Task plan marked approved/implemented. migrate.cjs is now a read-only layer-boundary check, not a rerunnable source writer.

## Next action
- Review changes; no commit, push or deployment performed.
