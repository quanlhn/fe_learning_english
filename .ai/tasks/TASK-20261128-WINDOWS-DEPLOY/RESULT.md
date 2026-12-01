# Windows frontend deployment result

2026-11-28. User chose the same Windows PC plus Cloudflare Tunnel for learning.quanlhn.com.

- Added docs/WINDOWS-DEPLOYMENT.md and linked it from README.md. Added deploy/windows/Caddyfile as a local deployment template.
- Caddy serves dist/base-project/browser on HTTP loopback 8090, preserves /api when proxying to backend loopback 8080, handles Angular deep links and marks runtime config/index/root no-store. The reverse proxy trusts forwarded headers only from loopback connector addresses.
- Existing uncommitted src/assets/config.json has apis=https://api.quanlhn.com/actuator/health, which would produce incorrect API URLs. Preserved this source edit and changed only generated browser/assets/config.json to apis="". The guide explains the issue and repeats the generated-file override after every build.
- Documented manual Caddy binary install, validate/run commands, reuse of existing Tunnel with an additional published hostname, browser/login checks, cache behavior and process/power/restart requirements. No backend or Angular architecture, API, dependency or security-policy changes.

Verification executed:

- npm.cmd run build: initial sandbox attempt failed because esbuild could not read parent directories; rerun with approved sandbox escalation exited 0. Output verified at dist/base-project/browser/index.html.
- Production build warnings: initial bundle 744.76 kB exceeds the 500 kB warning budget; four existing CSS selectors were skipped. These were also recorded by the preceding feature task; no build failure.
- PASS: Node JSON parse of generated runtime config and expected empty API base. SHA-256 comparison confirms source config unchanged by this task.
- PASS: seven embedded PowerShell blocks parsed; ten local documentation links/anchors checked; balanced Markdown fences.
- PASS: git diff --check; reviewed README diff and new config/documentation.

Limits: Caddy is not on PATH, so caddy validate, local Caddy HTTP/proxy checks and public browser/DNS/Tunnel verification were not run. No package installed, live server launched, Cloudflare account/DNS changed, dependency file modified, commit or push performed. Frontend application tests were not rerun because the task adds deployment documentation/template and only adjusts generated configuration; application code is unchanged. Runtime module memory is unchanged.
