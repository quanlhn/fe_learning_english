# Nginx frontend deployment result

2026-11-28. Active frontend deployment documentation now uses Nginx for Angular static hosting and same-origin /api forwarding to the Java backend. The root VM guide explicitly identifies frontend build/upload/serving steps and links the reusable Ubuntu Nginx template.

Changes:

- deploy/nginx/learning-english.conf matches the Nginx site embedded in ../UBUNTU-VM-DEPLOYMENT.md.
- deploy/windows/nginx.conf is a complete Windows config with an explicit absolute browser-output root, loopback 8090 listener, SPA fallback, no-store runtime config/index, preserved API paths, forwarded HTTPS information and Bearer header.
- docs/WINDOWS-DEPLOYMENT.md and README.md now link Nginx templates and describe explicit prefix/config for test/start/reload/quit. Background start uses a hidden window. Original Caddyfile is retained and labeled legacy; no files removed.
- The user's src/assets/config.json edit remains intact. No app code, backend policy, dependency or API changed.

Verification executed:

- PASS: 15 embedded PowerShell blocks parsed and 15 Bash blocks checked with bash -n across the root guide, frontend README and Windows guide.
- PASS: 26 relative links/heading anchors, balanced Markdown fences and no Caddy instructions in active guides.
- PASS: Ubuntu template compared with inline root-guide config; expected listener, proxy target, Authorization and SPA fallback checked in both templates.
- PASS: git diff --check when run in the frontend working directory; scoped diff/new files reviewed. An earlier git -C check from the parent did not resolve the repository; rerunning in the frontend directory succeeded.

Nginx is not installed/tested by this task: nginx -t, live HTTP checks and public hostname checks remain unexecuted. No application rebuild/tests were repeated for deployment documentation/templates, and no server was started or published. Module runtime memory remains unchanged.
