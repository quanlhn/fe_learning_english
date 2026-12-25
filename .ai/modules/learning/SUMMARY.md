# Learning catalog and attempts

2026-12-24 UI-REDESIGN-005: Vocabulary goes group, topic, lessons (`group` in the URL); LessonFilterComponent holds kind, topic and level for all skills. Lesson page and practice are one card each; a passage over PASSAGE_LENGTH scrolls beside the question. `RecentActivityService.listParams` decides where back leads. `PracticeComponent.canLeave` asks only for an unsaved recording. [Result](../../tasks/UI-REDESIGN-005/RESULT.md).

2026-12-24 VOCABULARY-DICTIONARY-004: the Vocabulary tab is VocabularyBrowserComponent (kind, topic, category, optional level, text; all in the URL). Question type MATCHING in question.component; flashcards on vocabulary lesson pages. [Result](../../tasks/VOCABULARY-DICTIONARY-004/RESULT.md).

2026-12-23 LEARNING-MODULE-002: Learn page by topic, lesson theory, listening speed controls and notes, recommendations with a reason. [Result](../../tasks/LEARNING-MODULE-002/RESULT.md).

2026-12-01 SHADOWING-001: practice selects the dedicated segmented shadowing activity for imported SELF_RECORDING versions, retaining the original submit/retry/unscored result contract. Added recording-history entry points. [Module](../shadowing/SUMMARY.md), [result](../../tasks/SHADOWING-001/RESULT.md).

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): screen/learn/; screen/practice/; lib/components/learner/question.component.ts
- Responsibility/integration: Catalog covers five areas, effective per-area level, topic/status/paging and genuine empty state. Lesson shows objective/example and start/continue/new attempt. Practice uses server snapshot and pinned question IDs; seven answer forms produce Swagger LearningAnswer. Feedback stays until Next; listening transcript is revealed only from successful submission. Result loads server summary and answered prompts, separates self-recording from graded counts.
- Limits: Start/submit pending requests preserve ID and payload; definitive errors permit correction. Reading requires answer+evidence, grammar error requires segment+text, tiles require all distinct assigned IDs. Local catalog currently empty, so media/grade/results live verification is unavailable; contract/renderer/orchestration tests pass.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
