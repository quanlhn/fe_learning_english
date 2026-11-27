# Angular Codex Starter Kit for VS Code

This bundle is a **starter**, not an analyzed Angular project. No Angular source has been inspected. Templates use explicit TODOs rather than invented project details.

## Setup on Windows / VS Code
1. Back up or commit existing project state; extract this ZIP to a temporary folder.
2. **Merge** `AGENTS.md`, `.ai/`, `.agents/` and `.vscode/tasks.json` into your Angular project root. Review conflicts: do not overwrite existing project files.
3. Open the **Angular project root folder** in VS Code (the directory with `package.json` and `angular.json`). Sign in to the Codex extension.
4. In a Codex chat, run the prompt in `PROMPTS/01-ONBOARDING.md`. It maps real paths/patterns before writing verified module notes.
5. Keep `.ai/` under Git after review. The generated module index is mechanical and does **not** substitute for code understanding.
6. Use `PROMPTS/02-FEATURE.md` for changes; use `PROMPTS/03-HANDOFF.md` to resume.
7. Optional: configure MCP via your Codex home `~/.codex/config.toml` (Windows typically `%USERPROFILE%\.codex\config.toml`). See `.codex/config.example.toml`.

## No implicit automation
Codex will follow AGENTS.md instructions during tasks, but merely adding scripts does not create automatic event hooks. Ask Codex to run `python .ai/scripts/project_inventory.py` after onboarding and `python .ai/scripts/change_report.py --task TASK-...` after implementation, or run them from VS Code Tasks. Code/docs updates and tests still need agent action/review.

## What to customize
- `.ai/PROJECT_INDEX.md`: verified module paths and entry points
- `.ai/CONVENTIONS.md`: confirmed Angular/TS/RxJS/UI conventions
- `.ai/QUALITY_GATES.md`: package.json test commands
- `.ai/patterns/`: examples that exist in your source
- `.ai/modules/<slug>/`: verified architecture and logic

## Design decisions
- No default auto-approve, full-access sandbox or autonomous Git push.
- No default MCP servers: only add those solving specific needs.
- No mandatory sub-agents: parallel agents are conditional; independent file scopes only.
- AGENTS.md intentionally short; specialized skills are loaded as needed.
