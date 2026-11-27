# Verified pattern catalogue

Source-verified 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`. These are navigation examples; runtime caveats remain in module notes.

| Pattern | Live source | Reusable behavior |
|---|---|---|
| Form/container split | `src/app/screen/auth/login/comp/login-form/login-form.component.ts`; `src/app/screen/auth/login/login.component.ts` | Child owns reactive validation and emits payload; parent owns API/OTP/loading/dialog transitions. |
| Custom form control | `src/app/lib/ui/input/input.component.ts` | ControlValueAccessor with NG_VALUE_ACCESSOR, OnPush, NgControl status, InputError messages and DestroyRef cleanup. |
| API layering | `src/app/data/services/auth/auth.service.ts`; `src/app/data/management/auth-management.ts` | Service builds endpoint/request; management maps keyed results and session effects. |
| Endpoint substitution | `src/app/common/utils/api-endpoint.util.ts` | Resolve named placeholders; reject missing params; encode query parameters. |
| Observable cleanup | `src/app/lib/ui/dropdown/dropdown.component.ts` | External Subject trigger uses takeUntil and destroy next/complete. |
| Step-based reset | `src/app/screen/auth/forget-password/forget-password.component.ts` | Contact -> OTP -> new password with independent submit flags and temporary token/owner state. |
| Child routing | `src/app/screen/screen.routing.ts`; `src/app/lib/components/layout/base-layout/base-layout.component.html` | Shell outlet owns dashboard child route; loadComponent used for dashboard. |

No verified learning-domain list-page pattern exists yet. Dashboard is a control demonstration, not a CRUD/API page.
