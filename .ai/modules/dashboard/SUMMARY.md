# Dashboard

- Verified: 2026-11-27; commit `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
- Source root: `src/app/screen/dashboard/`; entry DashboardComponent in `dashboard.component.ts`.
- Route: `/dashboard` via loadComponent in `src/app/screen/screen.routing.ts`, within authenticated shell.
- Responsibility: demonstrate shared inputs, password input, select/search-select, toggle, date input, tabs and Bootstrap buttons.
- State: local FormGroup, hard-coded three select options/nine tabs, checked/currentTabId/isFormSubmitted fields.
- Dependencies: shared lib/ui controls, common form/select models, translation/reactive forms; RoleConfig injection and RemoveVietnameseDiacritics provider.
- Behavior: ngOnInit builds required controls; submit sets isFormSubmitted and logs values. No dashboard API, CRUD/pagination data flow or learning-domain business logic was found.
- Caveat: birthday control is initialized to boolean true; preserve current source unless a task explicitly addresses form semantics. Dashboard should not be cited as a complete data-list pattern.
- Verification: development build generates dashboard lazy chunk; no dashboard browser test executed.
- History: [HISTORY.md](HISTORY.md).
