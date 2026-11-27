# Quality gates

Verified 2026-11-27, TASK-20261127-FIVE-FLOWS; Node 22.17.1, npm 10.9.2, local ChromeHeadless 157.

| Command | Actual result |
|---|---|
| node ./node_modules/typescript/bin/tsc --project tsconfig.app.json --noEmit | Exit 0 |
| node ./node_modules/typescript/bin/tsc --project tsconfig.spec.json --noEmit | Exit 0; original sidebar TS7015 resolved by in-scope layout replacement |
| npm.cmd run test -- --watch=false --browsers=ChromeHeadless --progress=false | Exit 0; 68 tests pass, including 40 Swagger endpoint cases and behavior tests |
| npm.cmd run build -- --configuration=development | Exit 0 outside sandbox; sandbox parent-directory access denied on initial attempt |
| npm.cmd run build | Exit 0; initial bundle 744.76 kB vs existing 500 kB warning budget; four Bootstrap selector optimization warnings |
| node .ai/tasks/TASK-20261127-FIVE-FLOWS/verify-live-api.mjs | Exit 0; real local API smoke passed; grading/media skipped for absent published content, match start 409 INSUFFICIENT_CONTENT, Telegram disabled |
| node .ai/tasks/TASK-20261127-FIVE-FLOWS/verify-browser.mjs | Exit 0; 12 checks pass with real local BE/proxy, desktop + 390px mobile, no Angular/runtime errors |

No lint or E2E package script exists. verify-browser uses installed Chrome/CDP + Node built-ins, no dependency installed. Live verification scripts create QA accounts/room references in local DB; no content seeded, bot linked or message sent. Generated JSON/screenshots in .ai/generated are evidence, not runtime fixtures. Authenticated grading and live Telegram cannot be declared validated from empty-data smoke.

Use .ai/scripts/project_inventory.py and change_report.py with existing Python 3.11.9; Git subprocesses may need normal-user execution because sandbox owner differs. Do not set global safe.directory merely to run the tools. Record final inventory/diff checks in task RESULT.
