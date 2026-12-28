'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const RUNNER = path.join(ROOT, '.agents/scripts/verify_skill_fixtures.js');

test('S02 verify_skill_fixtures fails on broken-skill fixture and names every violated item', () => {
  const res = spawnSync(process.execPath, [
    RUNNER,
    '--skill', path.join(ROOT, '.agents/skills/verify-skill'),
    '--case', 'broken-skill',
    '--json',
  ], { encoding: 'utf8' });
  assert.strictEqual(res.status, 1, `expected exit 1, got ${res.status}: ${res.stderr}`);
  const report = JSON.parse(res.stdout);
  assert.strictEqual(report.pass, false);
  assert.strictEqual(report.casesFailed, 1);
  const failed = report.results[0].checks.filter((c) => !c.pass);
  assert.ok(failed.length >= 4, `expected 4 failed checks, got ${failed.length}`);
  const msgs = failed.map((c) => c.message).join(' | ');
  assert.match(msgs, /evidence/i);
  assert.match(msgs, /completely free/i);
  assert.match(msgs, /verified to work faster/i);
  assert.match(msgs, /unverified/i);
});

test('S02 verify_skill_fixtures passes skill-audit fixtures (mini-agents + refuse-missing-dir)', () => {
  const res = spawnSync(process.execPath, [
    RUNNER,
    '--skill', path.join(ROOT, '.agents/skills/skill-audit'),
  ], { encoding: 'utf8', cwd: ROOT });
  assert.strictEqual(res.status, 0, `${res.stdout}\n${res.stderr}`);
  assert.match(res.stdout, /\[PASS\] skill-audit\/mini-agents/);
  assert.match(res.stdout, /\[PASS\] skill-audit\/refuse-missing-dir/);
});

test('S02 verify_skill_fixtures passes humanize orwell-escape fixture', () => {
  const res = spawnSync(process.execPath, [
    RUNNER,
    '--skill', path.join(ROOT, '.agents/skills/humanize'),
    '--case', 'orwell-escape',
  ], { encoding: 'utf8', cwd: ROOT });
  assert.strictEqual(res.status, 0, `${res.stdout}\n${res.stderr}`);
  assert.match(res.stdout, /\[PASS\] humanize\/orwell-escape/);
});

test('S02 verify_skill_fixtures fails closed (exit 2) on missing fixtures, invalid checks.json, and zero checks', () => {
  const noArgs = spawnSync(process.execPath, [RUNNER], { encoding: 'utf8' });
  assert.strictEqual(noArgs.status, 2);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vsf-'));
  const skillDir = path.join(tmp, 'empty-skill');
  fs.mkdirSync(skillDir, { recursive: true });
  const noFix = spawnSync(process.execPath, [RUNNER, '--skill', skillDir], { encoding: 'utf8' });
  assert.strictEqual(noFix.status, 2);

  const zeroCase = path.join(skillDir, 'fixtures', 'zero');
  fs.mkdirSync(path.join(zeroCase, 'input'), { recursive: true });
  fs.writeFileSync(path.join(zeroCase, 'input', 'output.md'), 'hello\n');
  fs.writeFileSync(path.join(zeroCase, 'expected.md'), '# Expected\n');
  fs.writeFileSync(path.join(zeroCase, 'checks.json'), JSON.stringify({ mode: 'output' }));
  const zeroRes = spawnSync(process.execPath, [RUNNER, '--skill', skillDir], { encoding: 'utf8' });
  assert.strictEqual(zeroRes.status, 2);
  assert.match(zeroRes.stderr, /zero checks/i);

  fs.rmSync(tmp, { recursive: true, force: true });
});
