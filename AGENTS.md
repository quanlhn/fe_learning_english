# Codex repository instructions

You are working in an existing Angular codebase. Preserve its established architecture and conventions. Do not assume the project uses standalone components, NgModules, signals, a specific UI library or specific Angular version.

## Context budget
1. Read `.ai/PROJECT_INDEX.md` first; if incomplete, inspect paths selectively.
2. For affected modules, read `.ai/modules/<slug>/SUMMARY.md` and optionally `FILES.md` / `LOGIC.md`.
3. Search source by path/symbol before opening files; read representative nearby implementations.
4. Trust live source over stale documentation; update discrepancies.
5. Avoid broad recursive file dumps, repeated full builds, and unnecessary context files.
6. Do not read `.env*`, private keys, tokens, `node_modules`, generated outputs or production data unless strictly needed and authorized.

## Implementation
- Reuse local conventions, shared services/components and current RxJS patterns.
- Make minimum scoped changes; do not refactor unrelated code.
- Never install dependencies, change architecture/public contracts, remove files, run destructive commands or deploy without explicit approval.
- Respect uncommitted user edits. Never reset/clean/checkout to discard them.
- For a complex or high-risk task, write `.ai/tasks/<id>/PLAN.md` and request approval before major implementation.
- Prefer deterministic scripts for inventory/checks, not token-heavy manual listing.

## Verification and delivery
- Run the narrowest relevant test, lint/typecheck and build commands supported by package.json; record actual commands and exit codes.
- Never claim tests passed unless executed. Explain blocked checks.
- Review `git diff` and `git status`; do not auto-commit or auto-push without request.
- Update module memory only for verified facts; append task result.
- Keep docs short; do not copy complete source or dump long command logs.
- Finish with summary, files changed, tests/results, risk, memory updates.

## Specialized workflows
- Repo-local skills in `.agents/skills/` may guide onboarding, changes and documentation.
- Documentation templates are in `.ai/templates/`.
- Project-specific conventions are in `.ai/CONVENTIONS.md`; do not invent missing conventions.
