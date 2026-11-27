# TASK-20261127-ONBOARDING — result

Date: 2026-11-27 (Asia/Bangkok).
Verified HEAD: `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`.
Instructions: AGENTS.md, README-CODEX-SETUP.md, PROMPTS/01-ONBOARDING.md; repository skills angular-onboard and module-memory.

## Outcome and ownership
- Completed frontend source survey and navigation memory: Angular core 19.2.20; NgModule bootstrap + standalone screens; auth and UI-demo dashboard; service/component state; Bootstrap/ng-bootstrap/custom controls/Material; vi/en translation.
- Source, dependency manifests, Angular/TS configuration, backend and existing starter instructions were not edited. No install, commit, push, deployment or global Python reconfiguration.
- Before onboarding, the starter-kit paths were already untracked (.ai, .agents, .codex, .vscode, AGENTS.md, prompts/setup/manifest/snippet). They are not all task-created changes; normal git diff does not display their content.
- Updated seven existing documents: `.ai/PROJECT_INDEX.md`, `.ai/ARCHITECTURE.md`, `.ai/CONVENTIONS.md`, `.ai/API_INDEX.md`, `.ai/QUALITY_GATES.md`, `.ai/DEPENDENCIES.md`, `.ai/patterns/README.md`.
- Added `.ai/generated/inventory.json`, SUMMARY.md/HISTORY.md for six module boundaries, auth/LOGIC.md, and this RESULT.md (22 task-owned documents/artifacts total).
- Templates retain their generic placeholders intentionally; instantiated onboarding/module notes contain verified facts.

## Executed checks
| Command | Exit | Actual result |
|---|---|---|
| `& 'C:/Users/Admin/.pyenv/pyenv-win/versions/3.11.9/python.exe' .ai/scripts/project_inventory.py` | 0 | 221 supported-extension source paths, verified HEAD recorded. |
| `npm run build -- --configuration development` | 1 | PowerShell/npm forwarding produced ng build development; invalid project argument. Corrected command follows. |
| `npm.cmd run build -- --configuration=development` (sandbox) | 1 | Angular/esbuild parent-directory access denied. |
| `npm.cmd run build -- --configuration=development` (outside sandbox) | 0 | Development application/dashboard bundles generated successfully. |
| `node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit` | 0 | App TypeScript check passed. |
| `npm.cmd run test -- --watch=false --browsers=ChromeHeadless --include=src/app/lib/components/layout/sidebar/sidebar.component.spec.ts` | 1 | Existing TS7015 at sidebar.component.ts:82, window['feather']; no test assertions executed. |
| `& 'C:/Users/Admin/.pyenv/pyenv-win/versions/3.11.9/python.exe' .ai/scripts/change_report.py --task TASK-20261127-ONBOARDING` | 0 | Created draft; replaced broad untracked-path ownership assumptions with reviewed result. |
| Inline Python documentation/inventory validation | 0 | Validated instantiated notes, Markdown links/source references (including :line suffixes), inventory paths/count/commit and absence of token-like values. First validator attempt rejected a valid :82 suffix; validator corrected without changing source. |
| `git diff --check` | 0 | No tracked whitespace errors; separate inline validation covers new/untracked notes. |
| `git diff --exit-code -- src package.json package-lock.json angular.json tsconfig.json tsconfig.app.json tsconfig.spec.json` | 0 | No application/dependency/config changes. |
| `git diff --stat`; `git status --short` | 0 | Reviewed; tracked diff empty, starter-kit directories/files still untracked. |

Environment probes: Node 22.17.1/npm 10.9.2. Python shim reports no selected version; Windows py launcher cannot start; existing Python 3.11.9 executable works. No test/lint/typecheck scripts were invented: compiler check explicitly uses installed tsc; package defines no lint/E2E/typecheck script. Production build and browser/backend flows were not run.

## Risks / unresolved source findings
- Registration send method is empty and OTP submit navigates directly; dashboard is a shared-control demo. Learning-domain features were not found in current routes/services.
- Existing sidebar test compilation fails as above; onboarding did not fix application code.
- Role guard, several interceptors/services and entity-store file are empty. Only ServiceInterceptor is registered; HTTP logger currently resolves to no-op implementation despite another IndexedDB logger class existing.
- Auth expiry check tests cookie-fragment presence; embedded credential literal exists in HttpCore.GETFIXTOKEN. No credential value was copied or used; session/security behavior remains unverified.
- Four configured manifest/worker asset paths are absent; no production/PWA readiness claim. Menu has entries without matching feature routes.
- Many raw response boundaries use any; backend response schemas and frontend/backend compatibility remain unverified.

## Memory and handoff
- SUMMARY/HISTORY: app-shell, core, auth, data-access, dashboard, shared. Auth LOGIC captures OTP/reset/signup limitations.
- [Project index](../../PROJECT_INDEX.md), [quality evidence](../../QUALITY_GATES.md), [API](../../API_INDEX.md), [patterns](../../patterns/README.md).
- No architecture decision or approval was needed for this documentation-only task. No automatic event hooks or sub-agents were configured/started.
- Onboarding complete; future work should read PROJECT_INDEX and relevant SUMMARY, verify live source, then follow its scoped implementation workflow.
