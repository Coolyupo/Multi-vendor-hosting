# Claude Code Environment Guidelines (ACPS)

This project adheres to the **Agent-Cooperative Project Specification (ACPS)**. Please follow the instructions below carefully to collaborate with other agents and the user.

## Build and Test Commands
- **Lint**: `npm run lint` (or project equivalent)
- **Test**: `npm test` or `npm run test`
- **Build**: `npm run build`
- **Agent Sync**: `npm run agent:sync -- --save` (Run this to save changes you make to CLAUDE.md back to `.agentic/config/claude/CLAUDE.md`)

## Development Flow Requirements

1. **Before Writing Code (Planning)**:
   - Check `.agentic/phases/` to locate the current active phase.
   - Create your implementation plan under `.agentic/records/phase-X/01-planning/claude-plan.md` using the provided template.
   - Do NOT edit project code until the user approves the plan by signing off in `.agentic/records/phase-X/03-approval/sign-off.md`.

2. **Parallel Coworking (Interface-First)**:
   - Always refer to `phases/phase-X/spec.md` for shared API boundaries, types, or schemas.
   - If other modules are missing, use Mocks as defined in the spec.
   - Limit file modifications strictly to the files assigned to your task in `phases/phase-X/tasks/`.

3. **Post-Implementation (Testing & Acceptance)**:
   - Run tests and record results in `.agentic/records/phase-X/04-testing/report.md`.
   - Update/Create the walkthrough at `.agentic/records/phase-X/05-acceptance/walkthrough.md`.

## Code Style and Patterns
- Follow standard ES6+/TypeScript patterns if applicable.
- Write modular, readable code. Do not introduce bloated packages.
- Always preserve existing comments and documentation integrity.

## Acceptance

- 接手任何 task 前先跑 `npm run acps:status`；有已審查未驗收的 task，先貼該 task 的驗收卡、拿到回覆寫進 `sign-off.md`，才能開工。
- 每個 task 的最後一則訊息以驗收卡結尾（格式見 `records/template/05-acceptance/acceptance-card-template.md`）。
- 使用者在對話中回覆後，由你更新 `sign-off.md`；你不判定驗收是否通過，但由你落筆（「不代勾」指判定權在使用者，動作由 Agent 落筆）。
- 驗收 checkbox 只存在於 `sign-off.md`；不要在其他檔案新增。

