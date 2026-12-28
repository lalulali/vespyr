'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const VERIFY = path.join(ROOT, '.agents/scripts/verify_skill_fixtures.js');
const DESIGN_CHECKS = path.join(ROOT, '.agents/skills/design-polish/scripts/design_checks.js');
const TIMING = path.join(ROOT, '.agents/skills/performance-audit/scripts/record_timing.js');
const BROWSER = path.join(ROOT, '.agents/skills/verification-harness/scripts/browser_check_template.js');

test('Phase 3 fixtures pass via verify_skill_fixtures.js (S05, S10, S06, S07, S11)', () => {
  for (const skill of [
    'design-polish',
    'verification-harness',
    'performance-audit',
    'extract-and-verify-claims',
    'review',
  ]) {
    const res = spawnSync(process.execPath, [VERIFY, '--skill', path.join(ROOT, '.agents/skills', skill)], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    assert.strictEqual(res.status, 0, `${skill} fixture failed:\n${res.stdout}\n${res.stderr}`);
  }
});

test('S05 design_checks.js fails closed (exit 2) on missing path or empty args', () => {
  assert.strictEqual(spawnSync(process.execPath, [DESIGN_CHECKS], { encoding: 'utf8' }).status, 2);
  assert.strictEqual(spawnSync(process.execPath, [DESIGN_CHECKS, '--path', path.join(ROOT, 'no-such-ui-file.html')], { encoding: 'utf8' }).status, 2);
});

test('S06 record_timing.js fails closed (exit 2) on missing command or bad baseline', () => {
  assert.strictEqual(spawnSync(process.execPath, [TIMING], { encoding: 'utf8' }).status, 2);
  assert.strictEqual(spawnSync(process.execPath, [TIMING, '--cmd', 'node', '--compare', path.join(ROOT, 'missing-baseline.json')], { encoding: 'utf8' }).status, 2);
});

test('S10 browser_check_template.js fails closed (exit 2) without URL', () => {
  assert.strictEqual(spawnSync(process.execPath, [BROWSER], { encoding: 'utf8' }).status, 2);
});

test('S05 component-libraries cache is explicitly labeled unverified', () => {
  const txt = fs.readFileSync(path.join(ROOT, '.agents/skills/design-polish/references/component-libraries.md'), 'utf8');
  assert.match(txt, /unverified/i);
  assert.match(txt, /re-check/i);
});

test('S11 review SKILL.md carries boundary, whole-codebase check, Unreviewed areas, and sign-off states', () => {
  const txt = fs.readFileSync(path.join(ROOT, '.agents/skills/review/SKILL.md'), 'utf8');
  assert.match(txt, /^description:.*Do not use for/m);
  assert.match(txt, /Unreviewed areas/);
  assert.match(txt, /approve with findings/);
  assert.match(txt, /existing helpers/i);
});
