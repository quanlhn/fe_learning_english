# Shadowing — 2026-12-01

2026-12-25 SPEECH-FALLBACK-007: `SpeechEngineService` keeps the choice Azure or this device; `AzureCheckService` saves, requests and waits for a score; `VoicePracticeComponent.score()` changes over to the browser when Azure cannot answer. [Result](../../tasks/SPEECH-FALLBACK-007/RESULT.md).

2026-12-25 SPEAKING-006: area `/speaking` (library, own sets, editor, sentence practice) in `screen/speaking`. `VoicePracticeComponent` does listening, recording, comparing and dictation for this area and for the lesson activity. Recordings stay in the page per sentence until saved. `core/speech`: sentence player, browser voices, word check by the browser (words only, never a score), loudness curves, tips. `SpeechConsentComponent` asks before Azure, browser recognition or a network voice. `SpeakButtonComponent` reads words and examples aloud, hidden without an English voice. [Result](../../tasks/SPEAKING-006/RESULT.md).

2026-12-03 AUTH-API-LAYERS-001: Shadowing screens and shared activities now call ShadowingManagement → ShadowingApi → ApiClient → HttpCore, including FormData uploads and private Blob downloads. [Result](../../tasks/AUTH-API-LAYERS-001/RESULT.md).

SHADOWING-001 adds a standalone activity for SELF_RECORDING questions whose sample points at `/api/shadowing/exercises/`. Other question types/local-only legacy recording stay in the established renderer. Source: `lib/components/learner/shadowing-activity.component.*`, `audio-recorder.service.ts`, `recording-list.component.ts`, `pronunciation-feedback.component.ts`; typed API/model; `screen/profile/recordings.component.ts`.

Segment/whole-sample playback, 0.75/0.9/1 speed, optional text/repeat, listen-repeat/simultaneous shadowing, cancellable countdown, microphone meter and bounded recording. Browser encoding is normalized to mono 16 kHz PCM WAV. User explicitly saves after listening; uncertain upload retries keep the same Blob/request ID/context. Private playback fetches authenticated Blobs; no JWT in URL. Destroy/cancel handles pending permission/download/encoding and revokes object URLs.

Routes: `/profile/recordings`, links from profile, pronunciation catalog, lesson activity and results. History supports replay/delete, assessment requests and polling. Scores remain separate from quiz correctness. Azure-disabled state does not prevent saving. Server guide: `../be_learning_english/docs/SHADOWING.md`.

Verification: full ChromeHeadless suite 80 passed; production build passed with initial bundle budget and existing CSS selector warnings. No live microphone/mobile or Azure quality test performed. [Task](../../tasks/SHADOWING-001/RESULT.md).
