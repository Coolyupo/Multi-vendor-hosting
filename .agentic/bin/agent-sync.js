#!/usr/bin/env node
/**
 * Agent Sync Script (Node.js)
 * Synchronizes configuration files and ACPS skills between `.agentic/`
 * and workspace-level agent configuration / skill discovery directories.
 *
 * Usage:
 *   node .agentic/bin/agent-sync.js --agent <claude|antigravity|codex|kiro|grok|generic>
 *   node .agentic/bin/agent-sync.js --skills
 *   node .agentic/bin/agent-sync.js --save
 *   node .agentic/bin/agent-sync.js --clean
 */
'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_ROOT = path.resolve(__dirname, '../../');

function buildAgentMap(rootDir) {
  const configDir = path.join(rootDir, '.agentic', 'config');
  return {
    claude: {
      src: path.join(configDir, 'claude', 'CLAUDE.md'),
      dest: path.join(rootDir, 'CLAUDE.md'),
      skillDir: path.join(rootDir, '.claude', 'skills'),
    },
    antigravity: {
      src: path.join(configDir, 'antigravity', 'AGENTS.md'),
      dest: path.join(rootDir, '.agents', 'AGENTS.md'),
      skillDir: path.join(rootDir, '.agents', 'skills'),
    },
    codex: {
      src: path.join(configDir, 'codex', 'AGENTS.md'),
      dest: path.join(rootDir, 'AGENTS.md'),
      skillDir: path.join(rootDir, '.agents', 'skills'),
    },
    kiro: {
      src: path.join(configDir, 'kiro', 'KIRO.md'),
      dest: path.join(rootDir, 'KIRO.md'),
      skillDir: path.join(rootDir, '.kiro', 'skills'),
    },
    grok: {
      src: path.join(configDir, 'grok', 'GROK.md'),
      dest: path.join(rootDir, 'GROK.md'),
      skillDir: path.join(rootDir, '.grok', 'skills'),
      extraSync: [
        {
          src: path.join(configDir, 'grok', 'rules', 'GROK.md'),
          dest: path.join(rootDir, '.grok', 'rules', 'GROK.md'),
          persistOnClean: true,
        },
      ],
    },
    generic: {
      src: path.join(configDir, 'generic', 'instructions.md'),
      dest: path.join(rootDir, 'INSTRUCTIONS.md'),
      skillDir: null,
    },
  };
}

function printHelp(log = console.log) {
  log(`
Agent Sync CLI Helper:
  --agent <name>   Activate config + ACPS skills for an agent (claude, antigravity, codex, kiro, grok, generic)
  --skills         Mount .agentic/skills/* into all vendor skill folders (.claude, .agents, .grok, .kiro)
  --save           Save active workspace config, skills, and Grok rules back to .agentic/
  --clean          Remove active mounted root configs and mounted ACPS skills from workspace
  --help           Print this help menu
`);
}

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return 0;
  fs.mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      ensureDir(destPath);
      fs.copyFileSync(srcPath, destPath);
      count++;
    }
  }
  return count;
}

