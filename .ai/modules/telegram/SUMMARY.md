# Telegram settings and deliveries

2026-12-24 TELEGRAM-UX-002 (working tree): the page explains buttons and plain-text answers without Reply, lists the bot commands, links to the bot and shows statistics from GET /api/telegram/statistics. Statistics load apart from the form; a 404 from an older server hides them. Spec: screen/telegram/telegram.component.spec.ts. Backend behaviour: be_learning_english/.ai/modules/telegram/LOGIC.md.

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): screen/telegram/; screen/profile/history.component.ts
- Responsibility/integration: Settings respect available/linked; create memory-only one-time deep link, poll until link/expiry/destroy, confirm unlink, save/pause schedule. Schedule validates IANA zone, days, minute precision and questionCount 1/3/4/5; counts=2 excluded despite broad schema bounds. History/detail show status/reason/result/nextDueAt and guide reply syntax.
- Limits: FE never calls webhook/Bot API or asks for secrets. Module available=false on live local BE; history/read/disabled UI verified, live linking/sending/grading not executed. Schedule nextRunAt shown in device time with original schedule timezone identified.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
