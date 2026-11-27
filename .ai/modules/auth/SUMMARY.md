# Auth screens

- Verified: 2026-11-27; commit `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
- Source root: `src/app/screen/auth/`; route entry `auth.routing.ts` exports AuthRouting.
- Screens: AuthComponent layout; LoginComponent at `/auth/login`; SignupComponent at `/auth/register`; ForgetPasswordComponent at `/auth/forgot-password`.
- Dependencies: AuthManagement/AuthService, AppConfig, CacheService/AuthTokenService, shared OTP/input/dialog/translation components. Login/signup/reset provide AuthManagement/AuthService locally.
- Form boundary: child reactive forms emit payloads; parents own temporary OTP token/owner, steps, loading and error dialogs. See [logic](LOGIC.md).
- Login: phone/password -> temporary token -> verify OTP -> cache session -> fetch roles -> return URL or dashboard. Remembered matching credentials take an alternate local path directly to dashboard.
- Reset: contact -> OTP -> password; final response establishes session and fetches roles before dashboard.
- Incomplete signup: sendOtpRegister is empty, OTP submit navigates directly to dashboard; no signup endpoint exists in AuthService. Login's toRegister navigation is commented out. Registration is not a working API flow.
- Caveats: SignupFormValue declares username/boolean confirmPassword while its reactive form emits email/password/confirmPassword; parent reads email from any. Existing mismatch is documented, not corrected.
- Verification: development build and app TS check pass; authenticated browser/backend flows not executed.
- References: [API](../../API_INDEX.md), [history](HISTORY.md).
