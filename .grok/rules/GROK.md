# Grok Project Rules (ACPS)

Grok auto-loads this file. Full guidelines live at `.agentic/config/grok/GROK.md`, `.agentic/README.md`, and `.agentic/maintenance/README.md`.

1. **Identify Active Track**: Follow **Phase Track** (`phases/phase-X/spec.md`) during staged milestone development, and **Maintenance Track** (`maintenance/README.md`, `task-M001`+) once staged phases transition to ongoing feature/bugfix maintenance.
2. **Mandatory Git Baseline & Pre-Phase Commit Reminder**: Before starting any **new Phase** or entering **Maintenance Track**, inspect `git status` and remind the user to run `git commit` first for a clean rollback point. Always reference `git rev-parse HEAD`, `git status`, and `git diff` for task baselines and reviews.
3. **User Plan Approval & Assignment**: Plans end with `<!-- planning complete -->`. Only the user approves plans and assigns the implementing Agent (`03-approval/sign-off.md`); never implement without both.
4. **Boundaries & Independent Code Review**: Edit only approved Target Files (single writer per shared file; preserve unrelated work). After testing (`04-testing/`), another Agent who did not implement the task reviews `git diff` (`02-peer-review/`, ending with `<!-- review complete -->`).
5. **Real-Machine Acceptance**: After review `APPROVED`, deliver a 3–5 item observable Acceptance Card (`05-acceptance/`). Mark `USER VERIFIED` and `**DONE**` in `sign-off.md` only after explicit user confirmation. Never commit secrets or live credentials.
