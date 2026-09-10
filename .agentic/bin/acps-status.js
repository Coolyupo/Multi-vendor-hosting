#!/usr/bin/env node
/**
 * 列出每個 task 在 sign-off.md 的三個閘門狀態：APPROVED / REVIEWED / USER VERIFIED。
 *
 * 為什麼需要這支：Phase 1 的驗收欄常常漏勾，而且漏了不會有任何東西提醒 ——
 * 下一個 task 照樣開工。這支讓「有哪個 task 審過了但還沒驗收」一眼可見，
 * 接手的 Agent 開工前跑一次，漏掉的就在這裡被抓到。
 *
 * 用法：node .agentic/bin/acps-status.js [phase-1-studio]
 *       npm run acps:status -- phase-1-studio
 * 沒給 phase 時，找 .agentic/records/ 底下最新修改的 phase。
 * 結束碼：有「REVIEWED 但未 USER VERIFIED」的 task 時回 1，方便當 gate 用。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const RECORDS = path.join(ROOT, 'records');

function pickPhase(arg) {
  if (arg) return arg;
  const phases = fs
    .readdirSync(RECORDS)
    .filter((name) => name.startsWith('phase-') && name !== 'template')
    .map((name) => ({ name, mtime: fs.statSync(path.join(RECORDS, name)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  if (!phases.length) throw new Error(`records/ 底下沒有任何 phase：${RECORDS}`);
  return phases[0].name;
}

// 一列長這樣（只看最後一欄）：
// | `task-008` | 名稱 | Agent | 計畫 | [x] … · [x] **REVIEWED（…）** · [ ] USER VERIFIED |
// 只認「checkbox 緊接著關鍵字」的寫法。不能只搜關鍵字：REVIEWED 的括號裡常寫
// 「Gemini APPROVED」，那是審查結論，不是計畫核可閘門。
function gate(cell, keywords) {
  for (const keyword of keywords) {
    const re = new RegExp('\\[( |x)\\]\\s*\\*{0,2}' + keyword);
    const m = re.exec(cell);
    if (m) return m[1] === 'x';
  }
  return null; // 這列沒有這個閘門（例如「契約修正提案」列）
}

function parse(markdown) {
  const rows = [];
  for (const line of markdown.split(/\r?\n/)) {
    const m = /^\|\s*`(task-\d+)`\s*\|(.*)\|\s*$/.exec(line);
    if (!m) continue;
    const cells = m[2].split('|').map((c) => c.trim());
    const status = cells[cells.length - 1] || '';
    rows.push({
      task: m[1],
      name: cells[0] || '',
      approved: gate(status, ['APPROVED', '使用者要求開立']),
      reviewed: gate(status, ['REVIEWED']),
      verified: gate(status, ['USER VERIFIED']),
      done: /\*\*DONE\*\*/.test(status),
    });
  }
  return rows;
}

function mark(value) {
  if (value === null) return ' - ';
  return value ? ' ✓ ' : ' ✗ ';
}

function main() {
  const phase = pickPhase(process.argv[2]);
  const file = path.join(RECORDS, phase, '03-approval', 'sign-off.md');
  if (!fs.existsSync(file)) throw new Error(`找不到 ${file}`);
  const rows = parse(fs.readFileSync(file, 'utf8'));
  if (!rows.length) throw new Error(`${file} 裡沒有任何 \`task-NNN\` 列`);

  console.log(`${phase} — ${path.relative(ROOT, file)}\n`);
  console.log('task      APPROVED REVIEWED VERIFIED DONE  名稱');
  const pending = [];
  for (const r of rows) {
    console.log(
      `${r.task.padEnd(9)} ${mark(r.approved).padEnd(8)} ${mark(r.reviewed).padEnd(8)} ${mark(r.verified).padEnd(8)} ${r.done ? ' ✓ ' : ' - '}   ${r.name}`,
    );
    if (r.reviewed === true && r.verified !== true) pending.push(r.task);
  }
  console.log('');
  if (pending.length) {
    console.log(`⚠ 已審查但尚未使用者驗收：${pending.join('、')}`);
    console.log('  開下一個 task 之前，先把驗收卡給使用者，拿到回覆後寫進 sign-off.md。');
    process.exitCode = 1;
  } else {
    console.log('所有已審查的 task 都已使用者驗收。');
  }
}

try {
  main();
} catch (err) {
  console.error(String(err.message || err));
  process.exitCode = 2;
}
