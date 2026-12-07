# Task [ID]: [Task Name]

> **適用範圍**：階段性開發期（Phase Track）。常態維護期（Maintenance Track）請改用 `.agentic/maintenance/template/task-template.md`。

- **Phase**: `phase-X-[slug]`
- **Assigned Agent**: [E.g., Antigravity / Claude / Codex / Grok / Kiro]
- **Reviewer Agent**: [Must be a different Agent assigned by the user]
- **Git Baseline**: `[git rev-parse --short HEAD]`（開工前確認 `git status`，區分他人未提交變更）
- **Target Files**:
  - `[MODIFY] /path/to/file`
  - `[NEW] /path/to/new_file`
- **Dependencies**: [E.g., `task-001` Mock]

---

## 📝 Implementation Progress

- [ ] **Setup & Planning**
  - [ ] Confirm Phase opening `git commit` baseline with user
  - [ ] Write implementation plan (`01-planning/<agent>-plan-task-NNN.md`, ending with `<!-- planning complete -->`)
  - [ ] Obtain user plan approval & assignment in `03-approval/sign-off.md`
- [ ] **Development**
  - [ ] Write contract-compliant Mock client (if needed)
  - [ ] Implement core logic strictly within Target Files
- [ ] **Testing & Independent Code Review**
  - [ ] Run unit/integration tests and record `04-testing/<agent>-report-task-NNN.md`
  - [ ] Submit `02-peer-review/review-request-task-NNN.md` (`<!-- review complete -->`) and resolve Reviewer findings
- [ ] **Handover & Acceptance**
  - [ ] Update `05-acceptance/walkthrough.md` and `05-acceptance/acceptance-card.md`
  - [ ] Paste Acceptance Card to user and record `USER VERIFIED` in `03-approval/sign-off.md` upon explicit confirmation

驗收與三關卡唯一真相：見 `.agentic/records/phase-X/03-approval/sign-off.md` 的本 task 列。

---

## ⚠️ Blockers & Notes
Document any issues, implementation deviations from plan, or dependencies that are blocked.

<!-- planning complete -->
