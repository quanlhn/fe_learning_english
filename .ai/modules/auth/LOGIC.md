# Auth logic

Verified 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`; source behavior only.

## Login
`login/comp/login-form/login-form.component.ts` validates phone/password and emits username/password/rememberDevice. `login/login.component.ts` calls AuthManagement.login and holds temporary token/owner. OTP submission calls verifyOtpLogin with saved credentials; AuthManagement maps account/access token and persists session before AppConfig.getRoleUser. Success sets remember preference and uses cached return URL or dashboard.

Remembered login compares cached username/password hash and sets in_process before dashboard navigation; it bypasses the OTP API in this branch. Do not interpret this branch as a fresh backend authentication check. OTP resend calls login again and toggles the shared timer input; sendType is not forwarded as a request-body field.

## Password reset
`forget-password/forget-password.component.ts` uses contact/otp/password steps. Request-reset returns temporary token and owner; OTP verification replaces temporary token; changePassword maps session and clears remember preference, then loads roles and routes to dashboard. Specific application errors choose translated error/retry dialogs; 40143 advances to OTP despite request error.

## Shared OTP and signup limits
`src/app/lib/components/otp-form/otp-form.component.ts` validates six digits and emits submit/resend/back. Timer uses elapsed wall time and interval, with explicit timer unsubscribe on destroy/restart; toggling startTimer restarts it. The form valueChanges subscription has no explicit teardown.

Signup validates email/password confirmation and terms, then enters an OTP UI. Its send method is empty and submit just navigates; no registration/session success can be inferred. These limitations are outside the read-only-source onboarding scope.
