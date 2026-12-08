# Agent-Cooperative Project Specification (ACPS)

**Multi-Vendor AI Coding Agent 協作與審計標準框架**

ACPS 是一套專為多廠牌 AI Coding Agent（**Claude Code**、**Antigravity / Gemini**、**Codex**、**Grok**、**Kiro** 等）設計的工程協作規範。當多個 Agent 在同一份程式碼庫上輪流接手或並行開發時，ACPS 以 **Git 版本基線** 與 **`.agentic/` 結構化紀錄** 作為跨 Agent 共用記憶，確保：

- **使用者掌握絕對決策權**：唯獨使用者能核可實作計畫（Plan）、指派執行與審查角色、並判定實機驗收是否通過。
- **跨廠牌獨立 Code Review**：實作與測試完成後，強制由**未參與該任務實作的另一位 Agent** 對照 `git diff` 逐行審查，杜絕球員兼裁判。
- **強制參照 Git 與乾淨回退點**：每次啟動新 Phase 或切換開發軌道前，強制提醒使用者先執行 `git commit`，確保版本零落差、隨時可回退。
- **防半成品誤讀與關卡失效保護**：以末行定稿標記（`<!-- planning complete -->` / `<!-- review complete -->`）防止並行誤讀；審查後若再改程式碼，自動撤銷舊審查勾選並要求複審。

---

## 1. 專案雙軌演進架構（Phase Track → Maintenance Track）

ACPS 將軟體生命週期劃分為**階段性開發軌（Phase Track）**與**常態維護軌（Maintenance Track）**。每個新階段開工前均設有 **Git Commit 基線檢查點**：

![ACPS 專案雙軌生命週期演進架構](.agentic/assets/01-dual-track-lifecycle.svg)

| 比較維度 | Phase Track（階段性開發期） | Maintenance Track（常態維護期） |
| :--- | :--- | :--- |
| **適用場景** | 專案從零建置、多模組大型架構里程碑 | 階段性開發（Phase 0 ~ N）結束後的常態功能增修與 Bug 修正 |
| **契約定義** | 先寫 `.agentic/phases/phase-X/spec.md` 統一介面與 Mock | 不再新建 Phase 或 Phase SPEC；既有 `spec.md` 作相容基準，契約增量寫進該單 Plan |
| **任務與編號** | `phases/phase-X/tasks/task-001-*.md`（可分波並行） | `maintenance/tasks/task-M001-*.md`（三位數起單調遞增，不重用） |
| **簽核紀錄粒度** | 整個 Phase 共用一份 `records/phase-X/03-approval/sign-off.md` | **每張單獨立目錄** `records/maintenance/task-MNNN/03-approval/sign-off.md` |

---

## 2. 多 Agent 互動完整時序圖（User × Planner × Implementer × Reviewer）

以下時序圖展示單一需求從提出、規劃、使用者簽核指派、實作測試、另一位 Agent 獨立審查，直到驗收卡實機驗收結案的完整互動過程：

![ACPS 單一任務跨 Agent 協作標準時序圖](.agentic/assets/02-single-task-sequence.svg)

---

## 3. 任務狀態機與「關卡自動失效」保護機制

ACPS 嚴格區分三道關卡：**`APPROVED`（計畫核可＋指派）** → **`REVIEWED`（獨立程式碼審查通過）** → **`USER VERIFIED`（使用者實機驗收通過）** → **`**DONE**`**。所有勾選**只存放在 `03-approval/sign-off.md`**，且當程式碼或範圍變動時具備自動退關保護：

![ACPS 任務狀態機與關卡自動失效保護](.agentic/assets/03-task-state-machine.svg)

---

## 4. 跨廠牌 Agent 設定掛載架構（`agent-sync.js`）

不同 Coding Agent 在工作區讀取不同的規則檔與 Skill 路徑。ACPS 將所有來源集中保存在 `.agentic/config/` 與 `.agentic/skills/`，透過 `agent-sync.js` 一鍵切換或存回：

![跨廠牌 Agent 規則與 Skill 同步架構](.agentic/assets/04-agent-sync-architecture.svg)

---

## 5. 實戰模擬圖解：`phase-0-mvp` 四方協作三輪任務演練（User × Agy × Claude × Codex）

以下以開發一個「輕量任務看板 MVP（`phase-0-mvp`）」為例，模擬 **User（使用者）**、**Agy（Antigravity）**、**Claude（Claude Code）**、**Codex** 四方進行三輪任務（`task-001`、`task-002`、`task-003`）的完整過程。

