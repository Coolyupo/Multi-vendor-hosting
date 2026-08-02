# Kiro CLI Environment Guidelines (ACPS)

This project follows the **Agent-Cooperative Project Specification (ACPS)**. Kiro operates as a collaborative development partner within this multi-agent framework.

## Build and Test Commands

- **Lint**: `npm run lint` (or project equivalent)
- **Test**: `npm test` or `npm run test`
- **Build**: `npm run build`
- **Agent Sync**: `npm run agent:sync -- --save` (Syncs changes to KIRO.md back to `.agentic/config/kiro/KIRO.md`)

## Development Flow

1. **Planning First**:
   - Read `.agentic/README.md` and the active phase spec at `.agentic/phases/phase-X/spec.md`.
   - Write implementation plan to `.agentic/records/phase-X/01-planning/kiro-plan.md`.
   - Wait for user sign-off in `.agentic/records/phase-X/03-approval/sign-off.md` before modifying code.

2. **Parallel Development**:
   - Treat the phase `spec.md` as the contract for shared interfaces, types, and schemas.
   - If a dependency is unfinished, implement mocks that follow the documented contract — don't block on other agents.
   - Only modify files explicitly assigned to your task in `phases/phase-X/tasks/`.

3. **Verification & Handoff**:
   - Run tests and log results in `.agentic/records/phase-X/04-testing/report.md`.
   - Prepare acceptance walkthrough at `.agentic/records/phase-X/05-acceptance/walkthrough.md`.

## Code Style

- Match the project's existing conventions (language, framework, formatting).
- Prefer focused, reversible edits. Verify with the repository's documented commands.
- Keep responses concise. Use plain text for prose, code blocks for code.
- Default to action for well-scoped tasks; plan before multi-file or unfamiliar changes.

## Self-Review Checklist

Before requesting approval, verify:
- [ ] Plan stays within assigned file boundaries
- [ ] Interfaces match the phase spec
- [ ] Mocks (if any) follow the contract
- [ ] No overlapping edits with other agents
