# Claude Code Environment Guidelines (ACPS)

This project follows the **Agent-Cooperative Project Specification (ACPS)** for multi-agent collaboration.

## 1. Dual-Track Workflow & Startup Protocol

Read `.agentic/README.md` (and `.agentic/maintenance/README.md` when in Maintenance Track) as well as `.claude/skills/acps-session/SKILL.md` (or `.agentic/skills/acps-session/SKILL.md`) before taking action.

- **Phase Track (`phases/phase-X/`)**: Staged milestone development governed by `phases/phase-X/spec.md` and phase-level `records/phase-X/03-approval/sign-off.md`.
- **Maintenance Track (`maintenance/`)**: Post-phase ongoing feature/bugfix track (`task-M001`, `task-M002`…). Do not create new numbered Phases or Phase SPECs; store isolated per-task records under `.agentic/records/maintenance/task-MNNN/`.

## 2. Mandatory Git Baseline & Pre-Phase Commit Gate

- **Pre-Phase Commit Reminder**: Before beginning any **new Phase** or transitioning from Phase Track to **Maintenance Track**, run `git status` and **remind the user to create a `git commit` first** so there is zero version drift and a clean rollback baseline.
- **Git Reference**: Use `git rev-parse HEAD`, `git status`, and `git diff` to record starting baselines, preserve unrelated worktree changes, and verify exact modifications for testing and review. Leave `git commit`, `git push`, and destructive git operations to the user unless explicitly requested.

## 3. Core Lifecycle Gates

1. **Planning**: Write a complete implementation plan ending with `<!-- planning complete -->`. In Maintenance Track, initialize the task, plan, and unsigned `sign-off.md` from `.agentic/maintenance/template/`.
2. **User Approval & Assignment**: **Only the user reviews/approves plans and assigns the implementing Agent.** Wait until both approval and assignment exist before modifying product code (`[x] APPROVED` in `03-approval/sign-off.md`).
3. **Implementation & Testing**: Modify only approved Target Files (single writer per shared file; use contract-compliant mocks for unfinished dependencies). Run the project's documented lint/typecheck/test commands and write `04-testing/<agent>-report*.md` (note: placeholder root `npm test` does not count as product verification).
4. **Independent Code Review**: Submit `02-peer-review/review-request*.md` (`<!-- review complete -->`). **Another Agent who did not implement the task** performs code review against the approved plan and `git diff`, writing `path:line` Major/Minor findings, `APPROVED` or `REQUEST_CHANGES`, and `<!-- review complete -->`. Any subsequent code/test change invalidates `REVIEWED` and requires re-review.
5. **Acceptance Card & Closure**: Once `REVIEWED`, deliver `05-acceptance/acceptance-card.md` and `walkthrough.md`, pasting the 3–5 item observable Acceptance Card at the end of your reply. Mark `[x] USER VERIFIED` and `· **DONE**` in `sign-off.md` only after explicit user acceptance of the full card.

## 4. Claude Conventions

- Check gate status with `npm run acps:status`, `npm run acps:status -- task-M001`, or `npm run acps:status -- phase-0-mvp`.
- Match existing language, framework, and formatting conventions; avoid unnecessary dependencies and preserve comments/documentation integrity.
- Keep gate checkboxes solely in `03-approval/sign-off.md`.
- If root `CLAUDE.md` or `.claude/skills/` is updated, run `npm run agent:sync -- --save`.
