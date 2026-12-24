# Architecture

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; working tree.

## Bootstrap and routes
src/main.ts still bootstraps ApplicationModule; APP_INITIALIZER loads assets/config.json through AppConfig. ApplicationRouting mounts public landing and email auth plus ScreenRouting. ScreenComponent retains BaseLayoutComponent; the header provides learner navigation and the avatar menu (sidebar removed in UI-OVERHAUL-001). Feature pages use loadComponent, not a new state/UI framework. /setup is authenticated but allowed before level configuration; other learner routes require configured account state.

## Transport and auth
Page -> domain API service in data/services/learner -> ApiClient -> HttpClient -> existing DI ServiceInterceptor -> BE. API uses typed DTOs in common/models/learning-api.model.ts. Promise/firstValueFrom convention retained. ProblemDetail becomes ApiFailure; errors map into inline form/page messages. Payload strings are preserved rather than globally HTML-unescaped.

LearnerSession stores raw JWT/expiry/account only in memory. Login/register get token directly; AccountApi.profile supplies fresh profile where needed. Interceptor adds Bearer only to configured API base + /api/, excluding public auth; 401 private clears session/recent navigation and redirects with return URL. No cookie/password hash persistence, OTP or refresh in active flow. New session drops old user's recent navigation. AuthGuard uses memory expiry/account configuration. Browser reload needs login again, as approved.

AppConfig uses empty apis by default (same origin). Angular dev proxy maps /api to 127.0.0.1:8080. Production requires reverse proxy/fallback or an intentionally configured API origin. No BE CORS/security changes.

## UI and state
PageController centralizes async busy/loading/error handling; component fields hold view state. Shared QuestionComponent renders seven question types; PracticeComponent adapts learning/review endpoints and keeps feedback until Next. Feedback/state/field/paginator/match configuration components and pure pipes avoid duplicate rendering and computed template calls. Controls extend Bootstrap via _controls.scss; _learning.scss handles learner surfaces/typography/responsive layout. Header/sidebar source paths retained.

PendingOperation clones UUID+payload for ambiguous retries; definitive 4xx (except timeout/rate-limit) releases it for corrected input. Server owns grading, pinned versions, due dates and progression. Resume reads server snapshots; history/feedback never fabricated. Match polls sequentially and calculates countdown from serverTime + local elapsed time; own receipt disables submit. An older unconfirmed answer retries its original position even after room advances. Timers stop on destroy.

Telegram web screens expose settings/link/schedule/pause/unlink/history only. One-time deep link stays in component memory; poll stops on success/expiry/destroy. Schedule validates IANA zone, whole minutes, at least one weekday and count 1/3/4/5. No browser webhook/Bot API secrets. Recording uses MediaRecorder locally, stops tracks/revokes URL on cleanup, sends only completion/skip status.

## Limits and retained examples
Original CRM auth/services/models/dashboard remain as unmounted base examples, not runtime contracts. AppConfig's legacy getRoleUser compatibility method is unused by active screens. Old IndexedDB/role/Firebase placeholders do not establish initialized features.

No global history/reset-password/list-room API exists. Profile history combines Telegram and review navigation with session-only recent references. Content is not auto-seeded. Live local DB had no published lessons or due review items; Telegram available=false. Grading/timeline behavior was checked in isolated tests, not claimed as live media/bot validation. Four pre-existing manifest/worker asset entries still reference absent files; this task does not establish PWA support.
