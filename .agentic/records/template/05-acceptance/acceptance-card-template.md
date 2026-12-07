# 驗收卡範本（實作 Agent 貼給使用者用）

- **Maintenance Track**：存入 `.agentic/records/maintenance/task-MNNN/05-acceptance/acceptance-card.md`，對應同 task 的 `03-approval/sign-off.md`。
- **Phase Track**：存入 `.agentic/records/phase-X/05-acceptance/cards-task-XXX.md`（或 `acceptance-card.md`），對應該 Phase 的 `03-approval/sign-off.md`。

獨立 Reviewer 給出 `APPROVED` 之後，實作 Agent 的**最後一則訊息**必須以下方驗收卡結尾。
使用者只做兩件事：依步驟實機確認、在對話回一句話。**勾選由實作 Agent 寫入 `03-approval/sign-off.md`**，使用者不需要手動開啟或編輯任何 Markdown。

驗收卡內容與 `05-acceptance/walkthrough.md` 的「手動驗收步驟」為**同一套邏輯**：`walkthrough.md` 是完整版（含背景、磁碟／資料庫檢查細節與已知限制），驗收卡則是精簡摘要。

---

```text
── 驗收卡 <task-MNNN 或 task-XXX> ──────────────
版本：<Git Base Commit + 本次交付差異 / 卡片版本 v1>
前置：<一行：如何啟動服務、開啟哪個網址或執行哪個入口>
請逐條確認：
1. <做什麼動作> → 應該看到 <什麼可觀察結果>
2. <做什麼動作> → 應該看到 <什麼可觀察結果>
3. <做什麼動作> → 應該看到 <什麼可觀察結果>
回覆範例：「<task-ID> ok」／「<task-ID> 第 2 條不對：<你實際看到的現象>」
──────────────────────────────────────────
```

## 規則

- **每條必須是「動作 → 可觀察的結果」**。「確認功能正常」不算有效條目，因為無法明確判定通過與否。
- **控制在 3～5 條**。超過代表 task 切得太大，或同類步驟應合併。
- **包含磁碟／資料庫副作用**：若功能會產生備份檔、匯出檔、設定檔或遷移紀錄，必須列為可觀察檢查項，不能只看前端畫面。
- **已知限制不放進驗收卡**：已知限制請寫在 `walkthrough.md` 的「Known Limitations」，驗收卡只列本次承諾達成的驗收條件（AC）。
- 自動測試通過、Reviewer `APPROVED`、部分條目通過或使用者尚未回覆，皆**不等於**整體實機驗收通過。

## 使用者回覆之後的處理

| 使用者回覆 | 實作 Agent 動作 |
| :--- | :--- |
| 整張卡實機全部 ok | 在 `sign-off.md` 決策表寫入使用者原話、日期與卡片版本，勾選 `[x] USER VERIFIED`；確認 `APPROVED` 與 `REVIEWED` 皆有效後補上 `· **DONE**`（Maintenance task 設為 `CLOSED`） |
| 有任一條不 ok | 記進任務檔 `Blockers & Notes`，狀態設為 `CHANGES_REQUESTED`；修正程式後**清除當前 `REVIEWED` / `USER VERIFIED` / `DONE`**，重新測試並送獨立複審通過後，**重貼整張新驗收卡** |
| 只回報自動測試或部分條目通過 | 據實記錄已確認部分，維持 `AWAITING_ACCEPTANCE`；不得當作完整實機驗收 |
| 尚未回覆 | 維持 `AWAITING_ACCEPTANCE`，不催促、不代勾。`npm run acps:status` 會列出提醒，但不阻擋無相依且已核可的其他 task |

## 通用範例（`task-M001`）

```text
── 驗收卡 task-M001 ──────────────────────────
版本：base 7c4a19e + task-M001 diff（卡片 v1）
前置：執行 npm run dev；瀏覽器開啟 http://localhost:3000/settings
請逐條確認：
1. 將「匯出檔名前綴」清空後點擊「儲存」→ 按鈕下方顯示紅色提示「前綴不可為空」，且未送出請求
2. 輸入「report-2026」並點擊「儲存」→ 右上角顯示「設定已更新」，重新整理頁面後欄位仍維持「report-2026」
3. 檢查專案目錄下 data/backups/ → 新增一份 settings.<timestamp>.bak.json 備份檔，內容為修改前的舊設定
4. 點擊「還原上一次設定」→ 欄位恢復為舊值，且設定檔內容與備份一致
回覆範例：「task-M001 ok」／「task-M001 第 3 條不對：data/backups/ 沒有產生 .bak.json」
──────────────────────────────────────────
```
