# Data access

- Verified: 2026-11-27; commit `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
- Source root: `src/app/data/`; implemented domain is auth.
- Entry points: `services/auth/auth.service.ts` (AuthService); `management/auth-management.ts` (AuthManagement).
- Responsibility: AuthService builds six auth requests through AppConfig/getEndpoint/HttpCore; AuthManagement maps response models and owns successful auth session effects.
- DI: AuthManagement declares providedIn root, but auth pages/header also provide it locally with AuthService. AuthService has no providedIn root declaration; retain provider context when reusing.
- Contracts: keys/tokens maps for temporary token; keys/account_token/accounts/tokens maps for completed auth. Missing keys returns an empty TokenModel; completed auth with missing access-token string throws ErrorModel. Raw responses largely any.
- Effects: saveUserCache saves account ID/name, password-derived cache data, encrypted token and in_process. changePassword also clears remember; logout clears cache after successful request.
- Dependencies: core HttpCore, AuthTokenService, CacheService, RoleConfig; common endpoint helper and TokenModel/AccountModel/ErrorModel.
- Placeholders: data/models, data/store and management .gitkeep do not establish separate DTO/state implementations.
- No backend schema compatibility or API response fixtures were verified. Endpoint spellings and methods are recorded in [API index](../../API_INDEX.md).
- History: [HISTORY.md](HISTORY.md).
