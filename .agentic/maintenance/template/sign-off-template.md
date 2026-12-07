# User Sign-Off：task-MNNN — [名稱]

- Track：Maintenance
- Task：[任務檔連結]
- 目前狀態：PLANNING
- Plan 版本 / 連結：[v1 / 連結]
- 執行 Agent：待使用者指派
- Reviewer Agent：待使用者指派
- 交付版本 / Git 基線：尚未實作（實作後填 Base Commit 與 `git diff` / 變更檔案清單）
- 驗收卡版本 / 連結：尚未交付

## 目前版本的三關狀態（唯一 checkbox 來源）

| Task ID | 名稱 | 執行 Agent | Plan | Status |
| :-- | :-- | :-- | :-- | :-- |
| `task-MNNN` | [名稱] | 待指派 | [plan 連結] | [ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED |

`APPROVED`：使用者核可所列 plan 且指派執行 Agent。
`REVIEWED`：另一位未參與實作的 Agent 對目前交付版本給出 code review APPROVED。
`USER VERIFIED`：使用者明確回覆所列版本的完整驗收卡實機通過。
全部有依據才在 Status 最後加 `· **DONE**`，目前狀態設為 `CLOSED`。

## 決策與證據紀錄（追加，不覆寫歷史）

| 日期 | 類型 / 適用版本 | 使用者原話或 Reviewer 結論 / 證據連結 | 登記 Agent |
| :-- | :-- | :-- | :-- |
| [YYYY-MM-DD] | 建 task / plan v1 | [需求來源；Base Commit `<hash>`；不代表核可實作] | [Planner] |

記錄核可、指派、review、驗收回覆、範圍變更、關卡失效與重開 / 結案。
未收到決策不要假定通過；對話中已明確給出的核可據實補登即可，不要求重複確認。
