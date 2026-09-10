# Grok Build Environment Guidelines (ACPS)

This project follows the **Agent-Cooperative Project Specification (ACPS)**. Grok is a first-class coding agent here, alongside Claude, Codex, Antigravity, and Kiro.

Grok auto-loads repository instruction files named `AGENTS.md` / `Agents.md` and every `*.md` file under `.grok/rules/`. Keep this file and `.grok/rules/GROK.md` aligned. If the activated root `GROK.md` changes, run `npm run agent:sync -- --save`.

## Build and Test Commands

- **Agent Sync**: `npm run agent:sync -- --agent grok`
- **Save config back**: `npm run agent:sync -- --save`
- **Project test command**: `npm test` (replace the placeholder when an application phase defines real tests)

## Development Flow

1. Read `.agentic/README.md`, the active phase spec, and the assigned task before changing project code.
2. Create a plan in `.agentic/records/phase-X/01-planning/grok-plan.md` and self-review it against the phase contract.
3. Wait for user sign-off in `.agentic/records/phase-X/03-approval/sign-off.md` before implementation.
4. Modify only files allocated to the assigned task and maintain its checklist.
5. Run relevant tests, record results in `04-testing/report.md`, and prepare `05-acceptance/walkthrough.md`.

## Parallel Development

- Treat the active phase `spec.md` as the contract for shared APIs, types, schemas, and mocks.
- Use contract-compatible mocks for unfinished dependencies rather than changing another task's files.
- Do not overwrite another agent's root configuration except through `npm run agent:sync -- --agent grok`.

## Self-Review Checklist

- [ ] Plan stays within assigned file boundaries
- [ ] Interfaces and mocks match the phase spec
- [ ] No overlapping edits with other agents
- [ ] No secrets or local session files are included

## Acceptance

- 接手任何 task 前先跑 `npm run acps:status`；有已審查未驗收的 task，先貼該 task 的驗收卡、拿到回覆寫進 `sign-off.md`，才能開工。
- 每個 task 的最後一則訊息以驗收卡結尾（格式見 `records/template/05-acceptance/acceptance-card-template.md`）。
- 使用者在對話中回覆後，由你更新 `sign-off.md`；你不判定驗收是否通過，但由你落筆（「不代勾」指判定權在使用者，動作由 Agent 落筆）。
- 驗收 checkbox 只存在於 `sign-off.md`；不要在其他檔案新增。

