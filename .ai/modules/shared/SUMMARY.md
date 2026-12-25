# Shared learner UI / styling

2026-12-24 UI-REDESIGN-005: UI adds BackIcon, TopicMark and StepProgress (numbered cells with a sign), plus GroupIcon keyed by vocabulary group; `PageController.loadTask` lets only the newest run change `loading`, `error` and `missing`, and `dropLoad()` abandons it; PageHeader takes `backLink`, `backParams`, `backLabel` (specs need `provideRouter`). AudioPlayer has a speed panel (0.5 to 2, step 0.05), 5-second jumps and arrow keys; only `rememberRate` players store the speed. [Result](../../tasks/UI-REDESIGN-005/RESULT.md).

2026-12-01 SHADOWING-001 adds component-scoped AudioRecorder, segmented player, private recording list and pronunciation feedback. The old QuestionComponent still handles legacy local-only recordings; imported shadowing activities use the dedicated component in Practice. [Module](../shadowing/SUMMARY.md).

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): lib/components/learner/; lib/pipes/learner-label.pipe.ts; lib/styles/_controls.scss; lib/styles/_learning.scss
- Responsibility/integration: UI exports common Angular imports and reusable field/header/state/feedback/paginator. QuestionComponent renders seven question types; MatchConfigComponent shares room setup fields. Pure pipes handle labels/answers/validation/accepted evidence; event handlers perform actions. Shared styles extend existing Bootstrap controls, Roboto 14px/400, 24px/600 page titles and 18px/600 section titles, responsive surfaces.
- Limits: Recorder is local-only; audio feedback from BE only. Tracks/timers/blob URLs cleaned on destroy; revoked prior recorder callbacks cannot repopulate URLs. Existing table/filter/CVA examples remain available but do not define new domain behavior.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
