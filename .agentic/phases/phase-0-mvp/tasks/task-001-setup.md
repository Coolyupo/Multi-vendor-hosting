# Task 001: Grok ACPS Bootstrap & Vendor Hosting Contract

- **Assigned Agent**: Grok
- **Target Files**:
  - `[NEW] /.agentic/config/grok/GROK.md`
  - `[NEW] /.grok/rules/GROK.md`
  - `[NEW] /vendors.manifest.json`
  - `[NEW] /.gitignore`
  - `[MODIFY] /.agentic/bin/agent-sync.js`
  - `[MODIFY] /.agentic/README.md`
  - `[MODIFY] /.agentic/phases/phase-0-mvp/spec.md`
  - `[NEW] /.agentic/phases/phase-0-mvp/tasks/task-002-icloud-label.md`
- **Dependencies**: None

---

## 📝 Implementation Progress

- [x] **Setup & Verification**
  - [x] Initialize planning record (`.agentic/records/phase-0-mvp/01-planning/grok-plan.md`)
  - [x] Review spec contract types and API models
- [x] **Development**
  - [x] Add Grok config and wire `agent-sync --agent grok`
  - [x] Add always-loaded `.grok/rules/GROK.md`
  - [x] Write `vendors.manifest.json` matching the spec seed
  - [x] Add repository `.gitignore` (venv, `.env`, downloads, caches)
  - [x] Fill Phase 0 spec and Task-002 file from the ACPS templates
- [x] **Testing**
  - [x] `node .agentic/bin/agent-sync.js --help` lists `grok`
  - [x] `npm run agent:sync -- --agent grok` copies `GROK.md` to repo root
  - [x] Restore previous active agent config after the smoke test if needed
- [ ] **Handover**
  - [ ] Create walkthrough report after Task-002 (shared Phase 0 acceptance)

---

## ⚠️ Blockers & Notes

- Root `AGENTS.md` remains the Codex mount. Grok instructions live in `.agentic/config/grok/GROK.md`, activated root `GROK.md`, and `.grok/rules/GROK.md` (auto-loaded).
- Do not copy the sibling `~/Desktop/workspace/icloud-label` tree until Task-002 is signed off. This task only reserves the folder via the vendor manifest.
