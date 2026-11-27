# Project index

Status: ONBOARDED from live source on 2026-11-27 (Asia/Bangkok).
Last verified commit: `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
Scope: frontend only; backend contracts and authenticated browser flows were not verified.

## Root details
- Package name `scs-crm`; Angular workspace application `base-project`; source root `src`.
- Angular core 19.2.20, CLI 19.2.22, TypeScript 5.7.3, RxJS 7.8.2 (lockfile and local package metadata agree).
- Hybrid architecture: `src/main.ts` bootstraps `ApplicationModule`; root component is explicitly non-standalone; feature/layout components use standalone imports (some omit the standalone flag).
- UI: Bootstrap SCSS + ng-bootstrap, custom controls, Angular Material datepicker/theme; Nebular is declared but is not the root application architecture.
- Routing: `ApplicationRouting` uses path URLs (`useHash: false`); `ScreenRouting` and `AuthRouting` are route arrays, not feature NgModules.
- State: component fields, root services, cookies/localStorage and an in-memory role map. No NgRx or signal-based state found in app TS; `core/state/enity-store.core.ts` is empty.

## Module directory
These are navigation boundaries, not claims that every area has an Angular NgModule.

| Module | Source location | Memory | Cross-module dependencies |
|---|---|---|---|
| Application / shell | `src/app/application.*`, `src/app/screen/screen.*`, `src/app/lib/components/layout/` | [Summary](modules/app-shell/SUMMARY.md) | core, auth/data, shared |
| Core infrastructure | `src/app/core/` | [Summary](modules/core/SUMMARY.md) | common; shared models |
| Auth screens | `src/app/screen/auth/` | [Summary](modules/auth/SUMMARY.md) | data-access, core, shared |
| Data access | `src/app/data/` | [Summary](modules/data-access/SUMMARY.md) | core, common models |
| Dashboard | `src/app/screen/dashboard/` | [Summary](modules/dashboard/SUMMARY.md) | shared, core RoleConfig |
| Shared UI / utilities | `src/app/lib/`, `src/app/common/` | [Summary](modules/shared/SUMMARY.md) | Angular forms, translation, ng-bootstrap/Material; layout also calls data access |

## Routes and search guidance
- `/` redirects to `/dashboard`; dashboard route uses `loadComponent`.
- `/auth` redirects to `/auth/login`; sibling routes are `/auth/register` and `/auth/forgot-password`.
- Both top-level branches use `AuthGuard`. No wildcard or other feature route was found.
- Menu entries such as devices/orders/products do not establish implemented routes.
- Locate by route, filename, exported symbol or endpoint, then inspect relevant module notes and live source.
- [Architecture](ARCHITECTURE.md), [conventions](CONVENTIONS.md), [API](API_INDEX.md), [quality results](QUALITY_GATES.md), [patterns](patterns/README.md).
- Mechanical inventory: `.ai/generated/inventory.json` (221 supported-extension paths; excludes images, fonts and other extensions).
- Baseline limitations: signup API is stubbed; sidebar spec fails TS7015; several core files are empty. See module notes and [onboarding result](tasks/TASK-20261127-ONBOARDING/RESULT.md).
