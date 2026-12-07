#!/usr/bin/env node
/**
 * ACPS Three-Gate Status Summary CLI.
 * Default scope: Maintenance (`maintenance`); pass `task-M001` or a Phase name (e.g. `phase-0-mvp`).
 * Exit 0: no reviewed tasks awaiting acceptance; 1: pending user acceptance; 2: invalid/missing records.
 * Read-only: status checks never modify files, grant authorization, or close tasks.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TASK_ID = /^task-M\d{3,}$/;

function gate(cell, keywords) {
  for (const keyword of keywords) {
    // Require a checkbox directly before the keyword, not "Reviewer APPROVED" inside a note.
    const match = new RegExp('\\[( |x)\\]\\s*\\*{0,2}' + keyword + '(?![A-Za-z0-9_])', 'i').exec(cell);
    if (match) return match[1].toLowerCase() === 'x';
  }
  return null;
}

function parse(markdown) {
  const rows = [];
  for (const line of markdown.split(/\r?\n/)) {
    const match = /^\|\s*`(task-(?:M\d{3,}|\d+))`\s*\|(.*)\|\s*$/.exec(line);
    if (!match) continue;
    const cells = match[2].split('|').map((cell) => cell.trim());
    const status = cells[cells.length - 1] || '';
    rows.push({
      task: match[1],
      name: cells[0] || '',
      approved: gate(status, ['APPROVED', '使用者要求開立']),
      reviewed: gate(status, ['REVIEWED']),
      verified: gate(status, ['USER VERIFIED']),
      done: /\*\*DONE\*\*/.test(status),
    });
  }
  return rows;
}

function readSignOff(file) {
  if (!fs.existsSync(file)) throw new Error(`找不到 ${file}`);
  const rows = parse(fs.readFileSync(file, 'utf8'));
  if (!rows.length) throw new Error(`${file} 沒有 task 三關狀態列`);
  if (new Set(rows.map((row) => row.task)).size !== rows.length) {
    throw new Error(`${file} 有重複 task 狀態列`);
  }
  return rows;
}

function entries(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : [];
}

function listAvailablePhases(recordsDir) {
  return entries(recordsDir)
    .filter((entry) => entry.isDirectory() && /^phase-[a-zA-Z0-9_-]+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

function loadRows(root, scope) {
  const records = path.join(root, 'records');
  if (scope !== 'maintenance' && !TASK_ID.test(scope)) {
    if (!/^phase-[a-zA-Z0-9_-]+$/.test(scope)) {
      throw new Error('請指定 maintenance、task-M001 或既有 phase 名稱（例如 phase-0-mvp）。');
    }
    return readSignOff(path.join(records, scope, '03-approval', 'sign-off.md'));
  }

  const tasks = new Map();
  for (const entry of entries(path.join(root, 'maintenance', 'tasks'))) {
    if (!entry.isFile() || !entry.name.startsWith('task-') || !entry.name.endsWith('.md')) continue;
    const match = /^(task-M\d{3,})-.+\.md$/.exec(entry.name);
    if (!match) throw new Error(`Maintenance task 檔名不正確：${entry.name}`);
    if (tasks.has(match[1])) throw new Error(`重複 Maintenance task ID：${match[1]}`);
    tasks.set(match[1], entry.name);
  }

  const recordIds = entries(path.join(records, 'maintenance'))
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('task-'))
    .map((entry) => {
      if (!TASK_ID.test(entry.name)) throw new Error(`Maintenance records ID 不正確：${entry.name}`);
      return entry.name;
    });
  const ids = scope === 'maintenance'
    ? [...new Set([...tasks.keys(), ...recordIds])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    : [scope];

  return ids.flatMap((id) => {
    if (!tasks.has(id)) throw new Error(`${id} 缺少 maintenance/tasks/ 任務檔`);
    const file = path.join(records, 'maintenance', id, '03-approval', 'sign-off.md');
    const rows = readSignOff(file);
    if (rows.length !== 1 || rows[0].task !== id) {
      throw new Error(`${file} 必須只有一列且 Task ID 為 ${id}`);
    }
    if (['approved', 'reviewed', 'verified'].some((key) => rows[0][key] === null)) {
      throw new Error(`${id} 缺少 APPROVED / REVIEWED / USER VERIFIED checkbox`);
    }
    return rows;
  });
}

function mark(value) {
  return value === null ? ' - ' : value ? ' ✓ ' : ' ✗ ';
}

function main(scope = 'maintenance', root = ROOT, log = console.log) {
  try {
    const rows = loadRows(root, scope);
    log(`${scope} — ACPS 三關狀態\n`);
    if (!rows.length) {
      const phases = listAvailablePhases(path.join(root, 'records'));
      const hint = phases.length ? `（偵測到 Phase：${phases.join('、')}，可加參數查詢）` : '';
      log(`尚無 Maintenance task；既有 Phase 請明確指定名稱查詢${hint}。`);
      return 0;
    }
    log('task        APPROVED REVIEWED VERIFIED DONE  名稱');
    const pending = [];
    const invalid = [];
    for (const row of rows) {
      log(`${row.task.padEnd(11)} ${mark(row.approved).padEnd(8)} ${mark(row.reviewed).padEnd(8)} ${mark(row.verified).padEnd(8)} ${row.done ? ' ✓ ' : ' - '}   ${row.name}`);
      if (row.reviewed === true && row.verified !== true) pending.push(row.task);
      if ((row.reviewed === true && row.approved !== true)
        || (row.verified === true && (row.approved !== true || row.reviewed !== true))
        || (row.done && !(row.approved && row.reviewed && row.verified))) {
        invalid.push(row.task);
      }
    }
    if (invalid.length) {
      log(`紀錄不一致（後關通過但前關未通過，或 DONE 缺少三關）：${invalid.join('、')}`);
      return 2;
    }
    if (pending.length) {
      log(`已審查、等待使用者實機驗收：${pending.join('、')}`);
      log('請確認已交付驗收卡；未回覆不代勾，不阻擋無相依且已核可的其他 task。');
      return 1;
    }
    log('目前沒有已審查但未使用者驗收的 task；不代表所有 task 已結案。');
    return 0;
  } catch (err) {
    log(String(err.message || err));
    return 2;
  }
}

if (require.main === module) process.exitCode = main(process.argv[2]);
module.exports = { main };
