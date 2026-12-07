---
name: "acps-session"
description: "ACPS（Agent-Cooperative Project Specification）跨廠牌多 Agent 協作開工程序（支援 Phase Track 階段開發與 Maintenance Track 常態維護）：當使用者提到「依照 ACPS 規範」、提新需求／修 bug、開啟新 Phase、提及 ACPS／.agentic／phase-X／maintenance／backlog／task-NNN／task-MNNN，或要求規劃、實作、獨立 Code Review、驗收卡、登記 sign-off 時優先讀取。"
---

# ACPS 跨 Agent 協作開工程序（Phase Track & Maintenance Track）

本專案採用 **ACPS（Agent-Cooperative Project Specification）**，允許多位 AI Coding Agent（Claude、Antigravity / Gemini、Codex、Grok、Kiro 等）在同一份程式碼庫上協同作業；**使用者是唯一的規劃核可者、角色指派者與實機驗收者**。

`.agentic/` 下的檔案與 **Git 版本歷史** 是所有 Agent 共用的記憶：誰核可了哪一版計畫、誰被指派實作、變更基於哪個 Git commit、哪個 task 審過但尚未驗收。多 Agent 協作最常見的事故皆源於「沒讀完現況就動手」或「讀到他人寫一半的草稿就下結論」，因此**先查 Git 與紀錄、貼出開工確認、在關卡停下來等使用者**，永遠比做得快更重要。

---

## 0. 雙軌模式概覽（Phase Track → Maintenance Track）

1. **Phase Track（階段性開發軌：`phase-0-mvp`、`phase-1-...`）**
   - 適用於專案初期建置或大型架構里程碑，以 `.agentic/phases/phase-X/spec.md` 定義共用介面、型別、檔案邊界與 Mock 契約，支援多任務並行開發。
   - 每個 Phase 共用一份 `.agentic/records/phase-X/03-approval/sign-off.md`（一列對應一個 `task-NNN`）。
2. **Maintenance Track（常態維護軌：`maintenance`）**
   - 當階段性開發（`phase-0` ~ `phase-N`）完成後進入常態功能增修與錯誤修正期（或使用者宣告切換至 Maintenance Track）。
   - 新需求一律使用 `task-M001`、`task-M002`… 持續遞增編號，**不再開立新編號 Phase、不寫新 Phase SPEC、不排 wave**（「Maintenance」「Maintaince」「Maintenance Phase」「維護期」均指本軌，路徑統一為 `maintenance`）。
   - 每個任務獨立擁有 `.agentic/records/maintenance/task-MNNN/` 與專屬 `03-approval/sign-off.md`（單一任務單一列）。

---

## 1. 開工讀檔與 Git 檢查順序

每次接手任務或收到需求，請依序執行，完成前不得修改產品程式碼：

1. **檢查 Git 基線（強制參照 Git）**：
   - 執行 `git rev-parse --short HEAD` 與 `git status`（必要時搭配 `git diff --stat`）確認目前所在分支、最新 commit 與工作區未提交檔案。
   - **【新 Phase／軌道切換開工前 Commit 提醒】**：若本次為**啟動全新 Phase**（例如準備開始 `phase-0-mvp`、`phase-1-...`）或**剛完成階段開發準備切換進入 `Maintenance Track`**，而 `git status` 顯示仍有上一階段未提交變更（或尚未為新階段建立乾淨基準 commit），**必須先停下來提醒使用者執行 `git commit`**，確保版本零落差、隨時可安全回退（Clean Rollback Baseline）。
2. **閱讀核心規範**：
   - `.agentic/README.md`（雙軌總覽）
   - 若屬常態維護任務（或專案已進入維護期）：必讀 `.agentic/maintenance/README.md`（現行流程共同規範）
   - 當前 Agent 的規則檔（工作區已掛載的 `CLAUDE.md` / `.agents/AGENTS.md` / `AGENTS.md` / `GROK.md` / `KIRO.md` / `INSTRUCTIONS.md`，或 `.agentic/config/<agent>/`）
