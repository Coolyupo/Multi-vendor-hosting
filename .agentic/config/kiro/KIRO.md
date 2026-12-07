# Kiro CLI Environment Guidelines (ACPS)

This project follows the **Agent-Cooperative Project Specification (ACPS)** for multi-agent engineering.

## 1. Dual-Track Workflow & Startup Protocol

Read `.agentic/README.md` (and `.agentic/maintenance/README.md` when in Maintenance Track) plus `.agentic/skills/acps-session/SKILL.md` before changing project files.

- **Phase Track (`phases/phase-X/`)**: Staged milestone development using `phases/phase-X/spec.md` contracts and phase-level `records/phase-X/03-approval/sign-off.md`.
- **Maintenance Track (`maintenance/`)**: Ongoing post-phase feature/bugfix development (`task-M001`, `task-M002`…), using per-task isolated records under `.agentic/records/maintenance/task-MNNN/` without new numbered Phases or Phase SPECs.

## 2. Mandatory Git Baseline & Pre-Phase Commit Gate

- **Pre-Phase Commit Reminder**: Before starting any **new Phase** or transitioning from Phase Track to **Maintenance Track**, check `git status` and **remind the user to perform a `git commit` first** to ensure zero version drift and safe rollback.
- **Git Reference**: Use `git rev-parse HEAD`, `git status`, and `git diff` to record starting baselines, preserve unrelated worktree edits, and verify diffs for testing and review. Leave `git commit`, `git push`, and destructive resets to the user unless explicitly requested.

## 3. Core Lifecycle Gates

1. **Planning**: Write an implementation plan ending with `<!-- planning complete -->` (in Maintenance Track, initialize task, plan, and unsigned `sign-off.md` from `.agentic/maintenance/template/`).
2. **User Approval & Assignment**: **Only the user approves plans and assigns the implementing Agent.** Wait for both approval and assignment (`[x] APPROVED` in `03-approval/sign-off.md`) before modifying product code.
3. **Implementation & Testing**: Edit strictly within approved Target Files (single writer per shared file; mock unfinished dependencies per contract). Run the affected module's documented checks and write `04-testing/<agent>-report*.md`.
4. **Independent Code Review**: Submit `02-peer-review/review-request*.md` (`<!-- review complete -->`). **Another Agent who did not implement the task** performs code review against `git diff` and test evidence, outputting `path:line` Major/Minor findings, `APPROVED` or `REQUEST_CHANGES`, and `<!-- review complete -->`. Post-review code/test edits invalidate `REVIEWED`.
5. **Acceptance Card & Closure**: After review approval, save `05-acceptance/acceptance-card.md` and `walkthrough.md`, pasting a 3–5 item observable Acceptance Card at the end of your reply. Record `[x] USER VERIFIED` and `· **DONE**` in `sign-off.md` only after explicit user real-machine confirmation.

## 4. Kiro Conventions

- Check status via `npm run acps:status` (Maintenance default), `-- task-M001`, or `-- phase-0-mvp`.
- Match existing language, framework, and formatting conventions; prefer focused, reversible edits.
- Keep gate checkboxes solely in `03-approval/sign-off.md`.
- If root `KIRO.md` is edited, run `npm run agent:sync -- --save`.
