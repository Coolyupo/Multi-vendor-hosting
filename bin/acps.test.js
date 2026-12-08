'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { run } = require('./acps');

function makeSandbox(t) {
  const tempRoot = path.resolve(os.tmpdir());
  const dir = fs.mkdtempSync(path.join(tempRoot, 'acps-cli-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(dir)), tempRoot);
    assert.ok(path.basename(dir).startsWith('acps-cli-'));
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return {
    dir,
    write(rel, content) {
      const target = path.join(dir, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, 'utf8');
    },
    read(rel) {
      return fs.readFileSync(path.join(dir, rel), 'utf8');
    },
    exists(rel) {
      return fs.existsSync(path.join(dir, rel));
    },
    exec(argv) {
      const out = [];
      const err = [];
      const code = run(argv, dir, (l) => out.push(l), (e) => err.push(e));
      return { code, out: out.join('\n'), err: err.join('\n') };
    },
  };
}

test('acps init (default phase track) scaffolds non-Node repo without creating package.json', (t) => {
  const sb = makeSandbox(t);
  const res = sb.exec(['init']);
  assert.equal(res.code, 0, res.err);
  assert.equal(sb.exists('package.json'), false);
  assert.equal(sb.exists('.agentic/README.md'), true);
  assert.equal(sb.exists('.agentic/index.html'), true);
  assert.equal(sb.exists('.agentic/assets/01-dual-track-lifecycle.svg'), true);
  assert.equal(sb.exists('.agentic/assets/06-phase0-artifacts-flow.svg'), true);
  assert.equal(sb.exists('.agentic/skills/acps-session/SKILL.md'), true);
  assert.equal(sb.exists('.agentic/phases/phase-0-mvp/spec.md'), true);
  assert.equal(sb.exists('.agentic/records/phase-0-mvp/03-approval/sign-off.md'), true);
  assert.equal(sb.exists('.agentic/maintenance/README.md'), true);
  assert.equal(sb.exists('.agentic/maintenance/tasks/.gitkeep'), true);
  assert.equal(sb.exists('.agentic/records/maintenance/.gitkeep'), true);
  assert.equal(sb.exists('.agentic/records/maintenance-backlog.md'), true);
  assert.equal(sb.exists('.grok/rules/GROK.md'), true);

  // Status works directly via CLI wrapper
  assert.equal(sb.exec(['status']).code, 0);
  assert.equal(sb.exec(['status', 'phase-0-mvp']).code, 0);
});

test('acps init --track maintenance --agent claude merges package.json scripts and skips phase-0-mvp', (t) => {
  const sb = makeSandbox(t);
  sb.write('package.json', JSON.stringify({
    name: 'my-existing-app',
    version: '0.1.0',
    scripts: { dev: 'vite', test: 'vitest' },
  }, null, 2));

  const res = sb.exec(['init', '--track', 'maintenance', '--agent', 'claude']);
  assert.equal(res.code, 0, res.err);
  assert.equal(sb.exists('.agentic/phases/phase-0-mvp/spec.md'), false);
  assert.equal(sb.exists('.agentic/maintenance/README.md'), true);
  assert.equal(sb.exists('CLAUDE.md'), true);
  assert.equal(sb.exists('.claude/skills/acps-session/SKILL.md'), true);

  const pkg = JSON.parse(sb.read('package.json'));
  assert.equal(pkg.name, 'my-existing-app');
  assert.equal(pkg.scripts.dev, 'vite');
  assert.equal(pkg.scripts.test, 'vitest');
  assert.equal(pkg.scripts['acps:status'], 'node .agentic/bin/acps-status.js');
  assert.equal(pkg.scripts['agent:sync'], 'node .agentic/bin/agent-sync.js');
});

test('acps init refuses to overwrite existing .agentic without --force', (t) => {
  const sb = makeSandbox(t);
  assert.equal(sb.exec(['init']).code, 0);
  const second = sb.exec(['init']);
  assert.equal(second.code, 1);
  assert.match(second.err, /acps upgrade/);
});

test('acps upgrade updates framework files and mounted skills while preserving project records & custom config', (t) => {
  const sb = makeSandbox(t);
  assert.equal(sb.exec(['init', '--agent', 'claude']).code, 0);

  // Simulate project-specific records, backlog, phase spec, custom config, and outdated framework files
  sb.write('.agentic/maintenance/tasks/task-M001-demo.md', '# Custom Task M001\n');
  sb.write('.agentic/records/maintenance/task-M001/03-approval/sign-off.md',
    '| `task-M001` | Demo | Claude | plan.md | [x] APPROVED · [x] REVIEWED · [x] USER VERIFIED · **DONE** |\n');
  sb.write('.agentic/records/maintenance-backlog.md', '# Custom Backlog\n');
  sb.write('.agentic/phases/phase-0-mvp/spec.md', '# Custom Phase 0 Spec\n');
  sb.write('.agentic/config/claude/CLAUDE.md', '# Custom Project Claude Rules\n');
  sb.write('.agentic/index.html', '<!-- outdated viewer -->');
  sb.write('.agentic/skills/acps-session/SKILL.md', '# Outdated Skill\n');
  sb.write('.claude/skills/acps-session/SKILL.md', '# Outdated Skill\n');

  const up = sb.exec(['upgrade']);
  assert.equal(up.code, 0, up.err);

  // Project data & custom config MUST be preserved
  assert.equal(sb.read('.agentic/maintenance/tasks/task-M001-demo.md'), '# Custom Task M001\n');
  assert.equal(sb.read('.agentic/records/maintenance-backlog.md'), '# Custom Backlog\n');
  assert.equal(sb.read('.agentic/phases/phase-0-mvp/spec.md'), '# Custom Phase 0 Spec\n');
  assert.equal(sb.read('.agentic/config/claude/CLAUDE.md'), '# Custom Project Claude Rules\n');

  // Framework files & mounted skill MUST be updated
  assert.match(sb.read('.agentic/index.html'), /ACPS Files Record/);
  assert.match(sb.read('.agentic/skills/acps-session/SKILL.md'), /acps-session/);
  assert.equal(
    sb.read('.claude/skills/acps-session/SKILL.md'),
    sb.read('.agentic/skills/acps-session/SKILL.md')
  );

  // --with-config overwrites config templates while still preserving tasks/records
  assert.equal(sb.exec(['upgrade', '--with-config']).code, 0);
  assert.match(sb.read('.agentic/config/claude/CLAUDE.md'), /Claude Code Environment Guidelines/);
  assert.equal(sb.read('.agentic/maintenance/tasks/task-M001-demo.md'), '# Custom Task M001\n');
});

test('acps sync wrapper switches agents directly in target workspace', (t) => {
  const sb = makeSandbox(t);
  assert.equal(sb.exec(['init']).code, 0);
  const res = sb.exec(['sync', '--agent', 'antigravity']);
  assert.equal(res.code, 0, res.err);
  assert.equal(sb.exists('.agents/AGENTS.md'), true);
  assert.equal(sb.exists('.agents/skills/acps-session/SKILL.md'), true);
});