3. **判斷所屬 Track 與讀取任務上下文**：
   - **Maintenance Track**（使用者提常態新需求、指名 `task-MNNN`，或專案已處於維護期）：
     - 新需求：先搜尋 `maintenance/tasks/`、`records/maintenance/` 與 `records/maintenance-backlog.md` 是否已有相同項目；有則續辦原 task，不重複建單。
     - 既有 task：依序讀 `maintenance/tasks/task-MNNN-<slug>.md` → `records/maintenance/task-MNNN/03-approval/sign-off.md`（**整份**，含決策紀錄表）→ 已核可版本的 plan → 當前角色所需的最新紀錄。
   - **Phase Track**（專案處於 `phase-X` 開發期，或使用者指名辦理／續辦 `phase-X` 下的 `task-NNN`）：
     - 依序讀 `phases/phase-X/spec.md` → `phases/phase-X/tasks/task-NNN-*.md` → `records/phase-X/03-approval/sign-off.md` → 該 task 已核可的 plan 與最新紀錄。
4. **執行狀態檢查 CLI**：
   - 執行 `npm run acps:status`（預設查 Maintenance）、`npm run acps:status -- task-MNNN` 或 `npm run acps:status -- phase-X`（亦可直接跑 `node .agentic/bin/acps-status.js [scope]`）。
   - **退出碼解讀**：`0` 為目前範圍內無「已審未驗收」項目（不代表所有 task 已結案）；`1` 為有 task 正等待使用者實機驗收（屬提醒性質，不阻擋無相依的其他已核可 task）；`2` 為紀錄缺失或關卡不一致，必須於開工確認中回報。

> **嚴禁誤讀半成品**：不要去讀使用者未交辦給你的其他 Agent 正在撰寫的 plan、審查檔或測試報告。檔案末行沒有 `<!-- planning complete -->` 或 `<!-- review complete -->` 的，一律視為**未完成草稿**，不得引用或據以審查。

---

## 2. 規則優先序與雙軌差異對照

### 規則優先序
1. 使用者在本次對話中的明確指示與裁示
2. 該 task 對應的 `03-approval/sign-off.md` 決策紀錄，以及現行軌道規範（`maintenance/README.md` 或 `.agentic/README.md`）
3. 該 task 的任務檔與**經使用者核可版本**的 plan
4. Phase `spec.md`（在 Phase Track 為強制共用契約；在 Maintenance Track 作為既有相容性基準，契約增量寫於核可 plan）
5. 各 Agent 設定檔與 `template/` 範本

### Phase Track 與 Maintenance Track 關鍵對照

| 項目 | Phase Track（階段性開發） | Maintenance Track（常態維護） |
| :-- | :-- | :-- |
| **任務編號** | `task-001`、`task-101`…，隸屬特定 `phase-X` | `task-M001` 起持續遞增（至少三位數），不重用、不編 Phase／wave |
| **介面契約來源** | `phases/phase-X/spec.md` 統一預先定義 | 不另開 Phase SPEC；既有 `spec.md` 作相容依據，增量寫進 task 與核可 plan |
| **Sign-off 粒度** | 整個 Phase 共用一份 `records/phase-X/03-approval/sign-off.md`（多列） | **每個 task 獨立一份** `records/maintenance/task-MNNN/03-approval/sign-off.md`（單列） |
| **紀錄檔命名** | 檔名帶 task 號：`<prefix>-plan-task-001.md` | 目錄已是 `task-MNNN`，檔名不帶號：`01-planning/<prefix>-plan.md` |
| **開工前提** | 新 Phase 前先提醒使用者 `git commit`；plan 經使用者核可＋指派執行者 | **plan 核可 ＋ 指派執行 Agent** 兩者齊備才開工（只核可未指派為 `AWAITING_ASSIGNMENT`） |
| **Sign-off 建立時機** | Phase 初始化時建立（未核可均保持 `[ ]`） | **建 task 時同步建立** plan 與未勾選的 `sign-off.md` |
| **關卡與結案標記** | 三關齊全於列尾加 `· **DONE**` | 三關齊全於列尾加 `· **DONE**`，並將 task 與 sign-off 設為 `CLOSED` |

---

## 3. 判斷本輪角色（一輪只擔任一個角色）

- 使用者提新需求、「幫我開 task」「規劃一下」「處理 backlog M1」→ **Planning Agent**（§5）
- 使用者說「plan ok」「核可，由你實作」「開始做 task-MNNN / task-NNN」→ 確認已有核可＋指派你後擔任 **執行 Agent**（§6）
- 使用者說「請 review / 審查 / 複審 task-MNNN」→ **Independent Reviewer**（§7）
- 使用者回覆驗收卡結果 → 由該 task 的 **執行 Agent**（或使用者指定接手者）登記驗收結果（§6 H）
- 角色或適用 task 不明確時，先向使用者確認，不要猜測。

