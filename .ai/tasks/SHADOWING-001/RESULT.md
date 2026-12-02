# SHADOWING-001 — 2026-12-01

Generated: 2026-12-01
Base: `HEAD` | HEAD: `15b329f`

## Changed / untracked paths (not proof of task ownership)
- `.ai/PROJECT_INDEX.md`
- `.ai/modules/learning/SUMMARY.md`
- `.ai/modules/shadowing/SUMMARY.md`
- `.ai/modules/shared/SUMMARY.md`
- `.ai/tasks/SHADOWING-001/PLAN.md`
- `src/app/common/models/shadowing.model.ts`
- `src/app/data/services/learner/api-client.service.ts`
- `src/app/data/services/learner/shadowing-api.service.ts`
- `src/app/lib/components/learner/audio-recorder.service.ts`
- `src/app/lib/components/learner/pronunciation-feedback.component.ts`
- `src/app/lib/components/learner/recording-list.component.ts`
- `src/app/lib/components/learner/shadowing-activity.component.html`
- `src/app/lib/components/learner/shadowing-activity.component.ts`
- `src/app/lib/components/learner/shadowing.spec.ts`
- `src/app/screen/learn/catalog.component.html`
- `src/app/screen/practice/practice.component.html`
- `src/app/screen/practice/practice.component.ts`
- `src/app/screen/practice/result.component.html`
- `src/app/screen/profile/preferences.component.html`
- `src/app/screen/profile/recordings.component.ts`
- `src/app/screen/screen.routing.ts`

## Functional summary
Implemented segmented/whole-sample shadowing in the existing practice flow, with speed/text/repeat controls, listen-repeat/simultaneous recording, cancellable countdown and microphone meter. Browser recordings are normalized to mono 16 kHz PCM WAV, listened to before explicit upload and persisted by BE PostgreSQL. Ambiguous retries keep the same Blob/context/request ID. Legacy local-only SELF_RECORDING and other question forms retain their original renderer; completion remains unscored.

Private history at /profile/recordings supports playback, deletion with confirmation, optional assessment and polling. Audio uses authenticated HttpClient Blob fetches, never JWT query parameters. Permission/download/encoding callbacks respect component cancellation/destruction and object URLs/tracks are cleaned up. Capability from BE hides assessment requests when the feature is disabled; scores/errors are separate from quiz grading. Links are available in profile, pronunciation catalog/activity and lesson results.

## Tests and checks
Commands used installed dependencies, with elevated execution required for existing stylesheet/build directory access:

```powershell
$env:CHROME_BIN = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node node_modules/@angular/cli/bin/ng.js test --watch=false --browsers=ChromeHeadless
node node_modules/@angular/cli/bin/ng.js build --configuration production
```

Full ChromeHeadless suite: 80 SUCCESS, exit 0. Includes 12 shadowing tests for actual WAV encoding/clipping, multipart transport, rejecting external audio URLs, replay integrity, unsaved-take protection, parent input changes, late callback cleanup, pending microphone cancellation, countdown cancellation, whole-sample playback and polling cleanup. Development and final production builds succeeded, exit 0. Production retains an initial bundle budget warning (~746 kB vs 500 kB) and four existing stylesheet selector warnings. Logs: tmp/shadowing/all-tests.log and production-build.log (ignored).

The first sandbox build failed resolving existing paths because of filesystem permissions; the elevated build passed. git diff --check passed.

## Risks / unresolved items
No live microphone, mobile browser/device or live Azure quality/latency test was performed. Backend gateway is tested with mocks. Reviewed model audio must be imported through the operator tool; no production content or schema was changed by this task. No dependency installation, deployment, commit or push performed.

## Module memory updated
Updated PROJECT_INDEX and learning/shared summaries; added shadowing module summary and task plan/result. Backend operator/configuration/storage guide: ../be_learning_english/docs/SHADOWING.md.

## Next action
Apply backend V11 through the normal deployment process, import a reviewed audio/manifest and run an HTTPS microphone pilot. Azure evaluation is optional and requires server-side region/key configuration; recording persistence already uses PostgreSQL without cloud credentials.
