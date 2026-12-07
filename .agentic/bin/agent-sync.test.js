'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { runCli } = require('./agent-sync');

function fixture(t) {
  const tempRoot = path.resolve(os.tmpdir());
  const root = fs.mkdtempSync(path.join(tempRoot, 'agent-sync-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(root)), tempRoot);
    assert.ok(path.basename(root).startsWith('agent-sync-'));
    fs.rmSync(root, { recursive: true, force: true });
  });

  const write = (rel, content) => {
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };

  write('.agentic/config/claude/CLAUDE.md', '# Claude Rules v1\n');
  write('.agentic/config/antigravity/AGENTS.md', '# Antigravity Rules v1\n');
  write('.agentic/config/codex/AGENTS.md', '# Codex Rules v1\n');
  write('.agentic/config/grok/GROK.md', '# Grok Full Rules v1\n');
  write('.agentic/config/grok/rules/GROK.md', '# Grok Auto Rules v1\n');
  write('.agentic/config/kiro/KIRO.md', '# Kiro Rules v1\n');
  write('.agentic/config/generic/instructions.md', '# Generic Rules v1\n');
  write('.agentic/skills/acps-session/SKILL.md', '# Universal ACPS Skill v1\n');

  return {
    root,
    write,
    read(rel) {
      return fs.readFileSync(path.join(root, rel), 'utf8');
    },
    exists(rel) {
      return fs.existsSync(path.join(root, rel));
    },
    run(args) {
      const logs = [];
      const errs = [];
      const code = runCli(args, root, (l) => logs.push(l), (e) => errs.push(e));
      return { code, output: logs.join('\n'), errors: errs.join('\n') };
    },
  };
}

test('activating an agent mounts its config and syncs acps-session skill', (t) => {
  const f = fixture(t);
  assert.equal(f.run(['--agent', 'claude']).code, 0);
  assert.equal(f.read('CLAUDE.md'), '# Claude Rules v1\n');
  assert.equal(f.read('.claude/skills/acps-session/SKILL.md'), '# Universal ACPS Skill v1\n');

  // Switching to antigravity swaps conflicting root config while keeping non-conflicting skills available
  assert.equal(f.run(['--agent', 'antigravity']).code, 0);
  assert.equal(f.exists('CLAUDE.md'), false);
  assert.equal(f.read('.agents/AGENTS.md'), '# Antigravity Rules v1\n');
  assert.equal(f.read('.agents/skills/acps-session/SKILL.md'), '# Universal ACPS Skill v1\n');
  assert.equal(f.exists('.claude/skills/acps-session/SKILL.md'), true);
});

test('activating grok syncs both root GROK.md, .grok/rules/GROK.md, and .grok/skills', (t) => {
  const f = fixture(t);
  assert.equal(f.run(['--agent', 'grok']).code, 0);
  assert.equal(f.read('GROK.md'), '# Grok Full Rules v1\n');
  assert.equal(f.read('.grok/rules/GROK.md'), '# Grok Auto Rules v1\n');
  assert.equal(f.read('.grok/skills/acps-session/SKILL.md'), '# Universal ACPS Skill v1\n');
});

test('--skills mounts central skills across all vendor skill directories', (t) => {
  const f = fixture(t);
  assert.equal(f.run(['--skills']).code, 0);
  assert.equal(f.exists('.claude/skills/acps-session/SKILL.md'), true);
  assert.equal(f.exists('.agents/skills/acps-session/SKILL.md'), true);
  assert.equal(f.exists('.grok/skills/acps-session/SKILL.md'), true);
  assert.equal(f.exists('.kiro/skills/acps-session/SKILL.md'), true);
});

test('--save persists modified active config and skill back to .agentic and propagates skill', (t) => {
  const f = fixture(t);
  f.run(['--skills']);
  f.run(['--agent', 'claude']);

  f.write('CLAUDE.md', '# Claude Rules v2\n');
  f.write('.claude/skills/acps-session/SKILL.md', '# Universal ACPS Skill v2\n');

  assert.equal(f.run(['--save']).code, 0);
  assert.equal(f.read('.agentic/config/claude/CLAUDE.md'), '# Claude Rules v2\n');
  assert.equal(f.read('.agentic/skills/acps-session/SKILL.md'), '# Universal ACPS Skill v2\n');
  // Propagated to other mounted vendor skill directory
  assert.equal(f.read('.agents/skills/acps-session/SKILL.md'), '# Universal ACPS Skill v2\n');
});

test('--clean removes mounted root configs and skills while preserving .grok/rules/GROK.md', (t) => {
  const f = fixture(t);
  f.run(['--agent', 'grok']);
  f.run(['--skills']);
  assert.equal(f.run(['--clean']).code, 0);
  assert.equal(f.exists('GROK.md'), false);
  assert.equal(f.exists('.claude/skills/acps-session/SKILL.md'), false);
  assert.equal(f.exists('.agents/skills/acps-session/SKILL.md'), false);
  assert.equal(f.exists('.grok/skills/acps-session/SKILL.md'), false);
  assert.equal(f.exists('.grok/rules/GROK.md'), true);
});
