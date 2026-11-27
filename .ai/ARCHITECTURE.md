# Architecture

Verified 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.

## Bootstrap and boundaries
- `src/main.ts` calls `platformBrowserDynamic().bootstrapModule(ApplicationModule)` and reads `src/environments/environment.ts`. No environment file replacement is configured in `angular.json`; production environment behavior was not assumed.
- `src/app/application.module.ts` declares/bootstrap-registers `ApplicationComponent`, imports routing, browser animations, HTTP, translation and ng-bootstrap collapse. `APP_INITIALIZER` awaits `AppConfig.loadConfig()`.
- `src/app/core/config/app.config.ts` loads `assets/config.json` through HttpClient and stores API/CDN configuration. If auth cookie fragments exist, it fetches roles. Initialization catches/logs errors instead of rejecting startup.
- `ApplicationRouting` combines screen/auth route arrays; `AuthGuard` protects both. The shell renders `ScreenComponent` -> `BaseLayoutComponent` -> header/sidebar/router outlet. Dashboard uses `loadComponent`; auth pages are directly referenced components.
- `screen/` owns page orchestration; `data/management/` maps responses and session effects; `data/services/` builds requests; `core/` handles platform/auth/HTTP concerns; `common/` defines models/constants/utilities; `lib/` contains reusable UI plus a layout coupled to auth services.

## Request / state flow
1. Reactive child forms emit events; login/reset containers manage steps, loading and dialogs.
2. `AuthManagement` -> `AuthService` -> `HttpCore` -> Angular HttpClient.
3. `AuthService` gets domain from AppConfig and formats `WebEndPoints` via `getEndpoint`.
4. `HttpCore` converts HTTP Observables with `firstValueFrom`, supplies Authorization unless options override it, and delegates errors to `HandleHttp`.
5. Registered `ServiceInterceptor` recursively unescapes JSON string values; on HTTP 401 it clears cache and routes to auth login, then rethrows. `HandleHttp` also handles 401 and maps failures to `ErrorModel`.
6. AuthManagement maps keyed token/account responses into models, then updates CacheService and AuthTokenService. RoleConfig holds a Map/array in memory; component fields hold UI state.

## Side effects and incomplete wiring
- CacheService uses JSON localStorage values, sessionStorage and cookies. `clear()` clears browser storage/cookies and roles, restoring the language preference; return URL stays in service memory.
- AuthTokenService encrypts token fragments into cookies; `getTokenExpires()` checks fragment presence, not JWT expiration. Never document it as server validation.
- HTTP error logging currently injects the no-op `core/services/error-logger.service.ts`. A separate class of the same name under `core/services/write_error_logger/` uses IndexedDbCore but is not wired into HandleHttp. No `NgxIndexedDBModule` setup was found in app TS.
- `role.guard.ts`, `auth.interceptor.ts`, `error.interceptor.ts`, `timeout.interceptor.ts`, `fcm.service.ts`, `broadcast.service.ts`, and `state/enity-store.core.ts` are empty placeholders.
- Signup has a form/OTP screen but no registration API implementation; dashboard demonstrates UI controls. No learning-domain feature route was found.
- `angular.json` lists four absent manifest/worker asset files. This is a configuration discrepancy, not proof of PWA/Firebase integration; development build still succeeds.
- Dependency versions, source paths and quality checks are documented separately; authenticated behavior and backend compatibility remain untested.
