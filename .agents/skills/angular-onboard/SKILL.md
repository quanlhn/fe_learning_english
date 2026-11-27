---
name: angular-onboard
description: Inspect an existing Angular repository and create small verified architecture indexes and code-pattern memory without modifying application source.
---

1. Check `git status`, `package.json`, `angular.json`, TS configs and source entry points.
2. Inspect directory and route/service symbols with targeted search; avoid source dumps.
3. Run `python .ai/scripts/project_inventory.py` to create mechanical file listings (Python 3 required).
4. Identify real module boundaries, shared patterns and quality scripts; mark uncertain findings.
5. Update PROJECT_INDEX, ARCHITECTURE, CONVENTIONS, API_INDEX, QUALITY_GATES, and relevant module SUMMARY files.
6. Do not change source/dependencies; report findings and evidence paths.
7. Review docs against actual files and record last verified commit.
