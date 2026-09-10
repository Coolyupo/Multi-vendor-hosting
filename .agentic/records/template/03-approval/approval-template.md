# User Sign-Off: Phase [X]

Date: [YYYY-MM-DD]
Phase: [Phase ID/Name]

---

## 🚦 Approval Decisions

> [!NOTE]
> 這一列是該 task 驗收狀態的唯一真相；其他檔案只能指向這裡。
> Status 欄格式由 `acps-status.js` 判讀，請固定為：`[ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED`，全部完成後在列尾補 `· **DONE**`。
> 勾選寫法：
> - 審查通過：`[x] **REVIEWED（審查結論，如 Gemini APPROVED，0 Major）**`
> - 使用者驗收：`[x] **USER VERIFIED <YYYY-MM-DD>**`

| Task ID | Component Name | Assigned Agent | Plan File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | [Name] | [Agent Name] | [Link] | [ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED |
| `task-002` | [Name] | [Agent Name] | [Link] | [ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED |

---

## ✍️ User Feedback & Special Instructions

> [!IMPORTANT]
> User direction, architectural constraints, or changes to requirements to be followed during implementation:
> E.g., "Make sure database schema uses snake_case, and UI should support dark mode."

---

## 🏁 Final Authorization
- [ ] **AUTHORIZED TO PROCEED**: All approved agents may start implementation.
- [ ] **PENDING REVISION**: Agents must revise plans based on feedback.
