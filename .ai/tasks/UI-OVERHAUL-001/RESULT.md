# UI overhaul result

2026-12-23. Working tree only; no commit, push, deploy or dependency change.

- Shell: sidebar removed, menu in the header, account pages and logout in the avatar dropdown, bottom bar on mobile, page titles, focus mode on practice and match screens.
- Avatar: eight bundled SVGs, stored per account through `PUT /api/accounts/me/avatar`; no upload.
- Practice: right/wrong colours with text and icon, letters follow display order, feedback inside the question card, keys 1-4 and Enter, focus moves to the next action, submit errors next to the retry button.
- State and errors: catalogue filters in the URL, expired-session notice, Vietnamese messages for every API code, exit link on missing content, unsaved-level warning, leave room.
- Content: internal lesson codes hidden by pure pipes; levels without lessons are marked.
- `src/assets/config.json` uses the same origin (`apis: ""`) so local work no longer calls production.

Requires the backend from the matching UI-OVERHAUL-001 change (V15, overview, attempts, avatar, leave, prompts in review APIs). Deploy the backend first.

Verification: app and spec type checks exit 0; 123/123 Karma tests; production build exit 0 (warnings: initial bundle 856 kB over the 500 kB budget, crypto-js not ESM, four skipped selectors). Browser on the local API: axe 0 violations on 14 pages at 1280px and 4 at 375px, no horizontal overflow on 8 pages at 320/768/1920, practice by keyboard, offline retry, missing pages, expired session, registration, logout, two-player match, review session.

Not checked: admin screens (no admin account), shadowing (no lesson), linked Telegram, real screen reader, real phone, Safari, Firefox.