本演練展示 ACPS 的三大實戰特性：
1. **任意模型輪流擔任 Planner，跨模型無縫接手實作**：`task-001` 由 Agy 規劃、`task-002` 由 Claude 規劃、`task-003` 由 Codex 規劃；經 User 簽核後皆指派給**另一位模型**實作，再交由**第三位模型**獨立審查。
2. **退回修正與複審閉環**：模擬 `task-002` 第一輪審查抓出 `Major` 問題退回（`REQUEST_CHANGES`），修正覆測後通過第二輪複審（`-round-2.md`）。
3. **階段頭尾 Git Commit 基線鎖定**：開工前與 `phase-0-mvp` 三輪全數驗收結案後，均提醒 User 執行 `git commit` 確保版本零落差。

### 5.1 三輪角色輪替分工矩陣

| 階段 / 任務 | 目標與檔案邊界 (`Target Files`) | Planner（撰寫計畫） | User（簽核與指派） | Implementer（實作＋測試＋驗收卡） | Independent Reviewer（審 `git diff`） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phase 0 開工前** | 起草 `spec.md` 共用契約與初始 `sign-off.md` | **Agy** | 先執行 `git commit` 鎖定基線 `a1b2c3d` | — | — |
| **Round 1：`task-001`** | 後端儲存與 REST API（`src/api/*`） | **Agy** | 核可 Plan v1 → 指派 **Claude** 實作、**Codex** 審查 | **Claude** | **Codex**（一輪 `APPROVED`） |
| **Round 2：`task-002`** | 前端看板 UI 與契約 Mock（`src/ui/*`、`src/__mocks__/*`） | **Claude** | 核可 Plan v1 → 指派 **Codex** 實作、**Agy** 審查 | **Codex** | **Agy**（R1 `REQUEST_CHANGES` → R2 `APPROVED`） |
| **Round 3：`task-003`** | 前後端正式接線與備份匯出（`src/app.ts`、`src/export.ts`） | **Codex** | 核可 Plan v1 → 指派 **Agy** 實作、**Claude** 審查 | **Agy** | **Claude**（一輪 `APPROVED`） |

### 5.2 四方三輪交棒互動時序圖

![phase-0-mvp 四方協作三輪任務演練時序圖](.agentic/assets/05-phase0-3rounds-sequence.svg)

### 5.3 三輪任務與具體落盤產出物對應圖解

每一輪各角色的動作都會在 `.agentic/` 留下結構化產物，確保下一個接手或審查的模型有明確事實依據：

![phase-0-mvp 三輪任務與具體落盤產出物對應圖](.agentic/assets/06-phase0-artifacts-flow.svg)

三輪執行完畢後，`.agentic/` 目錄內實際產出的完整檔案樹如下：

```text
.agentic/
├── phases/
│   └── phase-0-mvp/
│       ├── spec.md                                            # [Agy] 共用 API 型別、檔案邊界與 Mock 規範 (Base Commit: a1b2c3d)
│       └── tasks/
│           ├── task-001-backend-api.md                        # [Agy 建 -> Claude 維護] Target: src/api/*
│           ├── task-002-board-ui.md                           # [Claude 建 -> Codex 維護] Target: src/ui/*, src/__mocks__/*
│           └── task-003-wiring-export.md                      # [Codex 建 -> Agy 維護] Target: src/app.ts, src/export.ts
└── records/
    └── phase-0-mvp/
        ├── 01-planning/
        │   ├── antigravity-plan-task-001.md                   # [Agy] Plan v1 (末行 <!-- planning complete -->)
        │   ├── claude-plan-task-002.md                        # [Claude] Plan v1 (末行 <!-- planning complete -->)
        │   └── codex-plan-task-003.md                         # [Codex] Plan v1 (末行 <!-- planning complete -->)
        ├── 02-peer-review/
        │   ├── review-request-task-001.md                     # [Claude] 送審請求 (末行 <!-- review complete -->)
        │   ├── codex-review-task-001.md                       # [Codex] APPROVED (0 Major)
        │   ├── review-request-task-002.md                     # [Codex] 送審請求
        │   ├── antigravity-review-task-002.md                 # [Agy] Round 1: REQUEST_CHANGES (Major R1: Board.tsx:42)
        │   ├── antigravity-review-task-002-round-2.md         # [Agy] Round 2: APPROVED (驗證 git diff 確認 R1 CLOSED)
        │   ├── review-request-task-003.md                     # [Agy] 送審請求
        │   └── claude-review-task-003.md                      # [Claude] APPROVED (0 Major)
        ├── 03-approval/
        │   └── sign-off.md                                    # [共用唯一真相] task-001 ~ task-003 三關狀態列與決策表
        ├── 04-testing/
        │   ├── claude-report-task-001.md                      # [Claude] API 單元測試 18/18 passed + git diff 清單
        │   ├── codex-report-task-002.md                       # [Codex] UI Mock 測試 14/14 passed (含 R1 修正覆測紀錄)
        │   └── antigravity-report-task-003.md                 # [Agy] 端對端整合與備份檔測試 22/22 passed
        └── 05-acceptance/
            ├── cards-task-001.md                              # [Claude] task-001 驗收卡
            ├── cards-task-002.md                              # [Codex] task-002 驗收卡
            ├── cards-task-003.md                              # [Agy] task-003 驗收卡
            └── walkthrough.md                                 # [Claude / Codex / Agy 依序追加] 完整操作步驟與已知限制
```

