# Codex Environment Guidelines (ACPS)

This repository follows the **Agent-Cooperative Project Specification (ACPS)** for multi-agent engineering.

## 1. Dual-Track Workflow & Startup Protocol

Read `.agentic/README.md` (and `.agentic/maintenance/README.md` when in Maintenance Track) plus `.agents/skills/acps-session/SKILL.md` (or `.agentic/skills/acps-session/SKILL.md`) before changing project files.

- **Phase Track (`phases/phase-X/`)**: Staged milestone development using `phases/phase-X/spec.md` contracts and phase-level `records/phase-X/03-approval/sign-off.md`.
- **Maintenance Track (`maintenance/`)**: Ongoing post-phase feature and bugfix development (`task-M001`, `task-M002`…), using per-task isolated records under `.agentic/records/maintenance/task-MNNN/` without creating new numbered Phases or Phase SPECs.

## 2. Mandatory Git Baseline & Pre-Phase Commit Gate

- **Pre-Phase Commit Reminder**: Before starting any **new Phase** or switching from Phase Track into **Maintenance Track**, check `git status` and **remind the user to run `git commit` first** to lock a clean, zero-drift rollback baseline.
- **Git Reference**: Reference `git rev-parse HEAD`, `git status`, and `git diff` to record starting baselines, preserve concurrent uncommitted edits in the shared worktree, and audit exact diffs during testing and code review. Do not run `git commit`, `git push`, or destructive resets unless explicitly instructed by the user.

## 3. Core Lifecycle Gates

1. **Planning**: Draft an implementation plan ending with `<!-- planning complete -->` (in Maintenance Track, initialize task, plan, and unsigned `sign-off.md` from `.agentic/maintenance/template/`).
2. **User Approval & Assignment**: **Only the user approves plans and assigns the implementing Agent.** Do not edit product code until both approval and assignment are recorded (`[x] APPROVED` in `03-approval/sign-off.md`).
3. **Implementation & Testing**: Edit strictly within approved Target Files (single active writer per shared file; mock unfinished dependencies per contract). Run the affected module's documented checks and record actual outputs and Git diff scope in `04-testing/<agent>-report*.md`.
4. **Independent Code Review**: Write `02-peer-review/review-request*.md` (`<!-- review complete -->`). **A different Agent who did not implement the task** must review `git diff` and test evidence, outputting `path:line` Major/Minor findings, `APPROVED` or `REQUEST_CHANGES`, and `<!-- review complete -->`. Reviewers never modify product code, tasks, or `sign-off.md`. Post-review code/test edits invalidate `REVIEWED`.
5. **Acceptance Card & Closure**: After review approval, save `05-acceptance/acceptance-card.md` and `walkthrough.md`, ending your message with a 3–5 item observable Acceptance Card. Only explicit user confirmation of the full card permits `[x] USER VERIFIED` and `· **DONE**` in `sign-off.md`.

## 4. Codex Conventions

- Use `npm run acps:status` (Maintenance default), `-- task-M001`, or `-- phase-0-mvp` to inspect gate status.
- Repository-local `AGENTS.md` provides durable workspace rules; deeper `AGENTS.md` files may add subtree-specific rules.
- Prefer focused, reversible edits; keep gate checkboxes solely in `03-approval/sign-off.md`.
- If root `AGENTS.md` or `.agents/skills/` is edited, run `npm run agent:sync -- --save` to persist back to `.agentic/`.
