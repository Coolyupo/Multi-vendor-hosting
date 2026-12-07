# User Sign-Off: Phase [X]

> **適用範圍**：階段性開發期（Phase Track）。常態維護期（Maintenance Track）每個任務獨立一份 sign-off，請改用 `.agentic/maintenance/template/sign-off-template.md`。

- **Date**: `[YYYY-MM-DD]`
- **Phase**: `[phase-X-slug]`
- **Phase Opening Git Baseline**: `[git rev-parse HEAD]`（新 Phase 開工前已提醒使用者完成 `git commit` 鎖定回退點）

---

## 🚦 Approval & Three-Gate Status（唯一 checkbox 來源）

> [!NOTE]
> 本表每一列是該 task 三關卡狀態的唯一事實來源；其他檔案只能指向這裡，不得另設三關 checkbox。
> `Status` 欄格式由 `acps-status.js` 判讀，請固定為：`[ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED`，三關全部通過後才可在列尾加上 `· **DONE**`。
> 若審查後又修改產品程式碼或擴大範圍，必須清除受影響的勾選並於下方決策紀錄說明原因。

| Task ID | Component Name | Assigned Agent | Plan File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | [Name] | [Agent Name] | [plan v1 Link] | [ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED |
| `task-002` | [Name] | [Agent Name] | [plan v1 Link] | [ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED |

---

## 📜 決策與證據紀錄（只追加，不覆寫歷史）

| 日期 | Task / 版本 | 決策或證據摘要（使用者原話、Reviewer 結論連結、Git 基線） | 登記 Agent |
| :--- | :--- | :--- | :--- |
| `[YYYY-MM-DD]` | `Phase 開工基線` | 確認工作區已 `git commit`（Base Commit `<hash>`），建立 Phase 初始紀錄（不代表核可實作） | `[Agent]` |
