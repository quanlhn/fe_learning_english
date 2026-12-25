# Application / learner shell

2026-12-24 UI-REDESIGN-005: patterned page background for every layout. Practice and review sessions keep the menu; route data `focus` remains only on `/setup` and `play/rooms/:id`. [Result](../../tasks/UI-REDESIGN-005/RESULT.md).

2026-12-24 VOCABULARY-DICTIONARY-004: fifth header item Tra cứu, `/dictionary` (200 ms debounce, newest search wins, `q`, `kind`, `entry` in the URL). The mobile bar has five columns. [Result](../../tasks/VOCABULARY-DICTIONARY-004/RESULT.md).

2026-12-23 UI-OVERHAUL-001: sidebar removed. Header holds four items (Hôm nay, Học, Ôn tập, Chơi); the avatar opens profile, history, recordings, Telegram and logout. Up to 760px the four items sit in a bottom bar. Route data `focus` hides navigation on practice and match screens; PageTitleStrategy sets titles. The sidebar notes below are historical. [RESULT](../../tasks/UI-OVERHAUL-001/RESULT.md).

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): application.routes.ts; screen/screen.*; lib/components/layout/
- Responsibility/integration: Public landing/email auth plus protected learner routes. ScreenComponent retains BaseLayoutComponent; header/sidebar now use learner menu, profile and AccountApi.logout. Responsive layout uses 234px desktop sidebar and horizontal nav below 900px. AuthGuard applies to every private leaf, level setup included. /dashboard redirects to /today; wildcard renders 404.
- Limits: No router-event subscriptions or global feather lookup remain in sidebar. Original sidebar TS7015 is resolved. Desktop/mobile Chrome smoke passed; no new layout dependency.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
