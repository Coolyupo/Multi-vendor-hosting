# Code Review: [Reviewer Agent] on [Author Agent]'s [Task ID]

> Plan 僅由使用者審閱核可；Agent 之間的 Peer Review 專注於實作與測試完成後的**獨立 Code Review**。

Reviewer: [Reviewer Agent Name]
Author: [Author Agent Name]
Track / Task: [Maintenance / `task-MNNN`，或 Phase Track / `phase-X` `task-XXX`]
Approved task / plan: [Links and approved plan version]
Scope: [review-request path and actual changed files]
Reviewed Git baseline / diff: [Base Commit `<hash>`, `git diff` scope, and file hashes if concurrent worktree edits exist]
Date: [YYYY-MM-DD]

---

## 📊 ACPS Status Context
```text
[Paste output of `npm run acps:status -- <task-MNNN or phase-X>` here as background context]
```

## 🔍 Review Checklist

- [ ] **Independent Review**: Reviewer did not implement this task and is assigned by the user.
- [ ] **Interface & Plan Match**: Actual changes match the approved task/plan and contracts (`spec.md` where applicable).
- [ ] **Module Boundary & Git Hygiene**: `git diff` / `git status` confirms changes stay strictly within approved Target Files and preserve unrelated work.
- [ ] **Correctness & Security**: Edge cases, regression risks, concurrency, error handling, and relevant security risks are addressed.
- [ ] **Testing Evidence**: Executed tests cover the relevant risks; unrun checks and mock-only limitations are explicit.

## 💬 Detailed Comments & Feedback

### Major Issues / Blockers
> [!WARNING]
> List blocking implementation defects, contract violations, or security issues. Each finding needs `path:line`, problem, impact, and suggested fix. Write "None" if none.

### Minor Suggestions / Improvements
> [!NOTE]
> Performance suggestions, refactoring tips, or optional test cases. State disposition if remaining.

## 🏁 Verdict
Write exactly one verdict: **APPROVED** or **REQUEST_CHANGES**.

- **APPROVED**: The reviewed implementation is ready for an acceptance card; this does not substitute for user acceptance.
- **REQUEST_CHANGES**: Resolve the blocking findings, retest, and submit the updated implementation for independent re-review.

Do not approve with unresolved Major findings.
Reviewer writes only this review; the implementer records `REVIEWED` from the verdict in `sign-off.md`. `USER VERIFIED` requires the user's explicit real-machine acceptance reply.

## Re-review evidence (For Round 2+)

[Link the author's response in the test report or review request, `git diff` of fixes, retest evidence, and CLOSED / OPEN status of each prior finding. Preserve prior review history.]

<!-- review complete -->
