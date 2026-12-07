# Test Report: [Agent Name] - [Task ID]

- **Agent**: [Agent Name]
- **Date**: [YYYY-MM-DD]
- **Track / Task**: [Maintenance / `task-MNNN`，或 Phase Track / `phase-X` `task-XXX`]
- **Git Baseline & Diff**: Base Commit `[git rev-parse --short HEAD]`；見下方變更檔案表與 `git diff`（區分工作區內他人未提交變更）
- **Evidence Source**: [Agent 實測，或使用者實機回報（註明環境與日期）]

---

## 📁 Changed Files Summary（對照 `git status` / `git diff`）

| 動作 | 檔案路徑 | 變更說明（若有並行未提交變更可附 SHA-256） |
| :--- | :--- | :--- |
| `MODIFY / NEW` | `path/to/file` | [說明] |

---

## 🧪 Testing Summary

- [ ] **Unit / Type / Lint Checks**
  - Working directory & Command: `[e.g., npm test / npm run lint]`
  - Exit code & Result: `[Pass/Fail counts]`
- [ ] **Integration Tests**
  - Working directory & Command: `[e.g., npm run test:integration]`
  - Exit code & Result: `[Details]`
- [ ] **Mock Verification（若適用）**
  - 符合核可契約／`spec.md`：`[Yes/No；註明 Mock 測試不等於實機整合或使用者驗收]`

## ⚠️ Unrun Checks & Limitations

[誠實列出未執行的檢查項目與原因、容器／模擬環境限制，並區分基線既有失敗與本次退化。嚴禁將推估值寫成實測數據。]

---

## 📊 Test Logs & Output
```text
[Paste actual terminal test output here]
```

---

三關與驗收狀態：見對應 `03-approval/sign-off.md` 的本 task 列。
