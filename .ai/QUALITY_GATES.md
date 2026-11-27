# Quality gates

Observed 2026-11-27 at `e42bf7f17cdf3d6399c9f04eea9aa74f6d4096d8`; Windows PowerShell, Node 22.17.1, npm 10.9.2. No dependencies installed or changed.

| Gate | Exact command | Onboarding result |
|---|---|---|
| Development build | `npm.cmd run build -- --configuration=development` | Exit 0 outside sandbox; application and dashboard lazy bundle generated. Initial sandbox attempt exit 1 with parent-directory access denied. |
| App TS check | `node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit` | Exit 0. Direct use of installed compiler/config; there is no package typecheck script. Does not replace Angular template compilation. |
| Existing sidebar spec | `npm.cmd run test -- --watch=false --browsers=ChromeHeadless --include=src/app/lib/components/layout/sidebar/sidebar.component.spec.ts` | Exit 1 at compilation: TS7015, `src/app/lib/components/layout/sidebar/sidebar.component.ts:82`, window['feather']. No assertions executed. |
| Production build | `npm.cmd run build` | Supported by package script; default build configuration is production. Not run in onboarding. |
| Lint | None defined | No lint script or workspace lint target found. |
| Browser E2E | None defined | No E2E script/target/config found; authenticated browser flows not executed. |
| Source inventory | `& 'C:/Users/Admin/.pyenv/pyenv-win/versions/3.11.9/python.exe' .ai/scripts/project_inventory.py` | Exit 0; 221 paths in `.ai/generated/inventory.json`. |

## Execution notes
- Package scripts are `ng`, `start`, `build`, `watch`, `test`. `start` serves development; `watch` builds development continuously. Avoid watch commands for one-shot verification.
- In this PowerShell environment, `npm run build -- --configuration development` was forwarded as `ng build development` and exited 1 (invalid project). Use npm.cmd and equals-form CLI flags above.
- `python --version` through pyenv failed (no selected version); `py -3 --version` launcher could not start. The existing Python 3.11.9 interpreter above works without changing global configuration. On another machine, use its configured Python 3 interpreter.
- App compilation succeeds while the isolated spec fails; do not infer suite health from the build. Source search finds a global declaration in `core/services/encryption.service.ts`, but the isolated sidebar test does not import that service. This is a possible explanation for differing compiler reachability, not a verified fix.
- Only the development build was retried outside sandbox to resolve the observed filesystem restriction. No production build, backend request or deployment was performed.
- Documentation-only handoff: check referenced paths, inventory consistency, `git diff --check`, `git diff`, `git status`. Exact final checks are recorded in the task result.
