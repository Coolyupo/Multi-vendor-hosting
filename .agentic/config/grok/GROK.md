# Grok Build Environment Guidelines (ACPS)

This project follows the **Agent-Cooperative Project Specification (ACPS)**. Grok (xAI) is a first-class coding agent here, alongside Claude, Codex, Antigravity, and Kiro.

Grok auto-loads repository instruction files named `AGENTS.md` / `Agents.md` and every `*.md` file under `.grok/rules/`. Keep this file and `.grok/rules/GROK.md` aligned. If you change the activated root `GROK.md`, run `npm run agent:sync -- --save`.

## Build and Test Commands

- **Agent Sync**: `npm run agent:sync -- --agent grok` (mounts this file to root `GROK.md`)
- **Save config back**: `npm run agent:sync -- --save`
- **Repo test placeholder**: `npm test`
- **Vendor app (icloud-label)**: `icloud-label/.venv/bin/python -m pytest` (after the vendor app is scaffolded)
- **Vendor dry-run**: `icloud-label/.venv/bin/python icloud_labeler.py --date YYYY-MM-DD --dry-run`

## Development Flow

1. **Planning First**:
   - Read `.agentic/README.md` and the active phase spec at `.agentic/phases/phase-X/spec.md`.
   - Write the implementation plan to `.agentic/records/phase-X/01-planning/grok-plan.md`.
   - Self-review against the spec, or peer-review another agent, under `.agentic/records/phase-X/02-peer-review/`.
   - Wait for user sign-off in `.agentic/records/phase-X/03-approval/sign-off.md` before modifying application code.

2. **Parallel Development**:
   - Treat the phase `spec.md` as the contract for shared interfaces, types, schemas, and mocks.
   - If a dependency is unfinished, implement mocks that follow the documented contract — do not block on other agents.
   - Only modify files explicitly assigned to your task in `.agentic/phases/phase-X/tasks/`.
   - Prefer branch `agent/grok/<feat-name>`.

3. **Verification & Handoff**:
   - Run the tests named in the spec and log results in `.agentic/records/phase-X/04-testing/report.md`.
   - Prepare acceptance walkthrough at `.agentic/records/phase-X/05-acceptance/walkthrough.md`.

## Grok-Specific Conventions

- Use `.grok/rules/` for durable, auto-loaded Grok instructions. Do not put secrets there.
- Use `.grok/skills/` only for project-scoped repeatable workflows; keep ACPS lifecycle rules in this file / `.grok/rules/`.
- Do not overwrite another agent's root config (`CLAUDE.md`, `KIRO.md`, Codex `AGENTS.md`) except via `npm run agent:sync -- --agent grok`, which is designed to swap the active mount.
- Never commit `.env`, Apple ID credentials, iCloud session cookies, or `downloaded_photos/`.
- The first hosted vendor app is Python (`icloud-label/`). Match existing Python style there; do not introduce a second language into that folder.
- Hosting-standard files (ACPS, vendor manifest, gitignore) stay at the repository root; vendor application code stays inside its vendor folder.

## Self-Review Checklist

Before requesting approval, verify:

- [ ] Plan stays within assigned file boundaries
- [ ] Interfaces match the phase spec
- [ ] Mocks (if any) follow the contract
- [ ] No overlapping edits with other agents
- [ ] No secrets or local session files in the proposed change set
