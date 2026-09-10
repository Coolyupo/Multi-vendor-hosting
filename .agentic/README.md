# Agent-Cooperative Project Specification (ACPS)

This project adopts the **Agent-Cooperative Project Specification (ACPS)**. It is a standardized workflow and structure design that allows different AI Coding Agents (such as Claude Code, Antigravity, Grok, Codex/Cursor) to seamlessly understand the codebase, work concurrently on distinct features, peer-review each other's designs, and obtain user sign-off at critical stages.

---

## 📂 Core Directory Structure

```text
.agentic/
├── README.md               # This specification guide
├── bin/
│   ├── acps-status.js      # CLI tool to check task gate & acceptance status
│   └── agent-sync.js       # Node.js tool to mount agent-specific configurations
├── config/                 # Native agent settings files (linked to root when activated)
│   ├── claude/             # Configurations for Claude Code (e.g. CLAUDE.md)
│   ├── antigravity/        # Configurations for Antigravity (e.g. AGENTS.md)
│   ├── codex/              # Configurations for Codex (root AGENTS.md)
│   ├── kiro/               # Configurations for Kiro (root KIRO.md)
│   ├── grok/               # Configurations for Grok Build (root GROK.md)
│   └── generic/            # System instructions for other LLMs
├── phases/                 # Feature phases (Phase 0 MVP, Phase 1, Phase 2, etc.)
│   ├── template/           # Templates for initializing a new phase
│   │   ├── spec.md         # Architecture, design contract, API models
│   │   └── tasks/
│   │       └── task-template.md
│   └── phase-0-mvp/        # Active Phase (Example)
└── records/                # Historical records of the development process
    ├── template/           # Step templates for each phase
    │   ├── 01-planning/    # Agent implementation plans
    │   ├── 02-peer-review/ # Peer reviews between agents (review-template, review-prompt)
    │   ├── 03-approval/    # User sign-off decisions (approval-template)
    │   ├── 04-testing/     # Test outputs and logs (test-report-template)
    │   └── 05-acceptance/  # Acceptance walkthroughs & acceptance cards
    └── phase-0-mvp/        # Completed and active records for Phase 0
```

---

## 🤝 6-Stage Lifecycle Protocol

Every feature phase must progress through the following sequential gates. Documents for each gate must be generated and stored under `.agentic/records/phase-X/` to persist the history across agent handoffs.

### 1. Planning (規劃)
* **Goal**: Before modifying code, the assigned Agent must write a detailed implementation plan.
* **Deliverable**: `.agentic/records/phase-X/01-planning/<agent-name>-plan.md`
* **Content**: Target files, proposed edits, sequence of steps, dependencies.

### 2. Peer Review (彼此 Review)
* **Goal**: If multiple Agents are involved, Agent B must review Agent A's plan. If only one Agent is active, the system prompt acts as self-review against the `spec.md`.
* **Deliverable**: `.agentic/records/phase-X/02-peer-review/<agent-reviewer>-review-on-<agent-author>.md`
* **Content**: Verification of API compliance, potential security holes, edge cases, performance issues.

### 3. User Approval (我簽核)
* **Goal**: The user reviews the plan and peer comments, and signs off to authorize implementation.
* **Deliverable**: `.agentic/records/phase-X/03-approval/sign-off.md`
* **Content**: User checklist approval status (`[x] Approved`) and specific guidance/modifications.

### 4. Implementation (實作)
* **Goal**: Write code, update tasks, and complete the assignments.
* **Workflow**: Work within the designated git branch (e.g. `agent/<agent-name>/feat-name`). Maintain task checklists under `phases/phase-X/tasks/`.

### 5. Testing (測試)
* **Goal**: Verify code correctness through automated test suites and mock validations.
* **Deliverable**: `.agentic/records/phase-X/04-testing/report.md`
* **Content**: Test suite commands, code coverage metrics, log outputs, and mock verifications.

### 6. User Acceptance (我驗收)
* **Goal**: Reviewer APPROVED 後，實作 Agent 貼「驗收卡」給使用者；使用者在對話中逐條回覆；實作 Agent 依回覆更新 `sign-off.md`。使用者不需要為了驗收開任何 markdown。
* **Deliverable**: `03-approval/sign-off.md` 該 task 列的 USER VERIFIED（唯一真相）；`05-acceptance/walkthrough.md` 只放驗收步驟，不放 checkbox。
* **Content**: 驗收步驟（動作 → 應該看到什麼）、展示媒體或日誌，以及對話中貼出與收錄的驗收卡。

### 🚪 Acceptance Gate (開工閘門)
接手任何 task 前，必須先執行 `npm run acps:status`（或 `node .agentic/bin/acps-status.js`）。若有「已審查但未驗收」的 task 時不得開工，必須先補貼該 task 的驗收卡拿取回覆並更新 `sign-off.md`。

---

## ⚡ Parallel Development Rules (Parallel Cowork)

To prevent agents from blocking each other on shared modules:
1. **Contract-First (介面先行)**: The Phase `spec.md` is the absolute truth. It must define all TypeScript interfaces, mock structures, DB schemas, or API schemas.
2. **Mock Implementation**: If Agent A relies on Agent B's sub-module, Agent A must mock that interface using mock data/functions. Do not wait for Agent B to complete the real implementation.
3. **No File Overlaps**: Tasks must be partitioned by file. Multiple agents should not write to the exact same file in parallel. Shared utilities should be isolated into separate helper files.

---

## 🔄 Active Agent Synchronization

Different agents use different hidden configurations. To activate an agent, run:
```bash
npm run agent:sync -- --agent <claude|antigravity|codex|kiro|grok|generic>
```
This mounts the appropriate environment instructions to the root folder (e.g., placing `CLAUDE.md` or Codex's `AGENTS.md` in the root).
To sync modified configurations back, run:
```bash
npm run agent:sync -- --save
```

Grok additionally auto-loads every `*.md` file under `.grok/rules/` even when `GROK.md` is not the active root mount. Keep `.grok/rules/GROK.md` aligned with `.agentic/config/grok/GROK.md`.