**獨立審查硬規則**：同一個 task 的 Reviewer **必須是未參與該 task 實作的另一位 Agent**。若你曾參與該 task 程式碼撰寫或修改，不得審查該 task（換角色名稱自審無效），應主動告知使用者改派其他 Agent。

---

## 4. ACPS 開工確認（動手前先貼在對話中）

讀完規範與 Git 現況、確認角色後，先在對話輸出以下區塊再開始執行本輪工作：

```text
── ACPS 開工確認 ──────────────────────
Track：Maintenance（或 Phase Track：phase-X）
Task／角色：task-MNNN（新需求寫「新建，預計 task-MNNN」）／Planning Agent（或 執行 Agent、Reviewer）
Git 基線：<branch @ short-commit>（git status 乾淨／若有未提交檔案列出摘要；新 Phase 開工前若未 commit 請在此提醒使用者）
目前狀態：<task Status，例如 AWAITING_PLAN_APPROVAL>
sign-off 現況：[ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED（照抄該列；新 task 寫「尚未建立」）
核可 plan 版本／執行 Agent／Reviewer：<v1／待指派／待指派>
acps-status：<scope、摘要、退出碼>
相關決策：<sign-off 決策表或 backlog 中與本輪相關的使用者裁示>
writer 邊界：<本輪預計讀寫的檔案；共用檔目前是否有其他 writer>
這一輪會做：<…>
這一輪不做：<…>
停點：<做到哪裡會停下來等使用者>
──────────────────────────────────────
```

若發現新 Phase 尚未 `git commit`、task 尚未指派執行者、待審版本與 `git diff` 對不上、或 `acps-status` 回傳 `2`，**必須在此直接點出並列出待使用者決定的事項**，不得自行跳關。

---

## 5. Planning Agent 作業程序（接收需求與規劃）

1. **配號與查重**：
   - Maintenance Track：檢查 `maintenance/tasks/` 與 `records/maintenance/` 既有 `task-MNNN`，取最大值 +1（`task-M001` 起）。撞號時僅修正尚未核可的新單。
   - Phase Track：依 `phases/phase-X/spec.md` 分配之 `task-NNN` 建立任務與規劃（若是開啟全新 Phase，先提醒使用者執行 `git commit` 鎖定上一階段基線）。
2. **需求與驗收條件整理**：
   - 記錄使用者原話與日期、問題現況／重現方式、預期結果、範圍與不包含項目、可觀察的驗收條件（AC1、AC2…）。
   - 若源自 `records/maintenance-backlog.md`，保留原條目並回填新 task 連結。
3. **唯讀調查與 Git 基線確認**：
   - 透過程式碼閱讀、`git log`、`git status`、`git diff` 盤點 `Target Files`、共用檔相依性、既有契約、風險與回復方式。可做唯讀調查或非破壞性的基線重現驗證，**嚴禁提前修改產品程式碼**。
4. **建立規劃檔案**：
   - **Maintenance Track**（使用 `.agentic/maintenance/template/` 建立三份檔案）：
     - `maintenance/tasks/task-MNNN-<slug>.md`（末行 `<!-- planning complete -->`）
     - `records/maintenance/task-MNNN/01-planning/<prefix>-plan.md`（標註 `v1`、含驗收卡草案與待決事項，末行 `<!-- planning complete -->`）
     - `records/maintenance/task-MNNN/03-approval/sign-off.md`（三關**全部未勾選**，決策表記「建 task / plan v1 — Base Commit `<hash>`；不代表核可實作」）
   - **Phase Track**：建立或更新 `phases/phase-X/tasks/task-NNN-<slug>.md` 與 `records/phase-X/01-planning/<prefix>-plan-task-NNN.md`（末行 `<!-- planning complete -->`），並在 Phase `sign-off.md` 確認有該 task 未勾選列。
5. **交付審閱並停下**：
   - 將狀態設為 `AWAITING_PLAN_APPROVAL`，在對話中提供範圍摘要、Target Files、驗收條件、待決事項，請使用者**核可 plan 並指派執行 Agent**，然後**停下等待**。
   - Plan 僅由使用者審閱；若使用者要求調整，回到 `PLANNING` 將版本 +1 並記錄差異後重新送審。

