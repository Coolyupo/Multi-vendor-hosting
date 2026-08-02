# Phase [X] Specification: [Phase Name]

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
To avoid conflicts, assign directories to specific tasks:
- `/src/components/foo/` -> Assigned to Task-001 (Agent A)
- `/src/services/bar/` -> Assigned to Task-002 (Agent B)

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
Assign work to different agents. Each agent must have a separate task file under `tasks/`.

| Task ID | Component / Scope | Primary Agent | Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| `task-001` | E.g., Frontend Interface | Claude | Pending | None |
| `task-002` | E.g., Database & API service | Antigravity | Pending | `task-001` (Interfaces only) |
