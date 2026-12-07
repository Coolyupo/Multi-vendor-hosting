'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { main } = require('./acps-status');

function fixture(t) {
  const tempRoot = path.resolve(os.tmpdir());
  const root = fs.mkdtempSync(path.join(tempRoot, 'acps-status-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(root)), tempRoot);
    assert.ok(path.basename(root).startsWith('acps-status-'));
    fs.rmSync(root, { recursive: true, force: true });
  });
  return {
    root,
    write(file, content) {
      const target = path.join(root, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    },
    run(scope) {
      const output = [];
      const code = main(scope, root, (line) => output.push(line));
      return { code, output: output.join('\n') };
    },
  };
}

function row(id, gates) {
  return `| \`${id}\` | Example | Agent | plan.md | ${gates} |\n`;
}

function task(f, id, gates) {
  f.write(`maintenance/tasks/${id}-example.md`, `# ${id}\n`);
  f.write(`records/maintenance/${id}/03-approval/sign-off.md`, row(id, gates));
}

const unsigned = '[ ] APPROVED · [ ] REVIEWED · [ ] USER VERIFIED';
const pending = '[x] APPROVED · [x] REVIEWED (Reviewer APPROVED) · [ ] USER VERIFIED';
const complete = '[x] APPROVED · [x] REVIEWED · [x] USER VERIFIED · **DONE**';

test('default Maintenance starts empty without auto-selecting a Phase and hints available Phases', (t) => {
  const f = fixture(t);
  f.write('records/phase-1-core/03-approval/sign-off.md', row('task-101', pending));
  const res = f.run();
  assert.equal(res.code, 0);
  assert.match(res.output, /尚無 Maintenance task/);
  assert.match(res.output, /phase-1-core/);
  assert.equal(f.run('phase-1-core').code, 1);
});

test('pending acceptance is reported without changing files or blocking unrelated tasks', (t) => {
  const f = fixture(t);
  task(f, 'task-M001', pending);
  task(f, 'task-M002', unsigned);
  const file = path.join(f.root, 'records/maintenance/task-M001/03-approval/sign-off.md');
  const before = fs.readFileSync(file, 'utf8');
  const result = f.run();
  assert.equal(result.code, 1);
  assert.match(result.output, /等待使用者實機驗收：task-M001/);
  assert.match(result.output, /不阻擋無相依/);
  assert.equal(f.run('task-M002').code, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

test('three gates and DONE allow closure; an unsigned task is not claimed closed', (t) => {
  const f = fixture(t);
  task(f, 'task-M001', complete);
  task(f, 'task-M002', unsigned);
  assert.equal(f.run().code, 0);
  assert.match(f.run().output, /不代表所有 task 已結案/);
});

test('review approval text cannot substitute for plan approval', (t) => {
  const f = fixture(t);
  task(f, 'task-M001', '[ ] APPROVED · [x] REVIEWED (Reviewer APPROVED) · [ ] USER VERIFIED');
  assert.equal(f.run().code, 2);
  assert.match(f.run().output, /紀錄不一致/);
});

test('DONE or acceptance without preceding gates is inconsistent', (t) => {
  const f = fixture(t);
  for (const gates of [pending + ' · **DONE**', '[x] APPROVED · [ ] REVIEWED · [x] USER VERIFIED']) {
    task(f, 'task-M001', gates);
    assert.equal(f.run().code, 2);
  }
});

test('a missing sign-off or unknown task cannot disappear from the summary', (t) => {
  const f = fixture(t);
  f.write('maintenance/tasks/task-M001-example.md', '# task-M001');
  assert.equal(f.run().code, 2);
  assert.match(f.run().output, /sign-off.md/);
  assert.equal(f.run('task-M999').code, 2);
});

test('an orphan sign-off and duplicate task IDs are errors', (t) => {
  const f = fixture(t);
  f.write('records/maintenance/task-M001/03-approval/sign-off.md', row('task-M001', unsigned));
  assert.equal(f.run().code, 2);
  task(f, 'task-M001', unsigned);
  f.write('maintenance/tasks/task-M001-duplicate.md', '# duplicate');
  assert.match(f.run().output, /重複 Maintenance task ID/);
});

test('a task sign-off must contain exactly its own row and all gates', (t) => {
  const f = fixture(t);
  task(f, 'task-M001', unsigned);
  const signOff = 'records/maintenance/task-M001/03-approval/sign-off.md';
  for (const content of [
    row('task-M002', unsigned),
    row('task-M001', unsigned) + row('task-M001', complete),
    row('task-M001', unsigned) + row('task-M002', unsigned),
    row('task-M001', '[x] APPROVED'),
  ]) {
    f.write(signOff, content);
    assert.equal(f.run().code, 2);
  }
});

test('Phase Track numeric IDs and alternative approval keyword remain supported', (t) => {
  const f = fixture(t);
  f.write('records/phase-1-core/03-approval/sign-off.md',
    row('task-101', '[x] **使用者要求開立（依指示）** · [x] REVIEWED · [x] USER VERIFIED · **DONE**'));
  assert.equal(f.run('phase-1-core').code, 0);
});

test('scope paths cannot escape the records directory', (t) => {
  const f = fixture(t);
  assert.equal(f.run('../records').code, 2);
  assert.equal(f.run('phase-../../outside').code, 2);
});

test('malformed Maintenance record IDs are reported rather than ignored', (t) => {
  const f = fixture(t);
  f.write('records/maintenance/task-M1/03-approval/sign-off.md', row('task-M1', pending));
  assert.equal(f.run().code, 2);
  assert.match(f.run().output, /Maintenance records ID 不正確/);
});