### 5.4 具體產物內容快照（`acps:status` 與 `sign-off.md`）

#### （A）Round 2 剛審過、等待 User 驗收時的 `npm run acps:status -- phase-0-mvp` 輸出
當 `task-001` 已結案、`task-002` 剛拿到 Agy 第二輪 `APPROVED` 並貼出驗收卡（等待 User 實機確認）、`task-003` 剛寫好 Plan 尚未簽核時，執行狀態檢查會清楚標示待驗收提醒（Exit Code `1`）：

```text
phase-0-mvp — ACPS 三關狀態

task        APPROVED REVIEWED VERIFIED DONE  名稱
task-001     ✓        ✓        ✓        ✓    Backend Storage & REST API
task-002     ✓        ✓        ✗        -    Frontend Board UI & Contract Mocks
task-003     ✗        ✗        ✗        -    End-to-End Wiring & Backup Export
已審查、等待使用者實機驗收：task-002
請確認已交付驗收卡；未回覆不代勾，不阻擋無相依且已核可的其他 task。
```

#### （B）三輪全數完成後的 `03-approval/sign-off.md` 最終內容快照

```markdown
# User Sign-Off: Phase 0 MVP (`phase-0-mvp`)

- **Date**: `2026-12-07`
- **Phase**: `phase-0-mvp`
- **Phase Opening Git Baseline**: `a1b2c3d`（開工前已由 User 完成 `git commit` 鎖定回退點）

## 🚦 Approval & Three-Gate Status（唯一 checkbox 來源）

| Task ID | Component Name | Assigned Agent | Plan File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | Backend Storage & REST API | Claude | [Agy plan v1](../01-planning/antigravity-plan-task-001.md) | [x] APPROVED · [x] REVIEWED · [x] USER VERIFIED · **DONE** |
| `task-002` | Frontend Board UI & Contract Mocks | Codex | [Claude plan v1](../01-planning/claude-plan-task-002.md) | [x] APPROVED · [x] REVIEWED · [x] USER VERIFIED · **DONE** |
| `task-003` | End-to-End Wiring & Backup Export | Antigravity | [Codex plan v1](../01-planning/codex-plan-task-003.md) | [x] APPROVED · [x] REVIEWED · [x] USER VERIFIED · **DONE** |

## 📜 決策與證據紀錄（只追加，不覆寫歷史）

| 日期 | Task / 版本 | 決策或證據摘要（使用者原話、Reviewer 結論連結、Git 基線） | 登記 Agent |
| :--- | :--- | :--- | :--- |
| `2026-12-07` | `Phase 開工基線` | User 完成開工前 `git commit`（Base Commit `a1b2c3d`），鎖定無落差回退點 | Antigravity |
| `2026-12-07` | `task-001 / plan v1` | User：「001 plan ok，交給 Claude 做，Codex review」→ 勾選 APPROVED | Claude |
| `2026-12-07` | `task-001 / review` | Codex [review](../02-peer-review/codex-review-task-001.md) **APPROVED**（0 Major）→ 勾選 REVIEWED | Claude |
| `2026-12-07` | `task-001 / 驗收卡 v1` | User：「task-001 ok」→ 勾選 USER VERIFIED · **DONE** | Claude |
| `2026-12-07` | `task-002 / plan v1` | User：「002 plan ok，換 Codex 實作、Agy review」→ 勾選 APPROVED | Codex |
| `2026-12-07` | `task-002 / review R1` | Agy [review R1](../02-peer-review/antigravity-review-task-002.md) **REQUEST_CHANGES**（Major R1: `Board.tsx:42`） | Codex |
| `2026-12-07` | `task-002 / review R2` | Agy [review R2](../02-peer-review/antigravity-review-task-002-round-2.md) **APPROVED**（R1 CLOSED）→ 勾選 REVIEWED | Codex |
| `2026-12-07` | `task-002 / 驗收卡 v1` | User：「task-002 ok」→ 勾選 USER VERIFIED · **DONE** | Codex |
| `2026-12-07` | `task-003 / plan v1` | User：「003 plan ok，Agy 實作收尾，Claude review」→ 勾選 APPROVED | Antigravity |
| `2026-12-07` | `task-003 / review` | Claude [review](../02-peer-review/claude-review-task-003.md) **APPROVED**（0 Major）→ 勾選 REVIEWED | Antigravity |
| `2026-12-07` | `task-003 / 驗收卡 v1` | User：「task-003 ok」→ 勾選 USER VERIFIED · **DONE**（提醒 User `git commit` 鎖定 Phase 0 完成基線） | Antigravity |
```

