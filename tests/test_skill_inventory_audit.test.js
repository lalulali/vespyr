'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, '.agents/skills/skill-audit/scripts/audit_inventory.js');
const MINI_FIXTURE = path.join(ROOT, '.agents/skills/skill-audit/fixtures/mini-agents/input');

test('S01 audit_inventory flags overlap, procedure-in-persona, missing fixture, and missing boundary on mini-agents fixture', () => {
  const res = spawnSync(process.execPath, [SCRIPT, '--root', MINI_FIXTURE, '--json'], { encoding: 'utf8' });
  assert.strictEqual(res.status, 1, `expected exit 1, got ${res.status}: ${res.stderr}`);
  const data = JSON.parse(res.stdout);
  assert.strictEqual(data.summary.personaCount, 1);
  assert.strictEqual(data.summary.skillCount, 2);
  assert.strictEqual(data.summary.overlapCandidateCount, 1);
  assert.strictEqual(data.summary.missingFixtureCount, 2);
  assert.strictEqual(data.summary.missingBoundaryCount, 2);
  assert.ok(data.summary.procedureCandidateCount >= 1);

  const ids = new Set(data.findings.map((f) => f.ruleId));
  assert.ok(ids.has('ROUTING_OVERLAP_CANDIDATE'));
  assert.ok(ids.has('PROCEDURE_IN_PERSONA'));
  assert.ok(ids.has('MISSING_FIXTURE'));
  assert.ok(ids.has('MISSING_BOUNDARY'));
});

test('S01 audit_inventory fails closed (exit 2) when given missing paths or no arguments', () => {
  const noArgs = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
  assert.strictEqual(noArgs.status, 2);

  const missingDir = spawnSync(process.execPath, [SCRIPT, '--root', path.join(ROOT, 'does-not-exist-s01')], { encoding: 'utf8' });
  assert.strictEqual(missingDir.status, 2);
  assert.match(missingDir.stderr, /not found/i);
});

test('S01 skill-audit SKILL.md carries trigger + boundary description and valid frontmatter', () => {
  const fs = require('fs');
  const txt = fs.readFileSync(path.join(ROOT, '.agents/skills/skill-audit/SKILL.md'), 'utf8');
  assert.match(txt, /^description:.*Do not use for/m);
  assert.match(txt, /skill_ingestion_audit\.js/);
});
