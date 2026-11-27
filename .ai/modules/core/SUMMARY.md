# Core infrastructure

- Verified: 2026-11-27; commit `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
- Source root: `src/app/core/`.
- Responsibility: runtime configuration, role/session/cache, HTTP transport/error normalization, browser storage wrappers.
- Entry points: `config/app.config.ts` (AppConfig), `config/role.config.ts` (RoleConfig), `guards/auth.guard.ts` (AuthGuard), `auth/auth-token.service.ts` (AuthTokenService), `services/http-core.service.ts` (HttpCore).
- HTTP: Promise wrapper using firstValueFrom; methods include GET/POST/PUT/PATCH, GET_FIle, POST_IGNORE_EXPIRATION and misspelled DETELE. Preserve names until callers/contracts are checked. ServiceInterceptor is the only registered interceptor; JSON string unescaping and 401 redirect are active there.
- Session invariant: AuthGuard checks token cookie-fragment presence plus CacheService.getInProcess(); auth URLs can remain accessible when session is not in process. Presence does not establish token validity/expiration.
- Side effects: CacheService clears browser storage/cookies and role map, retaining language; AuthTokenService encrypts/decrypts token fragments via EncryptionService. Return URL is in-memory. Do not copy credential/token values into documentation.
- Logging: HandleHttp injects no-op `services/error-logger.service.ts`; the separate IndexedDB logger under `services/write_error_logger/` is not that injected class. IndexedDbCore exists without observed NgxIndexedDBModule setup.
- Placeholders: role.guard, auth/error/timeout interceptors, broadcast/fcm services, state/enity-store.core are empty; no implemented entity store or role route guard should be inferred.
- Known debt: GETFIXTOKEN contains an embedded credential literal; no value is reproduced and no invocation was performed. Auth/session runtime behavior was not validated during onboarding.
- References: [architecture](../../ARCHITECTURE.md), [API](../../API_INDEX.md), [history](HISTORY.md).