---

## 6. 快速上手與日常指令

### 透過 NPM 一鍵導入與無損升級（`@gurubear/acps`）

支援任何新專案或既有專案（Node.js、Python、Go、Rust 皆可，零外部相依）：

```bash
# 1. 新專案初始化（預設 Phase Track + phase-0-mvp + Maintenance 備用骨架 + 閱讀器）
npx @gurubear/acps init --agent claude

# 2. 既有成熟專案導入（直接以 Maintenance Track 開局，不建立 phase-0-mvp 範例）
npx @gurubear/acps init --track maintenance --agent antigravity

# 3. 一次掛載所有廠牌 Skill（適合 Claude / Antigravity / Codex / Grok 並行協作）
npx @gurubear/acps init --skills

# 4. 日後框架更新時，無損升級 .agentic/ 工具、Skill、範本與閱讀器（絕對保留既有 phases / tasks / records / backlog）
npx @gurubear/acps upgrade

# 5. 非 Node.js 專案（無根目錄 package.json）也可直接執行查詢、同步與開啟閱讀器
npx @gurubear/acps status
npx @gurubear/acps sync --agent codex
npx @gurubear/acps viewer
```

### 專案內常用 CLI 指令（Node.js 專案自動注入 `package.json`）

| 指令 | 用途說明 |
| :--- | :--- |
| `npm run agent:sync -- --agent claude` | 啟用指定 Agent（可選 `claude`、`antigravity`、`codex`、`grok`、`kiro`、`generic`），並自動掛載 `acps-session` Skill |
| `npm run agent:skills` | 一次將 `.agentic/skills/` 同步至所有廠牌的 Skill 目錄（適合多 Agent 同時開啟同一專案協作） |
| `npm run agent:sync -- --save` | 將工作區修改過的規則檔或 `SKILL.md` 存回 `.agentic/` 來源目錄並同步至其他已掛載副本 |
| `npm run agent:sync -- --clean` | 清除工作區根目錄已掛載的規則檔與已掛載的 Skill 目錄 |
| `npm run acps:status` | 查詢 Maintenance Track 所有任務的三關卡狀態（若尚無維護單，會提示可查詢的既有 Phase） |
| `npm run acps:status -- task-M001` | 查詢單一 Maintenance 任務三關卡狀態 |
| `npm run acps:status -- phase-0-mvp` | 查詢指定 Phase 所有任務的三關卡狀態 |
| `npm run acps:test` | 執行 `acps-status` 與 `agent-sync` 內建自動化測試套件（Node.js 18+ 零外部依賴） |

### 使用 `ACPS Files Record` 閱讀留存文件

專案內建單檔免安裝的文檔閱讀與自動索引器 **[.agentic/index.html](.agentic/index.html)**（**ACPS Files Record**）：

1. 直接以瀏覽器（Chrome / Edge 等）雙擊開啟 `.agentic/index.html`。
2. 點擊上方 **「📂 開啟文件資料夾」**（或直接將 `.agentic` 資料夾／整個專案根目錄拖曳進瀏覽器視窗）。
3. 自動載入所有 Markdown 文件與 `.svg` 流程圖（點擊圖片可全螢幕放大檢視），建立 `phases/`、`maintenance/`、`records/`、`config/`、`skills/` 全目錄樹狀導覽、H1～H4 章節索引、定稿標記徽章與 `Ctrl + K` 即時全文檢索。

---

## 7. 延伸閱讀

- [ACPS 雙軌規範總覽 (.agentic/README.md)](.agentic/README.md)
- [Maintenance Track 常態維護作業規範 (.agentic/maintenance/README.md)](.agentic/maintenance/README.md)
- [跨廠牌 ACPS 開工程序 Skill (.agentic/skills/acps-session/SKILL.md)](.agentic/skills/acps-session/SKILL.md)