---

## 6. 執行 Agent 作業程序（實作、測試、送審與驗收）

檔名前綴請保持一致（例如 `claude-`、`antigravity-`、`gemini-`、`codex-`、`grok-`、`kiro-`）。每個階段結束均有明確停點：

- **A. 確認開工授權**
  - 必須同時具備：**使用者對特定版本 plan 的核可** ＋ **執行 Agent 指派**（僅核可未指派為 `AWAITING_ASSIGNMENT`）。對話中已明確給出的核可／指派直接補登即可，不重複詢問；但「請幫我建 task 並寫 plan」不等於核可實作。
- **B. 登記核可與接手 Git 基線**
  - 在 `sign-off.md` 決策表追加核可日期、適用 plan 版本、使用者原話／摘要與指派人選，勾選 `[x] APPROVED`。
  - 任務狀態改為 `IN_PROGRESS`，記錄當前 `git rev-parse HEAD` 與 `git status`（若工作區有其他並行任務未提交檔案，記錄變更前目標檔雜湊或快照以精確區分）。
- **C. 邊界內實作**
  - 只修改核可的 `Target Files`；共用檔同時間僅限一位 writer。相依模組未完成時依契約建立 Mock。
  - 核可範圍內的細節修正不需重審 plan；但若需**擴大需求、新增 Target Files、變更 API／Schema 或修改驗收條件**，必須先更新 plan（版本 +1）、清除 `sign-off.md` 當前三關勾選與 `DONE`、設回 `AWAITING_PLAN_APPROVAL` 並停下等使用者重新核可（舊版決策紀錄保留不刪）。
- **D. 執行測試與產出報告**
  - 依專案／受影響子專案文件執行測試、型別檢查、Linter 與建置（根目錄預設空殼 `npm test` 不算產品驗證；ACPS 工具本身可用 `npm run acps:test` 驗證）。若環境無法執行，請使用者協助執行並註明「使用者實機回報」。
  - 撰寫 `04-testing/<prefix>-report*.md`：詳列工作目錄、命令、Exit Code、`git diff` 變更檔清單、實測結果與未測限制（Mock／容器測試須與實機結果明確區分）。
- **E. 提交獨立 Code Review → 停**
  - 撰寫 `02-peer-review/review-request*.md`（含 Reviewer、指派依據、plan 版本、Git Base Commit 與 `git diff` 範圍、必讀清單與風險點），末行加上 `<!-- review complete -->`。
  - 狀態設為 `AWAITING_REVIEW`；若尚未指派 Reviewer 請提名並請使用者指派。**停下等待審查。**
- **F. 處理審查意見（若 `REQUEST_CHANGES`）**
  - 狀態設為 `CHANGES_REQUESTED`，依意見修正並重新測試，於測試報告或回覆段落逐條說明處置（不竄改 Reviewer 原文），再交獨立 Reviewer 複審。有未解 `Major` 不得登記 `REVIEWED`。
- **G. Review `APPROVED` → 交付驗收卡 → 停**
  - 核對 `APPROVED` 審查對應的 `git diff`／檔案版本與目前工作區交付版本完全一致，於 `sign-off.md` 勾選 `[x] REVIEWED` 並追加決策紀錄。
  - 產出 `05-acceptance/acceptance-card.md` 與 `05-acceptance/walkthrough.md`，在對話最後貼出 **3～5 條「動作 → 可觀察結果」驗收卡**，狀態設為 `AWAITING_ACCEPTANCE`。**停下等待使用者實機驗收。**
- **H. 登記使用者驗收與結案**
  - 使用者明確回覆整張驗收卡通過 → 在 `sign-off.md` 決策表記錄原話、日期與卡片版本，勾選 `[x] USER VERIFIED`；確認三關皆有效後於狀態尾端加上 `· **DONE**`，狀態設為 `CLOSED`，補齊任務檔「結案紀錄」、釋放共用檔 writer（若源自 backlog 則回填結案狀態），並可提醒使用者進行 `git commit` 保存結案版本。
  - 若任一條驗收未通過 → 記入任務檔 `Blockers & Notes`，狀態設為 `CHANGES_REQUESTED`；修正程式碼後**必須清除當前 `REVIEWED`、`USER VERIFIED` 與 `DONE`**，重新測試並經獨立複審通過後，**重貼整張新驗收卡**。
