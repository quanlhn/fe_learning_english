# Active auth logic

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; supersedes previous CRM OTP notes.

AccessComponent -> AccountApi.register/login -> ApiClient -> public /api/auth endpoints. Successful response establishes memory session and resets form values. levelConfigured=false always selects setup; configured users return to whitelisted learner paths. Confirm password is client validation, never sent. Duplicate-email/credential/field ProblemDetail stays inline; public-auth 401 does not trigger a redirect loop.

PreferencesComponent reads options/profile, builds defaultLevel + non-empty areaLevels and replaces preferences. Session account updates from saved response. Setup then offers Telegram or later/Today; per-area selectors inherit defaults when override absent.

Private API Bearer expiry/revocation 401 clears memory/recent references and preserves destination for login. No refresh, cookie hash, OTP, local remembered-password bypass or password reset API is used. Header logout revokes token first, then clears local state. Legacy auth pages remain unmounted samples.

Live browser registration -> B2 -> Today -> logout verified through local proxy. API checks verify 401 without token and 401 after revocation. Reload intentionally requires login again, per approved memory-only token design.
