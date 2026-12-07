# Phase 0 Specification: Initial MVP Setup

> **適用範圍**：階段性開發期（Phase Track）起始範例。實際專案開工前，請先依團隊需求修訂本規格，並提醒使用者完成開工前 `git commit` 建立乾淨回退點。

- **Phase ID**: `phase-0-mvp`
- **Base Git Commit**: `[待開工前確認 git commit 並填入 git rev-parse HEAD]`
- **Date**: `[YYYY-MM-DD]`

---

## 🎯 Phase Goals
Initialize core project layout, shared interfaces, and verification tooling so multiple coding agents can collaborate cleanly.

- [ ] Define initial directory boundaries and build/test commands
- [ ] Establish shared data/API contracts for Phase 0 tasks

---

## 🗺️ Architectural Changes

### File Boundary Allocations
- `/src/` -> Assigned to `task-001` (Primary setup owner)

---

## 🔌 API & Module Contracts (Parallel Key)

```typescript
export interface HealthStatus {
  ok: boolean;
  version: string;
}
```

### Mocking Protocol
- Unfinished cross-task dependencies must be mocked strictly against the contracts defined in this file rather than editing another task's Target Files.

---

## 📋 Task Breakdown & Agents Assignment

| Task ID | Component / Scope | Primary Agent | Reviewer Agent | Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | Initial project skeleton & health check | Pending Assignment | Pending Assignment | None |
