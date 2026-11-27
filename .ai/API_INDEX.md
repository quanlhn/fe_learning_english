# API index

Verified frontend source on 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`; no live API requests or backend contract validation.
Base domain comes from AppConfig after loading `src/assets/config.json`; configuration values are intentionally not copied.

Service: `src/app/data/services/auth/auth.service.ts` (`AuthService`). Endpoint definitions: `src/app/common/constants/enum/api-endpoin.ts` (`WebEndPoints`). Placeholders below represent getEndpoint substitutions.

| HTTP | Service method | Endpoint pattern | Body fields | Consumer |
|---|---|---|---|---|
| POST | login | `crm-api/account/login/phone_number` | phone_number, password | AuthManagement.login -> LoginComponent |
| POST | verifyOtpLogin | `crm-api/user/${userId}/opt_verify` | phone_number, otp | AuthManagement.verifyOtpLogin -> LoginComponent |
| POST | requestResetPassword | `crm-api/account/reset_password/otp` | phone_number | AuthManagement.requestResetPassword -> ForgetPasswordComponent |
| POST | verifyOtpResetPassword | `crm-api/user/${userId}/otp-verify` | otp | AuthManagement.verifyOtpResetPassword -> ForgetPasswordComponent |
| POST | changePassword | `crm-api/user/${userId}/reset-password` | password | AuthManagement.changePassword -> ForgetPasswordComponent |
| POST | logOut | `crm-api/user/${userId}/logout` | empty object | AuthManagement.logOut -> HeaderComponent |
| GET | AppConfig.getRoleUser | `crm-api/roles` | none | startup, login OTP success, reset success |

- Preserve `opt_verify` spelling until backend compatibility is checked; it differs from the reset OTP spelling.
- OTP/reset calls pass the temporary token as Authorization explicitly. Other HttpCore calls default to AuthTokenService.getTokenAccess(); no Bearer prefix is added by these service methods.
- `getEndpoint` in `src/app/common/utils/api-endpoint.util.ts` replaces named placeholders, rejects unresolved placeholders with ErrorModel, and URL-encodes query parameters.
- AuthManagement in `src/app/data/management/auth-management.ts` expects keyed maps (`keys`, `tokens`, `account_token`, `accounts`), selecting the first returned key. OTP completion/reset maps account + access token and saves session state.
- DTO/model paths: `src/app/common/models/token.model.ts` (TokenModel), `account.model.ts` (AccountModel), `role.model.ts` (RoleModel), `error.model.ts` (ErrorModel). Most raw response types are any, not typed API DTOs.
- No signup endpoint or learning-domain API service was found. Signup's OTP send method is empty.
- HTTP wrapper and interceptor details: [architecture](ARCHITECTURE.md), [core](modules/core/SUMMARY.md).
