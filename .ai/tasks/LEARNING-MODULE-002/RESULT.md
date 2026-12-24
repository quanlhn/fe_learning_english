# Learning module rebuild result (frontend)

2026-12-23. Working tree only. Needs the backend LEARNING-MODULE-002 change (V16); deploy the backend first.

- `screen/learn`: topics first, then lessons; the lesson page shows theory, words to know, minutes and sources.
- `audio-player.component.ts`: clips of 10 s or more get 0.5/0.75/1/1.25/1.5x buttons, a 0.5-2x slider and 5-second skip.
- `lesson-note.component.ts`: one private note per lesson, saved 0.8 s after typing.
- Feedback: "Vì sao", the sentence that proves the answer, and the transcript with that sentence marked.
- `bulk-selection.ts`: select page or all results, then approve or publish; `/admin/sources` lists used material.

Verification: type check clean, 129/129 Karma tests, production build succeeds. Browser: every question type opened on the local API; listening speed, slider, skip, note reload, feedback, result; axe 0 violations and no horizontal overflow on 10 pages at 320px. Admin bulk approve (16 questions), bulk publish (3 lessons) and axe on 3 admin pages were checked on a temporary in-memory backend, not on the real admin account.

Not checked: real phone, Safari, Firefox, screen reader, a real microphone recording.
