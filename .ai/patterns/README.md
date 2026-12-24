# Verified pattern catalogue

2026-11-27, TASK-20261127-FIVE-FLOWS, working tree.

| Pattern | Source | Purpose |
|---|---|---|
| Typed API and ProblemDetail | src/app/data/services/learner/api-client.service.ts; learning-api.service.ts | Promise wrapper, query encoding, domain paths, inline errors |
| Scoped memory auth | src/app/core/auth/learner-session.service.ts; core/interceptors/service.interceptor.ts | Expiry, internal return URL, trusted API Bearer only |
| Question renderer | src/app/lib/components/learner/question.component.ts | Seven interactions, local mic/audio, shared across learning/review/match |
| Feedback/state/field/pagination | src/app/lib/components/learner/shared-ui.ts | Reused UI states and results rather than per-page duplication |
| Form validation | src/app/screen/auth/access/access.component.ts | Reactive email/password/confirmation, field errors, async submit |
| Stable retries | src/app/core/state/pending-operation.ts; screen/practice/practice.component.ts | Freeze ID+answer through a lost response; server result is authoritative |
| Match polling | src/app/screen/play/room.component.ts | Server-time countdown, reconnect receipts, original-position retry, timer cleanup |
| Pure template pipes | src/app/lib/pipes/learner-label.pipe.ts | Domain labels, answer text, validation, accepted evidence/choice highlighting |
| Shared styles | src/app/lib/styles/_controls.scss; _learning.scss | Extend Bootstrap, Roboto 16px body, tokens, surfaces and responsive shell |

Legacy dashboard/CRM examples are not the active API/auth reference.
