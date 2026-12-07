# Agent-Cooperative Project Specification (ACPS)

ACPS（Agent-Cooperative Project Specification）是一套多廠牌 AI Coding Agent（如 Claude Code、Antigravity / Gemini、Codex、Grok、Kiro 等）協作規範。透過標準化的目錄結構、Git 版本基線參照、獨立 Code Review 與三關卡簽核紀錄，讓不同 Agent 能在同一份專案上安全並行開發或無縫接手同一個任務，並由**使用者掌握唯一的規劃核可權與實機驗收權**。

詳細的互動流程與架構圖示請見專案根目錄 [README.md](../README.md)。若需瀏覽所有留存紀錄與規範，可直接以瀏覽器開啟 `.agentic/index.html`（**ACPS Files Record** 文檔閱讀器）。

---

## 🛤️ 雙軌生命週期架構（Dual-Track Lifecycle）

ACPS 依專案演進階段分為兩條互補軌道：

![ACPS 專案雙軌生命週期演進架構](assets/01-dual-track-lifecycle.svg)

1. **Phase Track（階段性開發軌：`phase-0-mvp`、`phase-1-...`）**
   - **適用時機**：專案初期建置或大型架構里程碑，需要多個任務共用預先定義的介面契約（`spec.md`）進行並行／分波（Wave）開發。
   - **核心特徵**：以 `phases/phase-X/spec.md` 作為共用 API、Schema、型別與 Mock 的單一契約依據；同一 Phase 的各 `task-NNN` 共用一份 `records/phase-X/03-approval/sign-off.md` 追蹤三關狀態。
2. **Maintenance Track（常態維護軌：`maintenance`）**
   - **適用時機**：當階段性開發（`phase-0` ~ `phase-N`）告一段落，進入常態性的功能擴充、細節調整與 Bug 修正階段（使用者宣告進入 Maintenance Track 後啟用）。
   - **核心特徵**：以獨立任務 `task-M001`、`task-M002`… 持續遞增編號，**不再建立新的編號 Phase，也不另開新的 Phase SPEC**（既有 `phases/phase-X/spec.md` 保留作為相容性基準，契約增量直接寫於該 task 與核可的 plan）。每個 task 擁有獨立的 `records/maintenance/task-MNNN/` 與專屬 `sign-off.md`。
   - **作業細則**：進入常態維護期或接手 `task-MNNN` 時，所有 Agent 必須先閱讀 [Maintenance Track 作業規範](maintenance/README.md)。

---

## 📂 核心目錄結構

```text
.agentic/
├── README.md                    # ACPS 雙軌規範總覽（本文件）
├── index.html                   # ACPS Files Record 本地文檔閱讀與自動索引器
├── assets/                      # 純原生 SVG 流程圖與四方協作演練圖檔（01~06.svg）
├── bin/
│   ├── acps-status.js           # 三關卡（APPROVED / REVIEWED / USER VERIFIED）狀態檢查 CLI
│   ├── acps-status.test.js      # acps-status 單元測試套件
│   └── agent-sync.js            # 掛載／存回各家 Agent 規則檔與 acps-session Skill
├── config/                      # 各廠牌 Agent 原生規則來源（透過 agent:sync 掛載至工作區）
│   ├── claude/CLAUDE.md
│   ├── antigravity/AGENTS.md
│   ├── codex/AGENTS.md
│   ├── grok/GROK.md
│   ├── kiro/KIRO.md
│   └── generic/instructions.md
├── skills/
│   └── acps-session/SKILL.md    # 跨廠牌通用 ACPS 開工與角色作業程序 Skill
├── phases/                      # 【Phase Track】階段性開發規格與任務
│   ├── template/                # 新 Phase 初始化範本（spec.md、tasks/task-template.md）
│   └── phase-0-mvp/             # 初始範例 Phase
├── maintenance/                 # 【Maintenance Track】常態維護規範與任務
│   ├── README.md                # Maintenance Track 完整作業規範
│   ├── template/                # task、plan、sign-off、review-request 範本
│   └── tasks/                   # task-M001-<slug>.md 起持續遞增
└── records/                     # 跨 Agent 交接與審計歷史紀錄
    ├── maintenance-backlog.md   # 使用者裁示延後之待辦來源（不等於自動核可實作）
    ├── template/                # 共用與 Phase 紀錄範本（01-planning ~ 05-acceptance）
    ├── phase-0-mvp/             # 各 Phase 的規劃、Code Review、簽核、測試與驗收紀錄
    └── maintenance/             # 各 Maintenance task 的獨立完整紀錄（task-M001/...）
```

---

## 🔖 Git 版本基線與新階段開工提醒（強制參照 Git）

ACPS **強制參照 Git** 作為跨 Agent 協作的版本基線與差異依據：

1. **新 Phase／軌道切換開工前 Commit 閘門（必須提醒使用者）**：
   - 每次準備開啟**新 Phase**（例如由 `phase-0-mvp` 進入 `phase-1`，或由 Phase Track 切換進入 `Maintenance Track`）開工前，接收任務的 Agent **必須先執行 `git status` 檢查工作區，並主動提醒使用者先完成 `git commit`**，確保上一階段成果已完整入庫、版本零落差且隨時可安全回退（Clean Rollback Point）。
2. **任務基線與差異核對**：
   - 開工前必須透過 `git rev-parse HEAD`、`git status` 與 `git diff` 記錄**接手基線（Base Commit 與既有未提交變更）**。
   - 交付測試報告與獨立 Code Review 時，必須以 `git diff`（搭配變更檔案清單；若有並行未提交檔案則輔以檔案雜湊區分）呈現本次實際修改範圍，不得將他人尚未提交的變更算入自身成果。
