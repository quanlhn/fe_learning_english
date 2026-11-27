# Application and shell

- Verified: 2026-11-27; commit `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
- Source roots: `src/main.ts`, `src/app/application.*`, `src/app/screen/screen.*`, `src/app/lib/components/layout/`.
- Responsibility: bootstrap/config/translation initialization, top-level routing, authenticated header/sidebar/content shell.
- Entry points: ApplicationModule, ApplicationRouting, ScreenComponent, BaseLayoutComponent; Menu in `src/app/screen/screen.menu.ts`.
- Integration: AppConfig initializer, AuthGuard on both root branches, TranslateModule HTTP loader, ServiceInterceptor; header provides AuthManagement/AuthService for logout.
- Routing: `/` -> dashboard; `/auth` -> login; no hash routing/wildcard. Base layout template provides the child router-outlet. Dashboard is loadComponent; auth uses direct component references.
- State: menu and component fields; header reads cached username/language and reacts to translation/router events.
- Caveats: menu includes routes absent from ScreenRouting; router event subscriptions are not uniformly disposed. Sidebar spec fails TS7015 at line 82 (window['feather']). Do not treat menu labels as implemented features.
- References: [architecture](../../ARCHITECTURE.md), [quality](../../QUALITY_GATES.md), [history](HISTORY.md).
