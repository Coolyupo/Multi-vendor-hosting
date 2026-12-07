# Review Request 範本（Phase Track 呼叫獨立 Reviewer Agent 用）

> **適用範圍**：階段性開發期（Phase Track）。常態維護期（Maintenance Track）請改用 `.agentic/maintenance/template/review-request-template.md`。

實作 Agent 完成實作與測試後，複製本範本至 `.agentic/records/phase-X/02-peer-review/review-request-task-XXX.md`，填妥待審版本 Git 基線、必讀檔案與審查重點，並確保末行保留 `<!-- review complete -->`。Reviewer 必須是由使用者指派、**未參與本 task 實作的另一位 Agent**。

---

- **Phase / Task**：`phase-X` / `task-XXX`
- **實作者**：`<Author Agent>`
- **Reviewer**：`<使用者指派之 Reviewer Agent；未指派時列建議人選與理由>`
- **核可 Plan 版本**：`<v1 連結>`
- **待審 Git 基線與差異**：`Base Commit <hash>`；以 `git status` 與 `git diff` 核對變更（若有並行未提交檔案請明確區分）

```text
你是本任務的獨立 Code Reviewer（<Reviewer Agent>）。請先讀你的規則檔與 .agentic/README.md；
本輪你的角色僅限 Code Review，請勿修改任何產品程式碼、任務檔或 sign-off.md。

【先跑狀態檢查】
執行 `npm run acps:status -- phase-X`（或 `node .agentic/bin/acps-status.js phase-X`），
將輸出放在審查檔最上方作為背景參考（退出碼不直接決定審查結論）。

【必讀（依序）】
1. .agentic/phases/phase-X/spec.md（介面契約與檔案邊界）
2. .agentic/phases/phase-X/tasks/task-XXX-*.md（任務範圍與進度）
3. .agentic/records/phase-X/01-planning/<author>-plan-task-XXX.md（使用者核可之 Plan）
4. .agentic/records/phase-X/03-approval/sign-off.md（核可與指派依據）
5. .agentic/records/phase-X/04-testing/<author>-report-task-XXX.md（實測報告）
6. 實際變更檔案與測試（請執行 `git diff` 逐行核對）：<檔案清單>

【審查重點】
- 契約與計畫符合度：API 簽章、資料結構、行為是否與 spec.md 及核可 Plan 一致
- 模組邊界與 Git 乾淨度：是否僅修改核可之 Target Files，並保留他人未提交變更
- 正確性、邊界條件與退化風險：<本任務特有風險點>
- 安全性：機密不進日誌／明文、輸入驗證、路徑與子行程參數安全
- 測試證據：關鍵路徑是否有實測數據，Mock 與實機限制是否誠實標註

【輸出要求】
依 .agentic/records/template/02-peer-review/review-template.md 寫入
.agentic/records/phase-X/02-peer-review/<reviewer>-review-task-XXX.md（複審加 -round-N）。
每條問題須附 `path:line`、問題描述、影響與建議修法，區分 Major（阻擋）與 Minor。
Verdict 僅限 APPROVED 或 REQUEST_CHANGES（有未解 Major 不得 APPROVED）。
檔案末行請務必放上 `<!-- review complete -->` 定稿標記；切勿代勾 sign-off.md。
```

<!-- review complete -->
