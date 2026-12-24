# UI-OVERHAUL-001 (FE part)

User request (2026-12-23): fix every issue from the two UI reviews, move the sidebar menu into the header,
remove the sidebar, put profile/history/Telegram/logout in a dropdown opened from the user avatar,
add built-in avatars (no upload) shown instead of the account name.

1. Shell: header nav (4 items), avatar disclosure menu, mobile bottom bar, focus layout for practice/room, page titles.
2. Practice: red/green + icon answers, A–D by display order, feedback and Next inside the card, keyboard 1–9/Enter, focus management.
3. State: catalog filters in the URL, expired-session notice, translated errors, way out on 404, unsaved-level guard, leave room.
4. Pages: Today with one main action, Learn/Review/History as lists, plain wording, no slogans or uppercase labels.
5. Styles: tokens, 16px body, contrast >= 4.5:1, 44px targets, skill colours, own audio/progress controls.

BE additions used: avatar, learning overview, attempt history, leave room (be_learning_english/.ai/tasks/UI-OVERHAUL-001).
Out of scope: password reset (no BE contract), new question types and B1 lessons (need reviewed content).
Checks: tsc app/spec, Karma, production build, browser pass at 320–1440px with axe and keyboard.
