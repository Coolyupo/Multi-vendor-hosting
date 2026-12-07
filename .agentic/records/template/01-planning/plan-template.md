# Implementation Plan: [Agent Name] - [Task ID/Name]

> **適用範圍**：階段性開發期（Phase Track）。常態維護期（Maintenance Track）任務請改用 `.agentic/maintenance/template/plan-template.md`。

Drafted by: [Agent Name]
Date / Version: [YYYY-MM-DD] / v1
Phase / Task: [phase-X] / [task-NNN]
Git Baseline: `[git rev-parse --short HEAD]`（記錄 `git status` 現況；若為新 Phase 首個任務且工作區有未提交落差，請先提醒使用者 `git commit`）

---

## 🎯 Goal Summary
Provide a brief summary of what this plan aims to implement and observable acceptance criteria.

## 🛠️ Architecture & Target Files
List the precise files to modify or create (shared files allow only one active writer at a time):
- `[NEW] /path/to/new_file`
- `[MODIFY] /path/to/file`

## 🔗 Interface & Mock Strategy
Explain how you will adhere to interface contracts and what Mocks you will create to avoid blocking other agents.
- **Contract Reference**: [Link to `phases/phase-X/spec.md`]
- **Mocks to write**: [List the Mock components]

## 📝 Detailed Step-by-Step Execution Plan
1. [ ] Step 1
2. [ ] Step 2

## 🧪 Verification & Rollback Plan
- **Automated Tests**: Commands to run (e.g. `npm test`, linter, typecheck)
- **Acceptance Card Draft**:
  1. `[Action]` → `[Observable expected result]`
  2. `[Action]` → `[Observable expected result]`
- **Rollback Strategy**: How to revert safely against the Git baseline if needed.

## ❓ Open Decisions for User
- Pending questions: [None / list items]
- Suggested Implementer / Reviewer: [Optional nomination; user decides]

核可與指派統一登記於 `../03-approval/sign-off.md`；未獲核可與指派前不得修改產品程式碼。

<!-- planning complete -->