3. **版控寫入權限**：
   - Agent 應積極使用唯讀 Git 指令（`git status`、`git diff`、`git log`、`git rev-parse HEAD`）掌握精確基線。
   - 實際建立提交（`git commit`）、推送（`git push`）、分支切換或破壞性回退（`git reset` / `git checkout --`）預設由使用者執行，或於使用者明確指示後執行。

---

## 🤝 標準協作關卡（6-Stage Protocol）

無論處於 Phase Track 或 Maintenance Track，每個開發任務均須依序通過以下關卡，嚴禁跳關：

### 1. Planning（調查與規劃）
- **動作**：實作前先調查程式碼與 Git 現況，撰寫實作計畫（Target Files、介面／契約變更、步驟、測試與驗收卡草案）。
- **產出**：
  - Phase Track：`.agentic/records/phase-X/01-planning/<agent>-plan-task-NNN.md`
  - Maintenance Track：`.agentic/records/maintenance/task-MNNN/01-planning/<agent>-plan.md`（建單時同步建立任務檔與未勾選的 `sign-off.md`）
- **定稿標記**：檔案末行必須加上 `<!-- planning complete -->`；未標記者一律視為草稿。

### 2. User Plan Approval & Assignment（使用者核可與指派）
- **動作**：**Plan 僅由使用者審閱核可**（不安排其他 Agent 互審 Plan）。使用者核可特定 Plan 版本並指派執行 Agent 後，由 Agent 將核可原話／摘要、日期與版本寫入 `03-approval/sign-off.md` 並勾選 `[x] APPROVED`。
- **閘門**：必須同時具備「Plan 核可」與「執行 Agent 指派」才可動工改寫產品程式碼。

### 3. Implementation（邊界內實作）
- **動作**：記錄 Git 基線後，僅修改已核可的 `Target Files`。共用檔案同時間只能有一位 writer；相依模組尚未完成時依 `spec.md` 或核可契約建立 Mock，不跨界改寫他人負責檔案。
- **範圍變更**：若需擴大需求、新增 Target Files 或變更契約，必須更新 Plan 版本並退回等待使用者重新核可。

### 4. Testing（實測驗證）
- **動作**：依專案／子專案文件執行單元測試、型別檢查、Linter 與整合測試。
- **產出**：`04-testing/<agent>-report*.md`（含執行目錄、命令、Exit Code、Git 基線與差異、實測結果及未測限制；Mock 測試不得冒充實機整合結果）。

### 5. Independent Code Review（跨 Agent 獨立審查）
- **動作**：執行 Agent 建立 `02-peer-review/review-request*.md`（末行標記 `<!-- review complete -->`）。由使用者指派**另一位未參與該 task 實作的 Agent** 對照核可 Plan、`git diff` 實際差異與測試證據進行審查。
- **產出**：`02-peer-review/<reviewer>-review*.md`（複審用 `-round-N.md`，末行標記 `<!-- review complete -->`）。
- **規則**：Finding 須附 `path:line`、影響與修法建議，分 `Major`（阻擋）與 `Minor`。結論僅限 `APPROVED` 或 `REQUEST_CHANGES`（有未解 Major 不得 APPROVED）。Reviewer 只寫審查檔，不改產品程式、任務檔或 `sign-off.md`。通過後由執行 Agent 登記 `[x] REVIEWED`；若審查後又修改產品程式或測試，原 `REVIEWED` 自動失效，須覆測並送差異複審。

### 6. User Acceptance（驗收卡與使用者實機驗收）
- **動作**：Review `APPROVED` 後，執行 Agent 產出 `05-acceptance/acceptance-card.md` 與 `walkthrough.md`，並在對話最後貼出 **3～5 條「動作 → 可觀察結果」的驗收卡**（包含磁碟／資料庫副作用）。
- **結案**：使用者於對話中明確回覆整張驗收卡實機通過後，執行 Agent 記錄原話、日期與卡片版本至 `sign-off.md`，勾選 `[x] USER VERIFIED`，確認三關齊全後補上 `· **DONE**`（Maintenance task 設為 `CLOSED`）。使用者無須手動編輯任何 Markdown。

---

## 📊 狀態檢查與工具指令

```bash
# 檢查三關狀態（預設檢查 Maintenance；若尚無 Maintenance task 會提示可查詢之 Phase）
npm run acps:status
npm run acps:status -- task-M001       # 查詢單一 Maintenance task
npm run acps:status -- phase-0-mvp     # 查詢指定 Phase

# 執行 ACPS 狀態工具單元測試
npm run acps:test

# 切換啟用指定 Agent 規則檔與 acps-session Skill
npm run agent:sync -- --agent <claude|antigravity|codex|kiro|grok|generic>

# 將工作區已修改的規則檔／Skill 存回 .agentic/
npm run agent:sync -- --save

# 清除工作區根目錄已掛載的規則檔與 Skill
npm run agent:sync -- --clean
```

- `acps:status` 為唯讀摘要工具，不會自動授權或結案。退出碼 `0` 表示無「已審查待驗收」項目；`1` 表示有任務等待使用者實機驗收（屬提醒性質，不阻擋無相依的其他已核可任務）；`2` 表示紀錄缺失或關卡邏輯不一致（如未核可卻已審查、未滿三關卻標記 DONE）。
- Grok 除根目錄 `GROK.md` 外亦會自動讀取 `.grok/rules/*.md`；執行 `agent:sync` 處理 `grok` 時會自動保持 `.grok/rules/GROK.md` 與 `.agentic/config/grok/GROK.md` 同步。
