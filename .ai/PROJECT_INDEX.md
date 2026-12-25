# Project index

2026-12-25 SPEAKING-006: `/speaking` area, `core/speech`, read-aloud buttons; six menu items. No new dependencies. [Result](tasks/SPEAKING-006/RESULT.md).

2026-12-03 AUTH-API-LAYERS-001: controller → management → API service → ApiClient → HttpCore across learner/admin/shadowing. Current AuthManagement establishes persistent token/account/expiry; F5 restores valid sessions, logout/401/expiry clears storage. Full 116-test suite, TypeScript and production build passed; see [result](tasks/AUTH-API-LAYERS-001/RESULT.md).

2026-12-01 ADMIN-AUTHORING-001 adds role-aware login/AdminGuard/menu and guided /admin question/review/lesson/account screens. 15 templates, dictionary lookup/autofill, private audio and incomplete drafts; no dependencies. Full 105 Chrome tests and production build passed. Previous shadowing work preserved. [Module](modules/admin-authoring/SUMMARY.md), [result](tasks/ADMIN-AUTHORING-001/RESULT.md).

2026-12-01 SHADOWING-001 adds segmented shadowing, explicit recording persistence through BE PostgreSQL, private `/profile/recordings` history and optional pronunciation feedback. No new dependencies. [Module](modules/shadowing/SUMMARY.md), [result](tasks/SHADOWING-001/RESULT.md). Older local-only recorder notes below apply to legacy questions.

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS (working tree; base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9). User approved implementation in conversation. This supersedes the onboarding-only runtime map.

- Angular core 19.2.20/CLI 19.2.22, TS 5.7.3, RxJS 7.8.2; no dependencies changed.
- src/main.ts -> ApplicationModule (NgModule) -> ApplicationRouting; feature pages remain standalone and lazy-loaded.
- Shell: ScreenComponent -> existing BaseLayoutComponent -> header (menu + avatar menu)/outlet, bottom nav on mobile; no sidebar since UI-OVERHAUL-001. Public landing/login/register sit outside it. AuthGuard protects learner pages and routes unconfigured accounts to setup.
- Active auth: email/password, JWT Bearer and account/expiry persisted by LearnerSession in localStorage; no OTP/cookies/password cache/refresh. Reload restores valid sessions. Legacy dashboard/signup/reset samples remain unmounted.
- Source contract: ../be_learning_english/docs/swagger.json; 40 learner operations implemented under data/services/learner. Backend source/schema unchanged by frontend task.
- UI: existing Bootstrap/custom layout, shared controls and question renderer, Roboto 16px body, pure label/answer/error/accepted-part pipes; no computed function calls in new HTML bindings.

| Boundary | Source | Memory |
|---|---|---|
| App/shell | application.routes.ts; screen/screen.*; lib/components/layout | [Summary](modules/app-shell/SUMMARY.md) |
| Core | core/auth/learner-session.service.ts; guards; interceptors; state | [Summary](modules/core/SUMMARY.md) |
| Auth + profile | screen/auth/access; screen/profile; screen/welcome; screen/today | [Summary](modules/auth/SUMMARY.md) |
| Typed API | common/models/learning-api.model.ts; data/services/learner | [Summary](modules/data-access/SUMMARY.md) |
| Learning | screen/learn; screen/practice | [Summary](modules/learning/SUMMARY.md) |
| Review | screen/review; shared practice/result | [Summary](modules/review/SUMMARY.md) |
| Matches | screen/play | [Summary](modules/match/SUMMARY.md) |
| Telegram | screen/telegram; profile/history | [Summary](modules/telegram/SUMMARY.md) |
| Shared UI/styles | lib/components/learner; lib/pipes/learner-label.pipe.ts; lib/styles | [Summary](modules/shared/SUMMARY.md) |
| Legacy dashboard | screen/dashboard (unmounted sample) | [Summary](modules/dashboard/SUMMARY.md) |

Routes: / (landing), /auth/login, /auth/register; protected /setup, /today, /learn, /review, /play, /profile (and nested lesson/session/room/result/history/telegram routes). /dashboard redirects to /today; wildcard shows 404. Full mapping: [screens/API](tasks/TASK-20261127-FIVE-FLOWS/SCREEN_API_MAPPING.md).

[Architecture](ARCHITECTURE.md) · [API index](API_INDEX.md) · [Conventions](CONVENTIONS.md) · [Quality](QUALITY_GATES.md) · [Task result](tasks/TASK-20261127-FIVE-FLOWS/RESULT.md).
Inventory is mechanical; read relevant SUMMARY then targeted live source. Live source wins over older historical notes.
