# Implementation Plan: Grok - task-001 / Phase 0 bootstrap

Drafted by: Grok
Date: 2026-08-26
Phase: phase-0-mvp

---

## 🎯 Goal Summary

Fill the ACPS templates with **this repository's** specifics and register **Grok** the same way Kiro/Claude/Codex are registered. Phase 0 is a hosting standard plus the first vendor slot (`icloud-label`). Application code for the Python CLI is Task-002 and waits for user sign-off.

## 🛠️ Architecture & Files to Change

- `[NEW] /.agentic/config/grok/GROK.md`
- `[NEW] /.grok/rules/GROK.md`
- `[NEW] /vendors.manifest.json`
- `[NEW] /.gitignore`
- `[NEW] /.agentic/phases/phase-0-mvp/tasks/task-002-icloud-label.md`
- `[MODIFY] /.agentic/bin/agent-sync.js` — add `grok` to `AGENT_MAP`
- `[MODIFY] /.agentic/README.md` — document Grok + `.grok/rules/`
- `[MODIFY] /.agentic/phases/phase-0-mvp/spec.md` — replace template placeholders
- `[MODIFY] /.agentic/phases/phase-0-mvp/tasks/task-001-setup.md` — assign Grok

Not in this task: files under `icloud-label/` except leaving the existing empty directory as the reserved vendor root.

## 🔗 Interface & Mock Strategy

- **Contract Reference**: `.agentic/phases/phase-0-mvp/spec.md`
- **Mocks to write**: none in Task-001. Task-002 owns `MockICloudPhotosClient` and `tests/fixtures/photos.json` (2 photos on `2024-05-20`, 1 on `2024-05-21`).

## 📝 Detailed Step-by-Step Execution Plan

1. [x] Add `.agentic/config/grok/GROK.md` from the Kiro/Claude guideline template, Grok-specific (plan path `grok-plan.md`, auto-load `.grok/rules/`, Python vendor rules).
2. [x] Wire `grok` into `agent-sync.js` (`src` → root `GROK.md`) and list it in `.agentic/README.md`.
3. [x] Replace Phase 0 `spec.md` placeholders with vendor-manifest + iCloud Label CLI/client contracts.
4. [x] Rewrite `task-001-setup.md` and add `task-002-icloud-label.md`.
5. [x] Add `vendors.manifest.json` seed and a secrets-safe `.gitignore`.
6. [x] Add always-loaded `.grok/rules/GROK.md`.
7. [x] Smoke-test `agent-sync --help` and `--agent grok`, then restore the previous Codex root mount.

## 🧪 Verification Plan

- **Automated Tests**: `node .agentic/bin/agent-sync.js --help` includes `grok`; round-trip `--agent grok` then `--agent codex` restores `AGENTS.md`.
- **Manual Checklist**: spec has no leftover `[Phase Name]` / `[MODIFY] /path/to/file` template tokens; Grok is in the task table; `vendors.manifest.json` matches the spec seed.
