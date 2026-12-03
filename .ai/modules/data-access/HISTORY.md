# History

## 2026-11-27 TASK-20261127-ONBOARDING
- Mapped AuthService/AuthManagement, keyed response models and session effects at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`; source/dependencies unchanged.
- Development build/app TS check exit 0; backend compatibility not tested. [Task result](../../tasks/TASK-20261127-ONBOARDING/RESULT.md).

## 2026-11-27 TASK-20261127-FIVE-FLOWS
- Updated active source/module memory for the approved five-flow frontend; earlier onboarding entries remain historical.
- Verification: 68 Jasmine tests, app/spec TS checks and production build pass; real local API/Chrome smoke passes within empty-curriculum/disabled-bot limits. Full commands and risks in task RESULT.

- 2026-12-03 AUTH-API-LAYERS-001: Learner/admin/shadowing controllers use domain management classes in data/management. AuthManagement/AuthService implement the current email/password contract; AccountApi keeps forwarding compatibility methods. ApiClient delegates HTTP to HttpCore and preserves typed query/body/FormData/Blob/ProblemDetail semantics. Private media paths remain validated by services. Full ChromeHeadless suite 116/116 passed; production build and TypeScript spec check exited 0. See task result for focused follow-up and environment limitations.
