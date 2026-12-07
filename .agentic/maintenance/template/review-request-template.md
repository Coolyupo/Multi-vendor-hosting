# Code Review Request：task-MNNN — [名稱]

- 實作者：[Agent]
- Reviewer：[使用者已指派的另一位 Agent；未指派時僅列建議人選與理由]
- 指派依據：[sign-off 決策連結]
- Plan 版本：[版本與連結]
- 待審版本 / Git 基線：[Base Commit、`git status` 與 `git diff` 範圍（若有並行未提交變更請明確區分）]

先讀 `.agentic/README.md` 與 `.agentic/maintenance/README.md`。
本輪只做 code review，不改產品程式、task 或 `sign-off.md`，不代替使用者驗收。
執行 `npm run acps:status -- task-MNNN`，把結果作為審查背景；退出碼不自動決定 review 結論。

## 必讀

1. `.agentic/maintenance/tasks/task-MNNN-<slug>.md`
2. `.agentic/records/maintenance/task-MNNN/01-planning/<planner>-plan.md`
3. `.agentic/records/maintenance/task-MNNN/03-approval/sign-off.md`
4. `.agentic/records/maintenance/task-MNNN/04-testing/<implementer>-report.md`
5. 實際程式差異與測試（請搭配 `git diff` 核對）：[逐一列檔案]
6. 複審（若適用）：[前輪 review、Author Response、修正差異與覆測證據]

## 審查重點

- 是否符合核可 task / plan、既有契約與驗收條件。
- 是否遵守 Target Files、保留其他人的變更（與 `git status` / `git diff` 一致）。
- 正確性、邊界 / 失敗處理、退化風險、必要安全檢查與可維護性。
- 測試是否覆蓋風險、有實測證據，mock 與實機結果是否分開說明。
- 本 task 特有風險：[列出]

## 產出

使用 `.agentic/records/template/02-peer-review/review-template.md`，寫入本 task 的
`02-peer-review/<reviewer>-review.md`（複審用 `-round-N`）。
Finding 附 `path:line`、問題、影響與建議，分 Major / Minor。
結論僅選 `APPROVED` 或 `REQUEST_CHANGES`；未解 Major 不得 APPROVED。
審查檔與 review request 末行固定放 `<!-- review complete -->` 作為定稿標記。

<!-- review complete -->
