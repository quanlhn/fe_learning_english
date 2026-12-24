# Admin authoring — 2026-12-01

2026-12-23 LEARNING-MODULE-002: bulk approve/publish in the question and lesson lists; `/admin/sources` lists used material. [Result](../../tasks/LEARNING-MODULE-002/RESULT.md).

2026-12-03 AUTH-API-LAYERS-001: Admin screens now call AdminManagement; private published audio calls LearningManagement → LearningApi. All use ApiClient → HttpCore; existing authorization and media-path validation remain. [Result](../../tasks/AUTH-API-LAYERS-001/RESULT.md).

ADMIN-AUTHORING-001 implements /admin/questions, /admin/questions/new, /admin/questions/:id, /admin/lessons and /admin/accounts. AdminGuard requires authenticated account.roles containing ADMIN independently of learner level setup; admin navigation is conditional. Login redirects admins to question management by default. BE remains the authorization boundary; no bootstrap secret or bootstrap form in FE.

Sources: `screen/admin/*`, `common/models/admin-authoring.model.ts`, `data/services/learner/admin-api.service.ts`, `core/guards/admin.guard.ts`. Server-driven template metadata with guided local builders for 15 templates, vocabulary search/autofill/distractor suggestions, optional draft completion, explicit full validation at preview/submit, optimistic review, revisions/copies and approved-question lesson assembly. PublishedAudioComponent fetches protected content audio as Blobs; existing renderer remains compatible with external and shadowing audio.

No JSON editor, dependency or external generation service. Save/preview errors retain form state; stale searches/previews do not overwrite new state, blob URLs are revoked and dirty forms warn before leaving. Draft creation does not implement exactly-once replay after a lost create response; such duplicates remain private and need explicit review/publication. Source audio is admin-uploaded; mobile/audio/browser end-to-end and live PostgreSQL smoke remain deployment checks.

Validation: full ChromeHeadless suite 105 tests passed (25 new), production build passed with ~751 kB initial bundle budget and existing CSS selector warnings. [Task](../../tasks/ADMIN-AUTHORING-001/RESULT.md), BE guide `../be_learning_english/docs/ADMIN-AUTHORING.md`.
