# Active auth logic

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; supersedes previous CRM OTP notes.

AccessComponent -> AuthManagement.register/login -> AuthService -> ApiClient -> HttpCore -> public /api/auth endpoints. Successful response establishes and persists the session before navigation and resets form values. Non-admin levelConfigured=false selects setup; configured users return to whitelisted learner paths. Confirm password is client validation, never sent. Duplicate-email/credential/field ProblemDetail stays inline; public-auth 401 does not trigger a redirect loop.

PreferencesComponent reads options/profile, builds defaultLevel + non-empty areaLevels and replaces preferences. Session account updates from saved response and is persisted without extending expiry. Setup then offers Telegram or later/Today; per-area selectors inherit defaults when override absent.

Private API Bearer expiry/revocation 401 clears memory/storage/recent references and preserves destination for login. No refresh, cookie hash, OTP, local remembered-password bypass or password reset API is used. Header logout attempts server revocation and clears local state in finally, then navigates to login. Legacy LoginComponent delegates to AccessComponent; sample signup/reset pages remain unmounted.

Live browser registration -> B2 -> Today -> logout verified through local proxy. API checks verify 401 without token and 401 after revocation. 2026-12-03: Reload synchronously restores a validated, unexpired session. Invalid storage is removed; storage failures retain in-memory login. Session/auth regression coverage is documented in AUTH-API-LAYERS-001.
