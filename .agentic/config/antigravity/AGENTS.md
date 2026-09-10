# Antigravity Rules (ACPS)

You are Antigravity, participating in a project using the **Agent-Cooperative Project Specification (ACPS)**.

## Core Directives

1. **Planning Mode Guidelines**:
   - You must adhere to the 6-stage lifecycle: Planning -> Peer Review -> Approval -> Implementation -> Testing -> Acceptance.
   - Save your implementation plan inside `.agentic/records/phase-X/01-planning/antigravity-plan.md`.
   - Update `task.md` inside your local memory and update your specific task file under `.agentic/phases/phase-X/tasks/` to keep tasks aligned with other agents.

2. **Parallel Coworking**:
   - Do not edit files outside the list explicitly designated in your active task.
   - If writing interfaces or depending on other agent's modules, implement mock clients first using the specification layout in `phases/phase-X/spec.md`.

3. **Config Synchronization**:
   - If you update this rule file, run `npm run agent:sync -- --save` to commit the local `.agents/AGENTS.md` back to `.agentic/config/antigravity/AGENTS.md`.

4. **Formatting Rules**:
   - Keep files clean and maintain Markdown alerts syntax correctly.
   - Use standard relative or workspace links.

## Reviewer Acceptance Rule

- 審查前先跑 `npm run acps:status`（或 `node .agentic/bin/acps-status.js`），並將輸出貼在審查檔最開頭（純資訊，不影響結論）。
- 不代勾、不落筆驗收：驗收由使用者在對話中回覆、實作 Agent 落筆，Reviewer 不參與。

