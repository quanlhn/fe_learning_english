# Personal review inbox and sessions

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): screen/review/; screen/practice/
- Responsibility/integration: Review inbox/summary distinguish NO_HISTORY, NOT_DUE, DUE; filters apply only when creating a session, not misrepresented as list API filters. Current session resume, per-item source history and origin-lesson links. Shared PracticeComponent persists server hintUsed state, requests approved hint, submits one pending UUID+answer and shows nextDueAt. Final result separates independent/assisted/wrong.
- Limits: No client grading/due calculation or duplicate knowledge entries created by FE. Only 404 is treated as missing resume. Simulated tests verify resume/hints/retry/result progression; live new QA accounts have no due items.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
