# SHADOWING-001

User approved implementation in both repositories after the shadowing proposal. Preserve Angular architecture and existing unscored completion. No dependency installation or deployment is required.

- Add a dedicated shadowing activity for lesson SELF_RECORDING questions; retain the existing renderer for other question types.
- Implement segmented playback, repeat/speed/text controls, listen-repeat and simultaneous shadowing, mic meter and bounded recording with safe cleanup.
- Normalize recordings to 16 kHz mono PCM WAV, save explicitly to backend PostgreSQL, restore saved takes, replay/delete and request/poll optional Azure assessment.
- Add a private recording history route, typed API/models and feedback; use authenticated Blob playback rather than putting JWT in audio URLs.
- Run focused lifecycle/API tests, TypeScript/template build, and existing relevant checks. Update module notes and task result.
