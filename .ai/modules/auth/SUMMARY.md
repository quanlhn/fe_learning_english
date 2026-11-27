# Account, profile and onboarding

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): screen/auth/access/; screen/profile/; screen/welcome/; screen/today/
- Responsibility/integration: AccessComponent implements shared email login/registration with reactive validation/confirmation and inline server errors; AccountApi returns JWT directly without OTP. New accounts go to /setup, choose B1–C2 and optional area overrides, then Telegram or Today. Existing accounts return to safe internal destination. Profile edits preferences; Today reads profile/continue/due summary; history uses Telegram/review plus current-session refs.
- Limits: Legacy screen/auth/login/signup/forget-password are no longer routed. No backend reset-password/global-history API exists. Real BE/browser smoke: registration, B2 setup, Today, no-history, logout passed. Token is memory-only.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
