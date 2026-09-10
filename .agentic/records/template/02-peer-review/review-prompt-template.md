# Peer Review Prompt 範本（呼叫 Reviewer Agent 使用）

請作為 Reviewer Agent，依據以下規格審查實作 Agent 的計畫或產出。

---

## 必讀與前置動作

1. **先跑閘門檢查**：執行 `node .agentic/bin/acps-status.js`，並將終端機輸出完整貼在審查檔最上方（此為純資訊參考，不影響審查結論）。
2. **閱讀規格合約**：仔細閱讀所屬 Phase 的 `spec.md`（資料型態、API 規範、檔案邊界）。
3. **閱讀待審計畫**：閱讀實作 Agent 產出的 `.agentic/records/phase-X/01-planning/<agent>-plan.md`。

---

## 審查重點

- **介面合約一致性**：是否嚴格符合 `spec.md` 定義的介面與型態？
- **模組邊界**：修改的檔案是否局限在該 task 被分配的檔案？是否有跨 task 衝突？
- **平行阻礙**：若依賴其他模組，是否正確使用 Mock，避免阻塞其他 Agent？
- **測試覆蓋**：計畫中的測試項目是否充分？

---

## 輸出要求

- 將審查報告寫入 `.agentic/records/phase-X/02-peer-review/<reviewer>-review-on-<author>.md`（使用 `review-template.md` 格式）。
- Verdict 只給 `APPROVED` 或 `REQUEST_CHANGES`。
- **使用者驗收欄不要代勾**：驗收由使用者在對話中回覆、實作 Agent 落筆，Reviewer 不參與。
