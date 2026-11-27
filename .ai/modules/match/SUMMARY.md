# Quick matches

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): screen/play/; lib/components/learner/match-config.component.ts
- Responsibility/integration: PlayComponent creates/joins 16-character hexadecimal invite-code rooms; room config validates question count 1–20, seconds 5–120, players 2–8. RoomComponent polls REST, renders ready/config/host start and shared question UI. Countdown uses serverTime plus elapsed client time. Receipt locks own answer; pending older slot retries against original position after advancement. Finished result reads common leaderboard and /me/mistakes separately.
- Limits: No WebSocket/list-room/delete-room API invented. Poll/clock cleared on destroy. Real local create/replay/join/config/ready passed; start returned expected INSUFFICIENT_CONTENT due empty curriculum. Unit tests cover deadline/reconnect/receipt semantics.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
