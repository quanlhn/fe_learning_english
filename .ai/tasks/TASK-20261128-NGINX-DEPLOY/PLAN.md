# Nginx deployment alignment

2026-11-28. User requests Nginx for the frontend as well as the Ubuntu VM guide. Update active frontend deployment instructions and provide matching Ubuntu/Windows Nginx templates. Keep application code and the user's runtime config edit intact.

- Extract the Ubuntu Nginx site from the root VM guide into a reusable template and clarify Angular static serving in the root guide.
- Replace the Windows guide's active Caddy steps with Nginx download/config/test/start/reload/quit instructions using an explicit prefix and absolute build root; keep the earlier Caddy template labeled legacy rather than deleting files.
- Check documentation links, embedded shell syntax and config consistency. No install, public deployment, backend policy change or application dependency change.
