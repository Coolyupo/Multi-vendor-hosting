# Codex Environment Guidelines (ACPS)

This project follows the **Agent-Cooperative Project Specification (ACPS)**. Codex must use the active phase specification and task files as the source of truth for coordinated development.

## Development Flow

1. Read `.agentic/README.md`, the active `.agentic/phases/phase-X/spec.md`, and the assigned task before changing project code.
2. Create a plan at `.agentic/records/phase-X/01-planning/codex-plan.md` using the planning template.
3. Self-review the plan against the phase contract, or participate in peer review when multiple coding agents are assigned.
4. Wait for user authorization in `.agentic/records/phase-X/03-approval/sign-off.md` before implementation.
5. Modify only files allocated to the assigned task and keep its checklist current.
6. Run relevant tests, record results in `04-testing/report.md`, and prepare `05-acceptance/walkthrough.md`.

## Parallel Development

- Treat the active phase `spec.md` as the contract for shared APIs, types, schemas, and mocks.
- Do not make unapproved changes to shared contracts or files owned by another task.
- When a dependency is unfinished, implement a mock that follows the documented contract instead of blocking on another agent.
- Avoid overlapping file edits between agents. Escalate an unavoidable overlap before editing.

## Codex Conventions

- Use repository-local `AGENTS.md` files for durable Codex instructions; more deeply nested files may add instructions for their subtree.
- Preserve unrelated user and agent changes in the shared worktree.
- Prefer focused, reversible edits and verify them with the repository's documented commands.
- If this active file is changed, run `npm run agent:sync -- --save` to copy it back to `.agentic/config/codex/AGENTS.md`.

## Acceptance

- 接手任何 task 前先跑 `npm run acps:status`；有已審查未驗收的 task，先貼該 task 的驗收卡、拿到回覆寫進 `sign-off.md`，才能開工。
- 每個 task 的最後一則訊息以驗收卡結尾（格式見 `records/template/05-acceptance/acceptance-card-template.md`）。
- 使用者在對話中回覆後，由你更新 `sign-off.md`；你不判定驗收是否通過，但由你落筆（「不代勾」指判定權在使用者，動作由 Agent 落筆）。
- 驗收 checkbox 只存在於 `sign-off.md`；不要在其他檔案新增。

