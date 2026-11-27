# Existing coding conventions

Verified 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`. Follow nearby source; formatting, selectors and filenames are mixed, so no universal naming/style rule is inferred.

| Area | Observed convention | Representative source |
|---|---|---|
| Components | Root is NgModule-declared; screens/controls import dependencies locally. External HTML/SCSS is common; shell also uses inline templates. | `src/app/application.module.ts`; `src/app/screen/auth/login/login.component.ts` |
| Forms | Reactive FormGroup/FormBuilder; child emits EventEmitter payload; parent coordinates async calls/loading. Invalid submit marks controls touched. | `src/app/screen/auth/login/comp/login-form/login-form.component.ts`; `src/app/screen/auth/login/login.component.ts` |
| Reusable inputs | ControlValueAccessor + NG_VALUE_ACCESSOR; InputError[] messages and isFormSubmitted control validation display; InputComponent uses OnPush. | `src/app/lib/ui/input/input.component.ts`; `src/app/lib/ui/select/select.component.ts` |
| Validation | Built-in Validators plus library validators; FormValidate names validation keys. | `src/app/lib/validators/phone.validator.ts`; `src/app/screen/auth/signup/signup-form/signup-form.component.ts` |
| Data access | Management/service/HTTP layers, Promise-returning async methods, firstValueFrom at HTTP boundary. Preserve existing method spelling. | `src/app/data/management/auth-management.ts`; `src/app/data/services/auth/auth.service.ts` |
| DI | Many core services use providedIn root; AuthService uses component providers. Constructor injection and inject() coexist. | `src/app/screen/auth/login/login.component.ts`; `src/app/lib/ui/input/input.component.ts` |
| RxJS cleanup | takeUntilDestroyed(DestroyRef) in custom inputs; Subject + takeUntil + next/complete in dropdown. Not every subscription is cleaned up; do not claim uniform cleanup. | `src/app/lib/ui/input/input.component.ts`; `src/app/lib/ui/dropdown/dropdown.component.ts` |
| Styling / UI | Bootstrap SCSS and global structure partials, custom components, ng-bootstrap dropdown/collapse, Material datepicker. styleUrl/styleUrls coexist. | `src/app/lib/styles/styles.scss`; `src/app/lib/ui/input-date/input-date.component.ts` |
| Translation | ngx-translate pipes/services; vi/en JSON; cache current language; translate errors via errors.<code>. | `src/app/application.module.ts`; `src/app/screen/auth/login/login.component.ts` |
| Endpoints / DTOs | WebEndPoints constants + getEndpoint substitutions; mutable models with convertFromJson/fromJson; many API boundaries remain any. | `src/app/common/utils/api-endpoint.util.ts`; `src/app/common/models/token.model.ts` |
| Errors | HandleHttp maps HTTP/application failures into ErrorModel; containers choose translated dialog/retry behavior. | `src/app/core/services/handle-http.service.ts`; `src/app/screen/auth/forget-password/forget-password.component.ts` |
| Tests | One discovered Jasmine/TestBed sidebar creation spec; Karma builder. Component schematic defaults skipTests to true. Existing spec currently fails compilation. | `src/app/lib/components/layout/sidebar/sidebar.component.spec.ts`; `angular.json` |

Compiler settings: strict TypeScript and Angular strictTemplates/strictInjectionParameters/strictInputAccessModifiers in `tsconfig.json`. Relative imports are used; no path aliases are configured there.
