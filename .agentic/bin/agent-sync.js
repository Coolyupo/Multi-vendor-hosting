#!/usr/bin/env node

/**
 * Agent Sync Script (Node.js)
 * Helps synchronize configuration files between the central .agentic/config/
 * folder and active root-level agent configuration paths.
 * 
 * Usage:
 *   node agent-sync.js --agent claude
 *   node agent-sync.js --agent antigravity
 *   node agent-sync.js --agent codex
 *   node agent-sync.js --agent kiro
 *   node agent-sync.js --agent grok
 *   node agent-sync.js --agent generic
 *   node agent-sync.js --save
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '../../');
const configDir = path.join(rootDir, '.agentic', 'config');

const AGENT_MAP = {
  claude: {
    src: path.join(configDir, 'claude', 'CLAUDE.md'),
    dest: path.join(rootDir, 'CLAUDE.md')
  },
  antigravity: {
    src: path.join(configDir, 'antigravity', 'AGENTS.md'),
    dest: path.join(rootDir, '.agents', 'AGENTS.md')
  },
  codex: {
    src: path.join(configDir, 'codex', 'AGENTS.md'),
    dest: path.join(rootDir, 'AGENTS.md')
  },
  kiro: {
    src: path.join(configDir, 'kiro', 'KIRO.md'),
    dest: path.join(rootDir, 'KIRO.md')
  },
  grok: {
    src: path.join(configDir, 'grok', 'GROK.md'),
    dest: path.join(rootDir, 'GROK.md')
  },
  generic: {
    src: path.join(configDir, 'generic', 'instructions.md'),
    dest: path.join(rootDir, 'INSTRUCTIONS.md')
  }
};

function printHelp() {
  console.log(`
Agent Sync CLI Helper:
  --agent <name>   Activate and sync configuration for a specific agent (options: claude, antigravity, codex, kiro, grok, generic)
  --save           Sync changes from active workspace configs back to .agentic/config/
  --clean          Remove all active configurations from root directories
  --help           Print this help menu
`);
}

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function cleanAllDestinations() {
  Object.keys(AGENT_MAP).forEach((key) => {
    const { dest } = AGENT_MAP[key];
    if (fs.existsSync(dest)) {
      fs.unlinkSync(dest);
      console.log(`[-] Removed active configuration for ${key}: ${dest}`);
      
      // Clean parent dir if empty (e.g. .agents/)
      const parentDir = path.dirname(dest);
      if (parentDir !== rootDir && fs.existsSync(parentDir)) {
        const files = fs.readdirSync(parentDir);
        if (files.length === 0) {
          fs.rmdirSync(parentDir);
          console.log(`[-] Removed empty directory: ${parentDir}`);
        }
      }
    }
  });
}

function activateAgent(agentName) {
  const target = AGENT_MAP[agentName];
  if (!target) {
    console.error(`Error: Unknown agent type "${agentName}". Available: ${Object.keys(AGENT_MAP).join(', ')}`);
    process.exit(1);
  }

  // Clean existing configurations first to avoid multi-agent config conflicts in root
  cleanAllDestinations();

  if (!fs.existsSync(target.src)) {
    console.error(`Error: Configuration source template not found at ${target.src}`);
    process.exit(1);
  }

  ensureDir(target.dest);
  fs.copyFileSync(target.src, target.dest);
  console.log(`[+] Activated Agent "${agentName}": Copied to ${target.dest}`);
}

function saveBack() {
  let savedCount = 0;
  Object.keys(AGENT_MAP).forEach((key) => {
    const { src, dest } = AGENT_MAP[key];
    if (fs.existsSync(dest)) {
      ensureDir(src);
      fs.copyFileSync(dest, src);
      console.log(`[★] Saved changes back: ${dest} -> ${src}`);
      savedCount++;
    }
  });
  if (savedCount === 0) {
    console.log('[!] No active agent configuration found in workspace to save.');
  }
}

// Parse args
const args = process.argv.slice(2);
const agentIndex = args.indexOf('--agent');
const saveIndex = args.indexOf('--save');
const cleanIndex = args.indexOf('--clean');
const helpIndex = Math.max(args.indexOf('--help'), args.indexOf('-h'));

if (helpIndex !== -1 || args.length === 0) {
  printHelp();
  process.exit(0);
}

if (cleanIndex !== -1) {
  cleanAllDestinations();
  console.log('[✓] Workspace cleaned.');
  process.exit(0);
}

if (agentIndex !== -1) {
  const agentName = args[agentIndex + 1];
  if (!agentName) {
    console.error('Error: Please specify the agent name. E.g., --agent claude');
    process.exit(1);
  }
  activateAgent(agentName.toLowerCase());
  process.exit(0);
}

if (saveIndex !== -1) {
  saveBack();
  process.exit(0);
}

console.error('Error: Invalid command argument.');
printHelp();
process.exit(1);
