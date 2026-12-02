# ADMIN-AUTHORING-001 — 2026-12-01

Generated: 2026-12-01
Base: `HEAD` | HEAD: `15b329f`

## Changed / untracked paths (not proof of task ownership)
- `.ai/PROJECT_INDEX.md`
- `.ai/modules/admin-authoring/SUMMARY.md`
- `.ai/modules/auth/SUMMARY.md`
- `.ai/modules/data-access/SUMMARY.md`
- `.ai/modules/learning/SUMMARY.md`
- `.ai/modules/shadowing/SUMMARY.md`
- `.ai/modules/shared/SUMMARY.md`
- `.ai/tasks/ADMIN-AUTHORING-001/PLAN.md`
- `.ai/tasks/SHADOWING-001/PLAN.md`
- `.ai/tasks/SHADOWING-001/RESULT.md`
- `src/app/common/models/admin-authoring.model.ts`
- `src/app/common/models/learning-api.model.ts`
- `src/app/common/models/shadowing.model.ts`
- `src/app/core/auth/learner-session.service.ts`
- `src/app/core/guards/admin.guard.ts`
- `src/app/data/services/learner/admin-api.service.ts`
- `src/app/data/services/learner/api-client.service.ts`
- `src/app/data/services/learner/shadowing-api.service.ts`
- `src/app/lib/components/layout/header/header.component.html`
- `src/app/lib/components/layout/sidebar/sidebar.component.html`
- `src/app/lib/components/layout/sidebar/sidebar.component.ts`
- `src/app/lib/components/learner/audio-recorder.service.ts`
- `src/app/lib/components/learner/pronunciation-feedback.component.ts`
- `src/app/lib/components/learner/published-audio.component.ts`
- `src/app/lib/components/learner/question.component.html`
- `src/app/lib/components/learner/question.component.ts`
- `src/app/lib/components/learner/recording-list.component.ts`
- `src/app/lib/components/learner/shadowing-activity.component.html`
- `src/app/lib/components/learner/shadowing-activity.component.ts`
- `src/app/lib/components/learner/shadowing.spec.ts`
- `src/app/screen/admin/accounts.component.ts`
- `src/app/screen/admin/admin-authoring.spec.ts`
- `src/app/screen/admin/lessons.component.ts`
- `src/app/screen/admin/question-builder.ts`
- `src/app/screen/admin/question-editor.component.html`
- `src/app/screen/admin/question-editor.component.ts`
- `src/app/screen/admin/questions.component.ts`
- `src/app/screen/auth/access/access.component.ts`
- `src/app/screen/learn/catalog.component.html`
- `src/app/screen/practice/practice.component.html`
- `src/app/screen/practice/practice.component.ts`
- `src/app/screen/practice/result.component.html`
- `src/app/screen/profile/preferences.component.html`
- `src/app/screen/profile/recordings.component.ts`
- `src/app/screen/screen.routing.ts`

## Functional summary
Implemented role-aware admin login, AdminGuard independent of learner level setup, conditional navigation and /admin/questions, /admin/questions/new, /admin/questions/:id, /admin/lessons and /admin/accounts. BE enforces all authorization; no bootstrap secret is exposed in FE.

Fifteen server-described templates drive guided forms for five skills and seven question types. Local vocabulary search/autofill/distractor suggestions, option/evidence/error selection, sentence-order construction, model audio upload/preview, listening transcript and shadowing segments require no JSON entry. Private incomplete drafts are saveable; preview/submit validate complete content. Preview can grade trial answers, review uses optimistic version and supports rejection notes/revisions/copies. Lesson assembly selects ordered approved questions by skill/level and publishes separately. Source audio uses authenticated Blobs in the learner renderer. Dirty forms and stale asynchronous search/preview/download work are handled.

The generated path inventory includes prior SHADOWING-001 changes present at task start; those are not claimed as new admin work. New admin source is screen/admin, models/admin-authoring, admin-api, AdminGuard and PublishedAudioComponent; existing account/session/routes/menu/renderer/API error handling were extended in place.

## Tests and checks
```powershell
$env:CHROME_BIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node node_modules/@angular/cli/bin/ng.js test --watch=false --browsers=ChromeHeadless
node node_modules/@angular/cli/bin/ng.js build --configuration production
```

Full ChromeHeadless suite: **105 SUCCESS**, exit 0 (25 new admin tests). Development and production builds passed, exit 0. Tests cover role guard/login requirements, all 15 template builders/round trips, partial drafts versus submission, bilingual autofill/distractor uniqueness, grammar knowledge identity, alternative-order validation, protected account/review contracts, authenticated private media cleanup and stale search/preview races. Final production retains an initial bundle budget warning (~751 kB vs 500 kB) and four existing CSS selector warnings. Logs: tmp/admin/tests.log, production-build.log (ignored). git diff --check passed.

Initial test compilation found a nullable Jasmine assertion; corrected, then all 105 tests passed. No dependency installation, commit, push or deployment.

## Risks / unresolved items
No live PostgreSQL/admin bootstrap or browser/audio end-to-end smoke test was performed. Bootstrap is an operator API with a server secret, not a public FE form. Existing CLI content is not automatically imported into this draft list. Suggestions are deterministic local catalog suggestions and require human review. A lost draft-create response may leave a duplicate private draft; approval/publication are explicit and version-checked.

## Module memory updated
Updated PROJECT_INDEX and auth/data-access notes; added admin-authoring module summary and task plan/result. Existing shadowing notes/implementation preserved. BE operations guide: ../be_learning_english/docs/ADMIN-AUTHORING.md.

## Next action
Deploy backend V12/V13, bootstrap the first admin using a private one-time server key, remove that key and sign in. Smoke test create→preview→submit→review→assemble→publish→learner playback. Add subsequent admins through the admin-only account screen/API.