function listCentralSkillNames(rootDir) {
  const skillsSrc = path.join(rootDir, '.agentic', 'skills');
  if (!fs.existsSync(skillsSrc)) return [];
  return fs
    .readdirSync(skillsSrc, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function removeEmptyParents(dirPath, stopAt) {
  let current = dirPath;
  const resolvedStop = path.resolve(stopAt);
  while (path.resolve(current) !== resolvedStop && path.resolve(current).startsWith(resolvedStop + path.sep)) {
    if (!fs.existsSync(current)) {
      current = path.dirname(current);
      continue;
    }
    if (fs.readdirSync(current).length === 0) {
      fs.rmdirSync(current);
      current = path.dirname(current);
    } else {
      break;
    }
  }
}

function cleanMountedConfigs(rootDir, agentMap, log = console.log) {
  for (const [key, cfg] of Object.entries(agentMap)) {
    if (fs.existsSync(cfg.dest)) {
      fs.unlinkSync(cfg.dest);
      log(`[-] Removed active configuration for ${key}: ${cfg.dest}`);
      removeEmptyParents(path.dirname(cfg.dest), rootDir);
    }
  }
}

function cleanMountedSkills(rootDir, agentMap, log = console.log) {
  const skillNames = listCentralSkillNames(rootDir);
  const visitedSkillDirs = new Set();
  for (const cfg of Object.values(agentMap)) {
    if (!cfg.skillDir || visitedSkillDirs.has(cfg.skillDir)) continue;
    visitedSkillDirs.add(cfg.skillDir);
    for (const skillName of skillNames) {
      const mountedSkill = path.join(cfg.skillDir, skillName);
      if (fs.existsSync(mountedSkill)) {
        fs.rmSync(mountedSkill, { recursive: true, force: true });
        log(`[-] Removed mounted skill: ${mountedSkill}`);
      }
    }
    removeEmptyParents(cfg.skillDir, rootDir);
  }
}

function mountSkillsToDir(rootDir, targetSkillDir, log = console.log) {
  if (!targetSkillDir) return 0;
  const skillsSrc = path.join(rootDir, '.agentic', 'skills');
  if (!fs.existsSync(skillsSrc)) return 0;
  let total = 0;
  for (const skillName of listCentralSkillNames(rootDir)) {
    const src = path.join(skillsSrc, skillName);
    const dest = path.join(targetSkillDir, skillName);
    const copied = copyDirRecursive(src, dest);
    if (copied > 0) {
      log(`[+] Synced skill "${skillName}" -> ${dest}`);
      total += copied;
    }
  }
  return total;
}

function syncAllVendorSkills(rootDir, agentMap, log = console.log) {
  const visited = new Set();
  let total = 0;
  for (const cfg of Object.values(agentMap)) {
    if (!cfg.skillDir || visited.has(cfg.skillDir)) continue;
    visited.add(cfg.skillDir);
    total += mountSkillsToDir(rootDir, cfg.skillDir, log);
  }
  return total;
}

function activateAgent(agentName, rootDir, agentMap, log = console.log) {
  const target = agentMap[agentName];
  if (!target) {
    throw new Error(`Unknown agent type "${agentName}". Available: ${Object.keys(agentMap).join(', ')}`);
  }
  if (!fs.existsSync(target.src)) {
    throw new Error(`Configuration source template not found at ${target.src}`);
  }

  // Clean conflicting root-level configurations while preserving non-conflicting vendor skill folders
  cleanMountedConfigs(rootDir, agentMap, log);

  ensureDir(target.dest);
  fs.copyFileSync(target.src, target.dest);
  log(`[+] Activated Agent "${agentName}": Copied to ${target.dest}`);

  if (target.extraSync) {
    for (const extra of target.extraSync) {
      if (fs.existsSync(extra.src)) {
        ensureDir(extra.dest);
        fs.copyFileSync(extra.src, extra.dest);
        log(`[+] Synced companion rule: ${extra.dest}`);
      }
    }
  }

  if (target.skillDir) {
    mountSkillsToDir(rootDir, target.skillDir, log);
  }
}

function saveBack(rootDir, agentMap, log = console.log) {
  let savedCount = 0;
  const activeSkillDirs = new Set();

  for (const cfg of Object.values(agentMap)) {
    if (fs.existsSync(cfg.dest)) {
      ensureDir(cfg.src);
      fs.copyFileSync(cfg.dest, cfg.src);
      log(`[★] Saved config changes back: ${cfg.dest} -> ${cfg.src}`);
      savedCount++;
      if (cfg.skillDir) activeSkillDirs.add(cfg.skillDir);
    }
    if (cfg.extraSync) {
      for (const extra of cfg.extraSync) {
        if (fs.existsSync(extra.dest) && fs.existsSync(extra.src)) {
          const destText = fs.readFileSync(extra.dest, 'utf8');
          const srcText = fs.readFileSync(extra.src, 'utf8');
          if (destText !== srcText) {
            fs.copyFileSync(extra.dest, extra.src);
            log(`[★] Saved companion rule back: ${extra.dest} -> ${extra.src}`);
            savedCount++;
          }
        }
      }
    }
  }

  // Save modified skill files from active agent skill directories (or any mounted skill dir if none active)
  const skillsSrc = path.join(rootDir, '.agentic', 'skills');
  const candidateDirs = activeSkillDirs.size > 0
    ? [...activeSkillDirs]
    : [...new Set(Object.values(agentMap).map((c) => c.skillDir).filter(Boolean))];

  for (const skillDir of candidateDirs) {
    for (const skillName of listCentralSkillNames(rootDir)) {
      const mountedSkillMd = path.join(skillDir, skillName, 'SKILL.md');
      const centralSkillMd = path.join(skillsSrc, skillName, 'SKILL.md');
      if (fs.existsSync(mountedSkillMd) && fs.existsSync(centralSkillMd)) {
        const mountedContent = fs.readFileSync(mountedSkillMd, 'utf8');
        const centralContent = fs.readFileSync(centralSkillMd, 'utf8');
        if (mountedContent !== centralContent) {
          fs.copyFileSync(mountedSkillMd, centralSkillMd);
          log(`[★] Saved skill changes back: ${mountedSkillMd} -> ${centralSkillMd}`);
          savedCount++;
          // Re-propagate updated central skill to any other currently mounted skill folders
          for (const otherDir of new Set(Object.values(agentMap).map((c) => c.skillDir).filter(Boolean))) {
            const otherSkillMd = path.join(otherDir, skillName, 'SKILL.md');
            if (otherDir !== skillDir && fs.existsSync(otherSkillMd)) {
              fs.copyFileSync(centralSkillMd, otherSkillMd);
              log(`[↻] Propagated updated skill to: ${otherSkillMd}`);
            }
          }
          break;
        }
      }
    }
  }

  if (savedCount === 0) {
    log('[!] No active configuration or modified skill found in workspace to save.');
  }
  return savedCount;
}

function runCli(args, rootDir = DEFAULT_ROOT, log = console.log, errLog = console.error) {
  const agentMap = buildAgentMap(rootDir);
  const agentIndex = args.indexOf('--agent');
  const skillsIndex = args.indexOf('--skills');
  const saveIndex = args.indexOf('--save');
  const cleanIndex = args.indexOf('--clean');
  const helpIndex = Math.max(args.indexOf('--help'), args.indexOf('-h'));

  if (helpIndex !== -1 || args.length === 0) {
    printHelp(log);
    return 0;
  }

  try {
    if (cleanIndex !== -1) {
      cleanMountedConfigs(rootDir, agentMap, log);
      cleanMountedSkills(rootDir, agentMap, log);
      log('[✓] Workspace cleaned.');
      return 0;
    }

    if (agentIndex !== -1) {
      const agentName = args[agentIndex + 1];
      if (!agentName || agentName.startsWith('--')) {
        errLog('Error: Please specify the agent name. E.g., --agent claude');
        return 1;
      }
      activateAgent(agentName.toLowerCase(), rootDir, agentMap, log);
      return 0;
    }

    if (skillsIndex !== -1) {
      syncAllVendorSkills(rootDir, agentMap, log);
      log('[✓] All vendor skill directories synchronized.');
      return 0;
    }

    if (saveIndex !== -1) {
      saveBack(rootDir, agentMap, log);
      return 0;
    }

    errLog('Error: Invalid command argument.');
    printHelp(log);
    return 1;
  } catch (err) {
    errLog(`Error: ${err.message || err}`);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = runCli(process.argv.slice(2));
}

module.exports = { runCli, buildAgentMap };
