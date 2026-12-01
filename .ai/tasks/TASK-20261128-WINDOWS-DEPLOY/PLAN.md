# Windows frontend deployment

2026-11-28. User selected hosting the frontend on the same Windows PC as the backend, exposed as learning.quanlhn.com through Cloudflare Tunnel.

- Preserve existing Angular architecture and the user's uncommitted src/assets/config.json edit. Its current API base incorrectly includes /actuator/health; prepare a same-origin config in generated build output and document repeating it after each build.
- Provide a Caddy configuration template: loopback HTTP 8090, existing Angular browser output, SPA fallback and /api proxy preserving the prefix to loopback backend 8080. Trust forwarded headers only from the loopback connector.
- Document build, Caddy installation by the user, validate/run, route on the existing Tunnel, DNS/HTTPS checks, authentication verification and restart limits. No dependency installation, public deployment, DNS or backend security changes during this task.
- Production build already passed outside the sandbox after sandbox denied reads of parent directories. Check local links, embedded PowerShell syntax and generated config. Caddy runtime validation requires Caddy, which is not on PATH.
