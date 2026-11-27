# Shared UI and utilities

- Verified: 2026-11-27; commit `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
- Source roots: `src/app/lib/`, `src/app/common/`; assets include vi/en translations and CSS.
- Responsibility: reusable form controls, dropdown/tabs, OTP, tables/filter/pagination, dialogs/toast, directives/pipes/validators, shared models/constants/helpers.
- Representative entry points: `lib/ui/input/input.component.ts` (ControlValueAccessor/OnPush), `lib/ui/select/select.component.ts`, `lib/ui/input-date/input-date.component.ts` (Material), `lib/ui/dropdown/dropdown.component.ts` (ng-bootstrap), `lib/components/otp-form/otp-form.component.ts`, `lib/components/notify/dialog/dialog-notification.ts`.
- Models/utilities: `common/models/form-error.model.ts` (InputError), select-option.ts, token/account/error/role models; `common/utils/api-endpoint.util.ts`; WebRoutes/WebEndPoints constants.
- Reuse rules: pass formControlName/errors/isFormSubmitted to custom CVAs; emit child events to page containers; retain TranslateModule and nearby validation/cleanup conventions. Not all controls share identical behavior.
- Styling: `lib/styles/styles.scss` imports Bootstrap SCSS, variable overrides and structure partials; global assets/theme are listed in angular.json.
- Boundaries: layout under lib/components calls auth data services and is covered by app-shell memory; do not assume the entire lib tree is domain-independent. common/components is only a placeholder.
- Verification limits: representative controls/OTP inspected; all table/filter variants were not semantically audited. No shared-component browser suite was run. Indexed/reusable paths are navigation evidence, not proof of runtime readiness.
- References: [patterns](../../patterns/README.md), [conventions](../../CONVENTIONS.md), [history](HISTORY.md).
