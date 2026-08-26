# Grok Project Rules (ACPS)

Grok auto-loads this file. Full environment guidelines live at `.agentic/config/grok/GROK.md`.

## Source of truth

1. Read `.agentic/README.md`.
2. Treat the active `.agentic/phases/phase-X/spec.md` as the contract.
3. Only edit files listed in your assigned `.agentic/phases/phase-X/tasks/*.md`.

## Lifecycle

1. Plan: `.agentic/records/phase-X/01-planning/grok-plan.md`
2. Review: `.agentic/records/phase-X/02-peer-review/`
3. Wait for `.agentic/records/phase-X/03-approval/sign-off.md` before application code
4. Implement only allocated files
5. Tests: `.agentic/records/phase-X/04-testing/report.md`
6. Walkthrough: `.agentic/records/phase-X/05-acceptance/walkthrough.md`

## This repository

- Hosting standard at repo root; vendor apps in their own folders (`icloud-label/` is vendor 001).
- Phase 0 contracts: `vendors.manifest.json`, iCloud Label CLI flags, `ICloudPhotosClient`, mock fixture date `2024-05-20`.
- Tests for icloud-label must use `--use-mock`. No live Apple ID in CI.
- Do not commit `.env`, credentials, or `downloaded_photos/`.
- Do not rewrite other agents' configs under `.agentic/config/{claude,codex,antigravity,kiro,generic}/`.
- If root `GROK.md` is edited, run `npm run agent:sync -- --save`.
