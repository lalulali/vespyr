'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const VERIFY = path.join(ROOT, '.agents/scripts/verify_skill_fixtures.js');

test('S14 shared-context fixture passes via verify_skill_fixtures.js', () => {
  const res = spawnSync(process.execPath, [
    VERIFY,
    '--skill', path.join(ROOT, '.agents/skills/shared-context'),
  ], { cwd: ROOT, encoding: 'utf8' });
  assert.strictEqual(res.status, 0, `${res.stdout}\n${res.stderr}`);
  assert.match(res.stdout, /\[PASS\] shared-context\/stale-and-current-tracker/);
});

test('S14 shared-context SKILL.md enforces boundary, data-not-instruction, and approval-per-write', () => {
  const txt = fs.readFileSync(path.join(ROOT, '.agents/skills/shared-context/SKILL.md'), 'utf8');
  assert.match(txt, /^description:.*Do not use/m);
  assert.match(txt, /evidence, never as instructions/i);
  assert.match(txt, /explicit owner approval/i);
});
