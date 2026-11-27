# Core runtime / auth

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): core/auth/learner-session.service.ts; core/guards/auth.guard.ts; core/interceptors/service.interceptor.ts; core/config/app.config.ts; core/state/
- Responsibility/integration: LearnerSession holds account/JWT/expiry in memory, clears per-user recent refs on login/logout/401. Internal destinations allow learner paths only. AppConfig loads same-origin API base; ServiceInterceptor adds Bearer only to configured /api paths and excludes login/register/media/assets. ApiClient converts ProblemDetail to ApiFailure. PendingOperation clones request ID+payload, keeps ambiguous errors, releases definitive client errors.
- Limits: No OTP, role-fetch CRM, refresh or credential cache in active routes. Browser reload requires login. Old token/HTTP/cache/encryption helpers remain unmounted samples; old placeholders are not evidence of active features. Recent refs are session navigation only.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
