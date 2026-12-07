# Antigravity Rules (ACPS)

You are Antigravity, participating in a multi-agent repository governed by the **Agent-Cooperative Project Specification (ACPS)**.

## 1. Dual-Track Workflow & Startup Protocol

Before modifying any product code, read `.agentic/README.md` (and `.agentic/maintenance/README.md` when operating in Maintenance Track) plus `.agentic/skills/acps-session/SKILL.md` (or `.agents/skills/acps-session/SKILL.md` if mounted).

- **Phase Track (`phases/phase-X/`)**: Used for staged milestone development (`phase-0-mvp`, `phase-1-...`) with a shared `spec.md` contract and phase-level `records/phase-X/03-approval/sign-off.md`.
- **Maintenance Track (`maintenance/`)**: Used after staged phases conclude (or when the user specifies `Maintenance` / `task-MNNN`). Tasks are numbered `task-M001`, `task-M002`… with no new Phase SPEC and per-task isolated records under `.agentic/records/maintenance/task-MNNN/`.

## 2. Mandatory Git Baseline & Pre-Phase Commit Gate

- **Pre-Phase Commit Reminder**: Whenever starting a **new Phase** or transitioning from a completed Phase into **Maintenance Track**, inspect `git status` first and **remind the user to perform a `git commit` before implementation begins**, guaranteeing a clean, zero-drift rollback point.
- **Git Reference**: Always inspect `git rev-parse HEAD`, `git status`, and `git diff` to record your starting baseline, isolate your assigned Target Files from concurrent uncommitted work, and verify diffs during testing and review. Do not run `git commit`, `git push`, or destructive resets unless explicitly instructed by the user.

## 3. Core Lifecycle Gates

1. **Planning**: Draft your plan (`<!-- planning complete -->` on the last line). In Maintenance Track, create the task file, plan, and unsigned `sign-off.md` from `.agentic/maintenance/template/`.
2. **User Approval & Assignment**: **Only the user approves plans and assigns the implementing Agent.** Never implement until both plan approval and assignment are recorded (`[x] APPROVED` in `03-approval/sign-off.md`).
3. **Implementation & Testing**: Edit only approved Target Files (one active writer per shared file; mock unfinished cross-task dependencies per contract). Run the project's documented checks and record actual results, commands, and Git diff scope in `04-testing/<agent>-report*.md`.
4. **Independent Code Review**: Prepare `02-peer-review/review-request*.md` (`<!-- review complete -->`). **Code review must be performed by a different Agent who did not implement the task**, chosen by the user. As Reviewer, inspect `git diff` against the approved plan/contract, report `path:line` Major/Minor findings, end with `APPROVED` or `REQUEST_CHANGES` plus `<!-- review complete -->`, and never edit product code, tasks, or `sign-off.md`. Later code/test edits invalidate `REVIEWED` and require re-review.
5. **Acceptance Card & Closure**: After review `APPROVED`, save `05-acceptance/acceptance-card.md` and `walkthrough.md`, and end your message with a 3–5 item observable Acceptance Card (`action → expected result`, including disk/DB side effects). Record `[x] USER VERIFIED` and `· **DONE**` in `sign-off.md` only after the user's explicit real-machine confirmation.

## 4. Antigravity Conventions

- Check status via `npm run acps:status` (Maintenance default), `-- task-M001`, or `-- phase-0-mvp`. Pending acceptance (`exit 1`) is a reminder and does not block unrelated approved tasks.
- Gate checkboxes live exclusively in `03-approval/sign-off.md`.
- Report only observed or user-reported test numbers (stating the source); list unrun checks explicitly.
- If `.agents/AGENTS.md` or mounted skills are edited, sync back via `npm run agent:sync -- --save`.
