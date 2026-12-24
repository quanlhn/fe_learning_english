# Coding conventions

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS. Preserve NgModule bootstrap + standalone feature architecture; no dependency changes.

| Area | Active convention | Example |
|---|---|---|
| Pages/routing | Lazy standalone screens in existing shell; public auth outside shell | src/app/screen/screen.routing.ts; application.routes.ts |
| DTOs | Typed interfaces/unions aligned to BE Swagger; nullable snapshots explicit | src/app/common/models/learning-api.model.ts |
| HTTP | Components -> domain management -> API services -> ApiClient -> HttpCore; typed Promises and ProblemDetail errors | src/app/data/services/learner/learning-api.service.ts; api-client.service.ts |
| Auth | Persistent JWT/account/expiry in LearnerSession localStorage; scoped Bearer interceptor; no password cache or OTP | src/app/core/auth/learner-session.service.ts |
| Forms | Reactive auth, simple template-driven preference/config forms; shared field/error display | src/app/screen/auth/access; lib/components/learner/shared-ui.ts |
| Shared UI | One renderer for seven question kinds, feedback/state/pagination/config reused | src/app/lib/components/learner/question.component.ts |
| Template work | View-model fields/pure pipes in bindings; handlers allowed for events | src/app/lib/pipes/learner-label.pipe.ts |
| Retry | Snapshot requestId and payload together; retry original operation after ambiguous failure | src/app/core/state/pending-operation.ts |
| Styles | Bootstrap variants, common controls; tokens at the top of _learning.scss; Roboto body 16px, hints 15px, prompts 18-20px; one main action per page; no all-caps labels | src/app/lib/styles/_controls.scss; _learning.scss |
| Cleanup | Destroy timers/polling/media; stop tracks/revoke blob URL; no network under fake client timers | src/app/screen/play/room.component.ts; lib/components/learner/question.component.ts |
| Tests | Jasmine/Karma, HttpTestingController contracts, page orchestration, headless local browser smoke | data/services/learner/learner-api.spec.ts; screen/practice/practice-flow.spec.ts |

Strict TypeScript/templates remain enabled. No new binding calls for array includes/trim/custom computations; use pure pipes. Existing sample code may have different conventions but is not routed by the new application.