- **I. 審查後變更失效規則**
  - 獲得 `REVIEWED` 後只要又修改了產品程式碼或測試，原 `REVIEWED` 立即失效（保留舊審查檔，清除 `sign-off.md` 的 `REVIEWED`／`USER VERIFIED`／`DONE`，覆測後送差異複審）。僅整理 Markdown 紀錄文字不影響有效審查。

---

## 7. Independent Reviewer 作業程序

Reviewer **只寫自己的審查檔**，嚴禁修改產品程式碼、任務檔或 `sign-off.md`（`REVIEWED` 由執行者依審查結論登記，`USER VERIFIED` 永遠由使用者實機決定）。

1. 檢查 `02-peer-review/review-request*.md`：若檔案不存在或末行缺少 `<!-- review complete -->`，立即告知使用者 review request 尚未定稿並**停下**，不要自行拼湊審查。
2. 確認自己由使用者指派，且未曾參與本 task 實作；若違反獨立性請立即告知使用者並停下。
3. 執行 `npm run acps:status -- <task-MNNN 或 phase-X>`，將輸出貼在審查檔開頭作為背景參考。
4. 依序閱讀任務檔、`sign-off.md`、核可版本的 plan、測試報告，並**親自執行 `git status` 與 `git diff` 逐行核對實際變更**：確認只動了核可的 `Target Files`、未誤傷他人變更、介面與邊界邏輯正確。未親自重跑的測試須誠實寫明「未重跑，採信作者／使用者回報之結果」。
5. 依 `.agentic/records/template/02-peer-review/review-template.md` 寫入 `02-peer-review/<prefix>-review*.md`（複審用 `-round-2.md`…）：
   - 每條 `Major`（阻擋：錯誤、違約、安全風險）與 `Minor`（品質建議）均須附 `path:line`、問題描述、影響與建議修法；無則寫 `None`。
   - `Verdict` 僅能二選一：**`APPROVED`** 或 **`REQUEST_CHANGES`**（有未解 Major 嚴禁 APPROVED）。
   - 複審時於 `Re-review evidence` 逐條驗證前輪項目並標註 `CLOSED`／`OPEN`。
   - 末行固定放上 `<!-- review complete -->`。
6. 在對話回報 Verdict 與重點摘要後**停下**。

---

## 8. 核心紀律與紅線

- **強制參照 Git，新 Phase 前必提醒 Commit**：以 `git rev-parse HEAD`、`git status`、`git diff` 作為基線與審查真相；**每次啟動新 Phase 或切換進入 Maintenance Track 開工前，務必提醒使用者先執行 `git commit`**，確保版本無落差可隨時回退。未經使用者指示，不擅自執行 `git commit`、`git push` 或破壞性回退指令。
- **不杜撰數據與狀態**：未執行的測試寫「未執行」並註明原因，嚴禁將推估當成實測。
- **不代勾任何關卡**：`APPROVED` 須有使用者核可＋指派；`REVIEWED` 須有獨立 Reviewer 對當前交付版本的 `APPROVED`；`USER VERIFIED` 須有使用者對整張驗收卡的明確通過回覆。
- **三關 Checkbox 唯一真相**：所有關卡勾選只存在於該 task 對應的 `03-approval/sign-off.md`，代表「目前版本」狀態；歷史決策表只追加不覆寫。
- **單一檔案單一 Writer**：共用檔同時間只能有一位 writer，並完整保留工作區內他人的未提交變更。
- **誠實揭露流程例外**：若因緊急狀況經使用者明確指示跳過或合併步驟，須於 `sign-off.md` 決策表如實註記「流程例外」與使用者原話，不得偽造標準流程紀錄。

---

## 9. 收尾檢查清單

每一輪回覆結束停下前，請確認：
1. 所有定稿的 plan / task brief 末行皆有 `<!-- planning complete -->`；review request / review 末行皆有 `<!-- review complete -->`。
2. 任務檔的 `Status` 與「進度與交接」表已同步反映最新階段、Git 基線、負責 Agent 與證據連結。
3. 以一至兩句話清楚告知使用者：**本輪更新了哪些 ACPS 檔案、目前任務狀態為何、下一步等待使用者做什麼決定或操作**。
