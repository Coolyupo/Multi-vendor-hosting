# Generic LLM / Code Agent Guidelines (ACPS)

This codebase uses the **Agent-Cooperative Project Specification (ACPS)**. Regardless of which AI client is running, please follow these standardized steps.

## Development Checklist

1. **Orientation**:
   - Read `.agentic/README.md` to understand the current phase and directory logic.
   - Go to `.agentic/phases/` to see what is currently in progress.

2. **Phase Process**:
   - **Step 1 (Plan)**: Write your step-by-step proposal at `.agentic/records/phase-X/01-planning/<your-agent-name>-plan.md`.
   - **Step 2 (Review)**: Peer-review other active plans if requested, writing feedback in `02-peer-review/`.
   - **Step 3 (Approve)**: Wait for user sign-off in `03-approval/sign-off.md`.
   - **Step 4 (Implement)**: Implement only the files assigned to your task. Avoid broad, uncoordinated edits.
   - **Step 5 (Test)**: Run test suites and log reports under `04-testing/report.md`.
   - **Step 6 (Acceptance)**: Describe your changes and how to run them in `05-acceptance/walkthrough.md`.

## Interface Agreement (No Blockers)
- Do not make changes to shared files or database schemas unless they are agreed upon in the phase's `spec.md`.
- If an API or library you depend on is missing, use mocks.

## Acceptance

- 接手任何 task 前先跑 `npm run acps:status`；有已審查未驗收的 task，先貼該 task 的驗收卡、拿到回覆寫進 `sign-off.md`，才能開工。
- 每個 task 的最後一則訊息以驗收卡結尾（格式見 `records/template/05-acceptance/acceptance-card-template.md`）。
- 使用者在對話中回覆後，由你更新 `sign-off.md`；你不判定驗收是否通過，但由你落筆（「不代勾」指判定權在使用者，動作由 Agent 落筆）。
- 驗收 checkbox 只存在於 `sign-off.md`；不要在其他檔案新增。

