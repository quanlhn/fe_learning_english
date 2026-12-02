# ADMIN-AUTHORING-001

Implement the user-authorized admin area while preserving all existing uncommitted shadowing work. No dependencies or deployment.

- Extend current account/session with roles and an AdminGuard independent of learner level setup; show navigation only for admins.
- Guided per-skill template picker and forms: vocabulary search/autofill/distractors, grammar options/order/correction, pronunciation audio/shadowing, reading passage/evidence, listening audio/transcript.
- Draft save/preview/submit, pending review approve/reject with optimistic version, immutable revision/duplicate, lesson assembly from approved versions and admin-account creation.
- Handle stale search responses, unsaved edits, validation and action errors. Test authorization, form conversion/prefill and API contracts; run Angular tests/build and update notes/result.
