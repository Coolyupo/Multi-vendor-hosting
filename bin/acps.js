#!/usr/bin/env node
/**
 * @gurubear/acps CLI
 * Zero-dependency scaffolder, upgrader, and runner for the Dual-Track ACPS workflow.
 *
 * Usage:
 *   npx @gurubear/acps init [--track phase|maintenance] [--agent <name>] [--skills] [--no-scripts] [--force]
 *   npx @gurubear/acps upgrade [--with-config]
 *   npx @gurubear/acps status [maintenance|task-M001|phase-0-mvp]
 *   npx @gurubear/acps sync [--agent <name>|--skills|--save|--clean]
 *   npx @gurubear/acps viewer
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PKG_ROOT = path.resolve(__dirname, '..');
const PKG_AGENTIC = path.join(PKG_ROOT, '.agentic');
const PKG_JSON = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));

const { main: runStatus } = require('../.agentic/bin/acps-status');
const { runCli: runSync, buildAgentMap } = require('../.agentic/bin/agent-sync');

const ACPS_SCRIPTS = {
  'acps:status': 'node .agentic/bin/acps-status.js',
  'acps:test': 'node --test .agentic/bin/acps-status.test.js .agentic/bin/agent-sync.test.js',
  'agent:sync': 'node .agentic/bin/agent-sync.js',
  'agent:skills': 'node .agentic/bin/agent-sync.js --skills',
};

function printHelp(log = console.log) {
  log(`
${PKG_JSON.name} v${PKG_JSON.version} — Dual-Track ACPS CLI

Usage:
  acps init [options]       Initialize .agentic/ workflow in current directory
    --track <mode>          "phase" (default, includes phase-0-mvp + maintenance) or "maintenance"
    --agent <name>          Immediately activate an agent (claude|antigravity|codex|kiro|grok|generic)
    --skills                Mount acps-session skill across all vendor skill folders
    --no-scripts            Do not inject acps:* scripts into existing package.json
    --force                 Re-initialize framework files even if .agentic/ exists (preserves records/tasks)

  acps upgrade [options]    Upgrade .agentic/ framework files without touching project phases/tasks/records
    --with-config           Also overwrite .agentic/config/* with latest standard templates

  acps status [scope]       Run ACPS three-gate status check (default: maintenance)
  acps sync [args...]       Run agent-sync (--agent <name> | --skills | --save | --clean)
  acps viewer               Open .agentic/index.html (ACPS Files Record) in default browser
  acps --version | --help   Show version or help
`);
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function ensureGitkeep(dirPath) {
  ensureDir(dirPath);
  const keep = path.join(dirPath, '.gitkeep');
  if (!fs.existsSync(keep)) {
    fs.writeFileSync(keep, '');
  }
}

function copyFileSafe(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function copyDirRecursive(srcDir, destDir, options = {}) {
  const { overwrite = true, skipNames = new Set() } = options;
  if (!fs.existsSync(srcDir)) return 0;
  ensureDir(destDir);
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (skipNames.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(srcPath, destPath, options);
    } else if (entry.isFile()) {
      if (overwrite || !fs.existsSync(destPath)) {
        copyFileSafe(srcPath, destPath);
        count++;
      }
    }
  }
  return count;
}

function mergePackageJsonScripts(cwd, log) {
  const pkgPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    log('[i] No package.json found in target directory (non-Node repo).');
    log('    Use `npx @gurubear/acps status`, `npx @gurubear/acps sync`, or `node .agentic/bin/acps-status.js`.');
    return false;
  }

  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  } catch (err) {
    log(`[!] Skipped package.json script injection (invalid JSON): ${err.message}`);
    return false;
  }

  if (!pkg.scripts || typeof pkg.scripts !== 'object') {
    pkg.scripts = {};
  }

  const added = [];
  for (const [key, cmd] of Object.entries(ACPS_SCRIPTS)) {
    if (!(key in pkg.scripts)) {
      pkg.scripts[key] = cmd;
      added.push(key);
    }
  }

  if (added.length > 0) {
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    log(`[+] Added scripts to package.json: ${added.join(', ')}`);
    return true;
  }

  log('[=] package.json already contains all ACPS scripts.');
  return false;
}

function getFlagValue(args, flag) {
  const idx = args.indexOf(flag);
  if (idx === -1) return null;
  const val = args[idx + 1];
  if (!val || val.startsWith('--')) return '';
  return val;
}

function cmdInit(args, cwd, log, errLog) {
  const trackRaw = getFlagValue(args, '--track');
  const track = trackRaw === null ? 'phase' : trackRaw.toLowerCase();
  if (track !== 'phase' && track !== 'maintenance') {
    errLog(`Error: Invalid --track "${trackRaw}". Use "phase" or "maintenance".`);
    return 1;
  }

  const agentName = getFlagValue(args, '--agent');
  if (agentName === '') {
    errLog('Error: Please provide an agent name after --agent (e.g. --agent claude).');
    return 1;
  }

  const mountAllSkills = args.includes('--skills');
  const noScripts = args.includes('--no-scripts');
  const force = args.includes('--force');

  const targetAgentic = path.join(cwd, '.agentic');
  if (fs.existsSync(targetAgentic) && !force) {
    errLog('Error: .agentic/ already exists in this directory.');
    errLog('       Run `acps upgrade` to safely update framework files without overwriting project records,');
    errLog('       or pass `--force` to re-initialize missing framework files.');
    return 1;
  }

  // 1. Core framework files & templates (always installed)
  const coreFiles = ['README.md', 'index.html'];
  for (const rel of coreFiles) {
    copyFileSafe(path.join(PKG_AGENTIC, rel), path.join(targetAgentic, rel));
  }

  const coreDirs = [
    'assets',
    'bin',
    'config',
    'skills',
    path.join('phases', 'template'),
    path.join('records', 'template'),
    path.join('maintenance', 'template'),
  ];
  for (const rel of coreDirs) {
    copyDirRecursive(path.join(PKG_AGENTIC, rel), path.join(targetAgentic, rel), { overwrite: true });
  }
  copyFileSafe(
    path.join(PKG_AGENTIC, 'maintenance', 'README.md'),
    path.join(targetAgentic, 'maintenance', 'README.md')
  );

  // 2. Maintenance skeleton (never overwrite existing project backlog/tasks)
  ensureGitkeep(path.join(targetAgentic, 'maintenance', 'tasks'));
  ensureGitkeep(path.join(targetAgentic, 'records', 'maintenance'));
  const backlogDest = path.join(targetAgentic, 'records', 'maintenance-backlog.md');
  if (!fs.existsSync(backlogDest)) {
    copyFileSafe(path.join(PKG_AGENTIC, 'records', 'maintenance-backlog.md'), backlogDest);
  }

  // 3. Optional Phase Track starter (phase-0-mvp) when track === 'phase'
  if (track === 'phase') {
    copyDirRecursive(
      path.join(PKG_AGENTIC, 'phases', 'phase-0-mvp'),
      path.join(targetAgentic, 'phases', 'phase-0-mvp'),
      { overwrite: false }
    );
    copyDirRecursive(
      path.join(PKG_AGENTIC, 'records', 'phase-0-mvp'),
      path.join(targetAgentic, 'records', 'phase-0-mvp'),
      { overwrite: false }
    );
    for (const sub of ['01-planning', '02-peer-review', '03-approval', '04-testing', '05-acceptance']) {
      ensureGitkeep(path.join(targetAgentic, 'records', 'phase-0-mvp', sub));
    }
  }

  // 4. Grok companion rule (auto-loaded by Grok)
  const grokRuleSrc = path.join(PKG_AGENTIC, 'config', 'grok', 'rules', 'GROK.md');
  const grokRuleDest = path.join(cwd, '.grok', 'rules', 'GROK.md');
  if (fs.existsSync(grokRuleSrc) && !fs.existsSync(grokRuleDest)) {
    copyFileSafe(grokRuleSrc, grokRuleDest);
  }

  log(`[✓] Initialized ACPS (${track} track) in ${targetAgentic}`);

  // 5. Merge package.json scripts if present
  if (!noScripts) {
    mergePackageJsonScripts(cwd, log);
  }

  // 6. Optional agent activation / skill mounting
  if (mountAllSkills) {
    const code = runSync(['--skills'], cwd, log, errLog);
    if (code !== 0) return code;
  }
  if (agentName) {
    const code = runSync(['--agent', agentName], cwd, log, errLog);
    if (code !== 0) return code;
  }

  log('');
  log('Next steps:');
  log('  1. Run `git commit` before opening your first Phase to lock a clean rollback baseline.');
  log('  2. Open `.agentic/index.html` (or run `acps viewer`) to browse ACPS docs & diagrams.');
  if (!agentName) {
    log('  3. Activate your coding agent: `acps sync --agent <claude|antigravity|codex|grok|kiro>`');
  }
  return 0;
}

function cmdUpgrade(args, cwd, log, errLog) {
  const withConfig = args.includes('--with-config');
  const targetAgentic = path.join(cwd, '.agentic');

  if (!fs.existsSync(targetAgentic)) {
    errLog('Error: .agentic/ not found in this directory. Run `acps init` first.');
    return 1;
  }

  const updated = [];

  // Always upgrade framework-owned assets, binaries, docs, skills, and templates
  const fileTargets = [
    'README.md',
    'index.html',
    path.join('maintenance', 'README.md'),
  ];
  for (const rel of fileTargets) {
    const src = path.join(PKG_AGENTIC, rel);
    if (fs.existsSync(src)) {
      copyFileSafe(src, path.join(targetAgentic, rel));
      updated.push(`.agentic/${rel.replace(/\\/g, '/')}`);
    }
  }

  const dirTargets = [
    'assets',
    'bin',
    'skills',
    path.join('phases', 'template'),
    path.join('records', 'template'),
    path.join('maintenance', 'template'),
  ];
  for (const rel of dirTargets) {
    const copied = copyDirRecursive(path.join(PKG_AGENTIC, rel), path.join(targetAgentic, rel), { overwrite: true });
    if (copied > 0) updated.push(`.agentic/${rel.replace(/\\/g, '/')}/ (${copied} files)`);
  }

  if (withConfig) {
    const copied = copyDirRecursive(
      path.join(PKG_AGENTIC, 'config'),
      path.join(targetAgentic, 'config'),
      { overwrite: true }
    );
    updated.push(`.agentic/config/ (${copied} files)`);
  } else {
    log('[i] Preserved .agentic/config/ (pass --with-config to overwrite agent rule templates).');
  }

  // Ensure maintenance skeleton dirs exist without overwriting any existing tasks/records/backlog
  ensureGitkeep(path.join(targetAgentic, 'maintenance', 'tasks'));
  ensureGitkeep(path.join(targetAgentic, 'records', 'maintenance'));

  // Re-propagate updated SKILL.md to any ALREADY-mounted vendor skill folders
  const agentMap = buildAgentMap(cwd);
  const visitedSkillDirs = new Set();
  for (const cfg of Object.values(agentMap)) {
    if (!cfg.skillDir || visitedSkillDirs.has(cfg.skillDir)) continue;
    visitedSkillDirs.add(cfg.skillDir);
    const mountedAcpsSkill = path.join(cfg.skillDir, 'acps-session');
    if (fs.existsSync(mountedAcpsSkill)) {
      copyDirRecursive(
        path.join(targetAgentic, 'skills', 'acps-session'),
        mountedAcpsSkill,
        { overwrite: true }
      );
      updated.push(`${path.relative(cwd, mountedAcpsSkill).replace(/\\/g, '/')}/`);
    }
  }

  log(`[✓] Upgraded ACPS framework to v${PKG_JSON.version} (project phases, tasks, records, and backlog preserved):`);
  for (const item of updated) {
    log(`    • ${item}`);
  }
  return 0;
}

function cmdViewer(cwd, log, errLog) {
  const viewerPath = path.join(cwd, '.agentic', 'index.html');
  if (!fs.existsSync(viewerPath)) {
    errLog(`Error: Viewer not found at ${viewerPath}. Run \`acps init\` first.`);
    return 1;
  }

  log(`Opening ACPS Files Record: ${viewerPath}`);
  let cmd;
  let cmdArgs;
  if (process.platform === 'win32') {
    cmd = 'cmd';
    cmdArgs = ['/c', 'start', '', viewerPath];
  } else if (process.platform === 'darwin') {
    cmd = 'open';
    cmdArgs = [viewerPath];
  } else {
    cmd = 'xdg-open';
    cmdArgs = [viewerPath];
  }

  const child = spawn(cmd, cmdArgs, { detached: true, stdio: 'ignore' });
  child.unref();
  return 0;
}

function run(argv, cwd = process.cwd(), log = console.log, errLog = console.error) {
  const [command, ...rest] = argv;
  if (!command || command === '--help' || command === '-h' || command === 'help') {
    printHelp(log);
    return 0;
  }
  if (command === '--version' || command === '-v') {
    log(`${PKG_JSON.name} v${PKG_JSON.version}`);
    return 0;
  }

  switch (command) {
    case 'init':
      return cmdInit(rest, cwd, log, errLog);
    case 'upgrade':
      return cmdUpgrade(rest, cwd, log, errLog);
    case 'status': {
      const targetAgentic = path.join(cwd, '.agentic');
      if (!fs.existsSync(targetAgentic)) {
        errLog('Error: .agentic/ not found in this directory. Run `acps init` first.');
        return 2;
      }
      return runStatus(rest[0], targetAgentic, log);
    }
    case 'sync':
      return runSync(rest, cwd, log, errLog);
    case 'viewer':
      return cmdViewer(cwd, log, errLog);
    default:
      errLog(`Error: Unknown command "${command}".`);
      printHelp(log);
      return 1;
  }
}

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2));
}

module.exports = { run, ACPS_SCRIPTS };
