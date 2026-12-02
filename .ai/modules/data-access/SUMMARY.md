# Typed learner data access

2026-12-01 ADMIN-AUTHORING-001 adds AdminApi/models for role-protected template/dictionary/draft/review/media/lesson/admin-account operations. Existing ApiClient/Bearer interceptor is reused; private published audio uses authenticated Blob downloads. [Module](../admin-authoring/SUMMARY.md).

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; approved working-tree implementation, base 8b6a5a58d7fbc0afef87e25f32ff306b454188c9.

- Source roots (under src/app): data/services/learner/; common/models/learning-api.model.ts
- Responsibility/integration: AccountApi/LearningApi/ReviewApi/MatchApi/TelegramApi implement all 40 learner operations from Swagger through ApiClient. Promise/firstValueFrom retained; typed DTO unions/nullable snapshots; paging page=0 size=12. Error mapping preserves ProblemDetail and does not mutate reviewed strings. Services carry server IDs, not user-selected account ownership.
- Limits: Legacy AuthService/AuthManagement with CRM/keyed maps are not active contracts. No reference/webhook/CSRF/refresh calls. Contract tests cover all 40 method/path/body/header/query cases plus asset/external token boundaries and 204/401.
- Evidence: [task result](../../tasks/TASK-20261127-FIVE-FLOWS/RESULT.md); [API index](../../API_INDEX.md); [history](HISTORY.md).
