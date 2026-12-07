# Walkthrough & Acceptance: [Agent Name] - [Task ID]

- **Agent**: [Agent Name]
- **Date**: [YYYY-MM-DD]
- **Track / Task**: [Maintenance / `task-MNNN`，或 Phase Track / `phase-X` `task-XXX`]
- **Delivery Git Baseline & Card Version**: [Base Commit `<hash>` + reviewed diff；Acceptance Card `v1`]

---

## 🚀 Accomplishments & Changes
Summarize what was completed and how it satisfies the approved plan.

### Modified Files
- [file_name](file:///path/to/file)
- [another_file](file:///path/to/another_file)

---

## 📺 Demonstration & Media（選填）
Embed screenshots, GIFs, or terminal/log outputs to illustrate UI or backend behavior.

---

## ⚙️ 手動驗收步驟（How to Manually Verify）
> 每條請寫成「動作 → 應該看到什麼（含磁碟／資料庫副作用）」。本段是完整版說明，`acceptance-card.md` 則是本段的精簡摘要，兩者步驟須一致。

1. 執行 `npm install` 與 `npm run dev`
2. 開啟 `http://localhost:3000`
3. 執行「[動作]」→ 應該看到「[預期畫面與磁碟／資料變化]」

---

## ⚠️ Known Limitations
[列出未涵蓋環境、已知限制，以及經使用者同意延後至後續 task / backlog 的事項與連結。]

## 🏁 User Acceptance Record
- **Status**: [Awaiting user real-machine acceptance / Changes requested / Accepted]
- **Acceptance Card**: [Link to `acceptance-card.md`]
- **Sign-Off（唯一三關 checkbox 來源）**: [Link to `../03-approval/sign-off.md`]

使用者回覆實機驗收結果後，請將原話、日期與卡片版本登記於 `sign-off.md`；本文件不單獨作為結案依據。
