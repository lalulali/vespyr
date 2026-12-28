'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const VERIFY = path.join(ROOT, '.agents/scripts/verify_skill_fixtures.js');
const S09 = path.join(ROOT, '.agents/skills/procedural-pixel-landscape/scripts/render_check.js');
const S12 = path.join(ROOT, '.agents/skills/video-production/scripts/video_check.js');
const S13 = path.join(ROOT, '.agents/skills/game-prototype/scripts/level_seed_check.js');

test('Phase 4 fixtures pass via verify_skill_fixtures.js (S09, S12, S13)', () => {
  for (const skill of ['procedural-pixel-landscape', 'video-production', 'game-prototype']) {
    const res = spawnSync(process.execPath, [VERIFY, '--skill', path.join(ROOT, '.agents/skills', skill)], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    assert.strictEqual(res.status, 0, `${skill} failed:\n${res.stdout}\n${res.stderr}`);
  }
});

test('S09 render_check.js fails closed on missing spec and detects overlay invariance', () => {
  assert.strictEqual(spawnSync(process.execPath, [S09], { encoding: 'utf8' }).status, 2);
  assert.strictEqual(spawnSync(process.execPath, [S09, '--spec', path.join(ROOT, 'no-spec.json')], { encoding: 'utf8' }).status, 2);
});

test('S12 video_check.js rejects unlicensed assets and unapproved scripts', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's12-'));
  const bad = path.join(tmp, 'bad.json');
  fs.writeFileSync(bad, JSON.stringify({
    script: 'Hello',
    scriptApproved: false,
    pipeline: 'ffmpeg',
    pipelineReason: 'trim',
    durationSec: 5,
    storyboard: [{ scene: 1, durationSec: 5 }],
    assets: [{ name: 'bg music', source: 'web', license: 'TBD' }],
  }));
  const res = spawnSync(process.execPath, [S12, '--project', bad, '--json'], { encoding: 'utf8' });
  assert.strictEqual(res.status, 1);
  const report = JSON.parse(res.stdout);
  const ids = new Set(report.findings.map((f) => f.ruleId));
  assert.ok(ids.has('SCRIPT_NOT_APPROVED'));
  assert.ok(ids.has('UNLICENSED_ASSET'));
  assert.strictEqual(spawnSync(process.execPath, [S12], { encoding: 'utf8' }).status, 2);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('S13 level_seed_check.js refuses unverified external dependencies', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's13-'));
  const bad = path.join(tmp, 'bad.json');
  fs.writeFileSync(bad, JSON.stringify({
    coreMechanic: 'jump',
    targetFps: 60,
    seed: 123,
    dependencies: [{ name: 'mystery-reel-engine', verified: false }],
  }));
  const res = spawnSync(process.execPath, [S13, '--spec', bad, '--json'], { encoding: 'utf8' });
  assert.strictEqual(res.status, 1);
  const report = JSON.parse(res.stdout);
  assert.ok(report.findings.some((f) => f.ruleId === 'UNVERIFIED_DEPENDENCY'));
  assert.strictEqual(spawnSync(process.execPath, [S13], { encoding: 'utf8' }).status, 2);
  fs.rmSync(tmp, { recursive: true, force: true });
});
