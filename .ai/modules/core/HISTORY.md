# History

## 2026-11-27 TASK-20261127-ONBOARDING
- Recorded config, HTTP/error handling, auth/cache/roles, empty placeholders and inactive logger wiring from source at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`; no runtime implementation changed.
- Development build/app TS check exit 0; no live auth/API calls. [Task result](../../tasks/TASK-20261127-ONBOARDING/RESULT.md).

## 2026-11-27 TASK-20261127-FIVE-FLOWS
- Updated active source/module memory for the approved five-flow frontend; earlier onboarding entries remain historical.
- Verification: 68 Jasmine tests, app/spec TS checks and production build pass; real local API/Chrome smoke passes within empty-curriculum/disabled-bot limits. Full commands and risks in task RESULT.

- 2026-12-03 AUTH-API-LAYERS-001: LearnerSession synchronously restores validated token/account/expiry from localStorage key learning-english.session.v1, persists account replacements, clears invalid/expired state and logout/401 state. AuthGuard uses this session. ApiClient uses HttpCore typed request/blob transport; current requests do not invoke legacy token/error helpers. Full ChromeHeadless suite 116/116 passed; production build and TypeScript spec check exited 0. See task result for focused follow-up and environment limitations.
