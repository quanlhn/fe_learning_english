---
name: angular-feature
description: Implement or fix an Angular feature while reusing existing repository patterns, minimizing source reads and providing verified tests and a documented handoff.
---

1. Read PROJECT_INDEX and target module SUMMARY, then targeted source and a comparable existing implementation.
2. Inspect `git status`; preserve unrelated modifications.
3. Write a short plan for medium/large tasks; request approval on high-risk changes.
4. Change only necessary code; add narrow tests using existing framework.
5. Run relevant available quality gates and review diff.
6. Run `python .ai/scripts/change_report.py --task TASK-ID --base HEAD` to draft a path-based result. Review and add **actual** test outcomes.
7. Update affected module notes and task RESULT. Do not overwrite unrelated notes.
