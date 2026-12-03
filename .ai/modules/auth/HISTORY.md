# History

## 2026-11-27 TASK-20261127-ONBOARDING
- Added SUMMARY/LOGIC for login, remembered login, reset and incomplete signup, verified against `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`; source unchanged.
- Development build/app TS check exit 0; authenticated browser flows were not run. [Task result](../../tasks/TASK-20261127-ONBOARDING/RESULT.md).

## 2026-11-27 TASK-20261127-FIVE-FLOWS
- Updated active source/module memory for the approved five-flow frontend; earlier onboarding entries remain historical.
- Verification: 68 Jasmine tests, app/spec TS checks and production build pass; real local API/Chrome smoke passes within empty-curriculum/disabled-bot limits. Full commands and risks in task RESULT.

- 2026-12-03 AUTH-API-LAYERS-001: AccessComponent → AuthManagement → AuthService → ApiClient → HttpCore now uses email/password API responses. Management establishes persistent LearnerSession; header logout clears local state even on remote failure. Legacy LoginComponent delegates to AccessComponent; unsupported sample password reset methods reject locally without HTTP. Full ChromeHeadless suite 116/116 passed; production build and TypeScript spec check exited 0. See task result for focused follow-up and environment limitations.
