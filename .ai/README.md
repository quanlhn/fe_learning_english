# Project AI memory

This directory is a navigation and handoff aid, **not** an authoritative replacement for source code.

Read order: PROJECT_INDEX -> relevant module SUMMARY -> targeted FILES/LOGIC -> live source. Keep concise and fact-checked.

- `modules/<slug>/`: technical memory per domain/module.
- `tasks/<id>/`: requirements, plan, result and handoff per task.
- `patterns/`: proven implementation examples linking to live source.
- `decisions/`: architecture decisions and tradeoffs.
- `generated/`: deterministic inventories; avoid treating as hand-written design.

For a small module, SUMMARY + HISTORY may be enough. Do not create empty documentation to fill a template.

Never include secrets, private production data, full source dumps, token counts guessed from file size or personally identifying data.
