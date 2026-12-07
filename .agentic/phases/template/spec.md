# Phase [X] Specification: [Phase Name]

> **適用範圍**：階段性開發期（Phase Track）。當專案結束階段性開發、進入常態維護期（Maintenance Track）後，新需求請依 `.agentic/maintenance/README.md` 以獨立 `task-MNNN` 辦理，不再新建 Phase SPEC。

> [!IMPORTANT]
> **新 Phase 開工前 Git Commit 檢查（強制提醒使用者）**：
> 在正式啟動本 Phase 任何實作任務之前，負責規劃的 Agent **必須先執行 `git status` 並提醒使用者先進行 `git commit`**，記錄下方 `Base Git Commit`，確保上一階段版本已鎖定、零落差且隨時可安全回退。

- **Phase ID**: `phase-X-[slug]`
- **Base Git Commit**: `[git rev-parse HEAD]`（確認工作區已 commit 無落差）
- **Date**: `[YYYY-MM-DD]`

Define the core technical architecture and boundaries for Phase [X]. This spec acts as the single source of truth to enable parallel, unblocked development.

---

## 🎯 Phase Goals
Briefly describe the business and technical goals of this phase.

- [ ] Goal 1
- [ ] Goal 2

---

## 🗺️ Architectural Changes
Explain structural updates, database migrations, and file layout changes.

### File Boundary Allocations
To avoid conflicts, assign directories/files to specific tasks (shared files must designate a single active writer):
- `/src/components/foo/` -> Assigned to `task-001` (Agent A)
- `/src/services/bar/` -> Assigned to `task-002` (Agent B)

---

## 🔌 API & Module Contracts (Parallel Key)
Define the interfaces, types, and mock behaviors beforehand.

### TypeScript / Data Interfaces
```typescript
// Define interfaces here to allow parallel development
export interface ExampleData {
  id: string;
  name: string;
}
```

### Mocking Protocol
- **Service Mock Path**: `/src/services/__mocks__/`
- **Expected Mock Data**: Define mock JSON structures.
- **Agent Action**: If Module A depends on Module B (which is not yet implemented), Module A's developer must write mock implementations matching the types above.

---

## 📋 Task Breakdown & Agents Assignment
Assign work to different agents. Each task has its own file under `tasks/`, and all three-gate approval/review/verification checkboxes live in `.agentic/records/phase-X/03-approval/sign-off.md`.

| Task ID | Component / Scope | Primary Agent | Reviewer Agent | Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | E.g., Frontend Interface | Claude | Antigravity | None |
| `task-002` | E.g., Database & API service | Antigravity | Codex | `task-001` (Interfaces only) |
