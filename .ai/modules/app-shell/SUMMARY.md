# Application / learner shell

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): application.routes.ts; screen/screen.*; lib/components/layout/
- Responsibility/integration: Public landing/email auth plus protected learner routes. ScreenComponent retains BaseLayoutComponent; header/sidebar now use learner menu, profile and AccountApi.logout. Responsive layout uses 234px desktop sidebar and horizontal nav below 900px. AuthGuard applies to every private leaf, level setup included. /dashboard redirects to /today; wildcard renders 404.
- Limits: No router-event subscriptions or global feather lookup remain in sidebar. Original sidebar TS7015 is resolved. Desktop/mobile Chrome smoke passed; no new layout dependency.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
