/**
 * tests/test_gate_preflight.test.js — the batch preflight must report every
 * mechanical gate failure in one read-only pass, with no writes and no cache.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const SCRIPT = path.join(REPO, '.agents/scripts/gate_preflight.js');

function sandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-preflight-'));
  const out = path.join(root, 'artifacts/output/03-strategy');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(root, 'prototype.html'), '<html>prototype</html>', 'utf8');
  fs.writeFileSync(path.join(out, 'design.md'), '# Design\n\nA distinctive product.\n', 'utf8');
  fs.writeFileSync(path.join(out, 'requirements.md'), '# Requirements\n', 'utf8');
  fs.writeFileSync(path.join(out, 'user-stories.md'), '# Stories\n', 'utf8');
  fs.writeFileSync(path.join(out, 'prototype-inventory.md'), '# Inventory\n', 'utf8');
  fs.writeFileSync(path.join(out, 'parity-report.md'), '# Parity\n', 'utf8');
  fs.writeFileSync(path.join(out, 'prototype-collaboration.md'), [
    '## Track and runtime',
    '- **Track:** static-html',
    '- **Runtime:** vanilla HTML/CSS/JS + Tailwind CDN',
    '- **Review scope:** handoff',
    '- **Track classification:** SATISFIED',
    '- **R1 evidence disposition:** SATISFIED',
    '- **Implementation handoff:** SATISFIED',
    '- **Prototype:** prototype.html',
    '- **Prototype SHA-256:** ' + '0'.repeat(64),
    '- **Date:** 2026-11-22',
    '## Track validation',
    '- **Track gate result:** PASS',
    '- **Evidence:** exit 0',
    '## Reviewed surface',
    'screens',
    '## Implementation mapping',
    '- **Accessibility disposition:** SATISFIED',
    '- **Feasibility disposition:** SATISFIED',
    '## Decisions and open questions',
    'none',
    '## Reviewer sign-off',
    '| @product-designer | SATISFIED | review |',
    '| @tech-lead | SATISFIED | review |',
    '## Disposition',
    '- **State:** SATISFIED',
  ].join('\n'), 'utf8');
  return root;
}

function run(root, args) {
  return spawnSync('node', [SCRIPT, '--root', root, ...args, '--json'], {
    encoding: 'utf8', cwd: root, maxBuffer: 32 * 1024 * 1024
  });
}

function snapshot(root) {
  const acc = {};
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else acc[path.relative(root, full)] = fs.readFileSync(full, 'utf8');
    }
  };
  walk(root);
  return acc;
}

test('--help exits 0 and lists every gate', () => {
  const r = spawnSync('node', [SCRIPT, '--help'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  for (const gate of ['shadcn_gate', 'prototype_collab_gate', 'anti_generic_check', 'template_conformance', 'spec_parity']) {
    assert.ok(r.stdout.includes(gate), `help must list ${gate}`);
  }
});

test('one run reports all gate failures, including the actionable hash hint', () => {
  const root = sandbox();
  const r = run(root, [
    '--track', 'static-html', '--prototype', 'prototype.html',
    '--record', 'artifacts/output/03-strategy/prototype-collaboration.md',
  ]);
  assert.equal(r.status, 1, r.stderr);
  const data = JSON.parse(r.stdout);
  assert.equal(data.results.length, 5, 'all five gates reported in one pass');
  const names = data.results.map((x) => x.gate);
  assert.deepEqual(names, ['shadcn', 'prototype', 'antiGeneric', 'template', 'parity']);

  const proto = data.results.find((x) => x.gate === 'prototype');
  assert.equal(proto.ok, false);
  const text = proto.problems.join('\n');
  assert.match(text, /SHA-256/);
  assert.match(text, /Fix:/);
  assert.match(text, /prototype-collaboration-template\.md:34/);

  // Other gates' failures are in the same payload — no sequential discovery.
  const others = data.results.filter((x) => x.gate !== 'prototype' && !x.ok);
  assert.ok(others.length > 0, 'non-prototype failures also reported in the same run');
});

test('preflight is read-only — no artifacts change', () => {
  const root = sandbox();
  const before = snapshot(root);
  run(root, [
    '--track', 'static-html', '--prototype', 'prototype.html',
    '--record', 'artifacts/output/03-strategy/prototype-collaboration.md',
  ]);
  assert.deepEqual(snapshot(root), before, 'gates were run in read-only mode only');
});

test('without --prototype, prototype gates are skipped and do not decide the exit', () => {
  const root = sandbox();
  const r = run(root, []);
  const data = JSON.parse(r.stdout);
  const skipped = data.results.filter((x) => x.skipped);
  assert.deepEqual(skipped.map((x) => x.gate).sort(), ['prototype', 'shadcn']);
  assert.equal(data.failed, data.results.filter((x) => !x.ok && !x.skipped).length);
});

test('-h and help exit 0 and print usage', () => {
  for (const flag of ['-h', 'help']) {
    const r = spawnSync('node', [SCRIPT, flag], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${flag} should exit 0: ${r.stderr}`);
    assert.match(r.stdout, /gate_preflight\.js/);
  }
});

test('usage errors exit 2', () => {
  const root = sandbox();
  const cases = [
    ['--prototype', 'prototype.html'],
    ['--bogus'],
    ['--root'],
    ['--mode', 'invalid'],
    ['--scope', 'invalid'],
    ['--track', 'invalid'],
  ];
  for (const args of cases) {
    const r = spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8', cwd: root });
    assert.equal(r.status, 2, `expected exit 2 for [${args.join(' ')}], got ${r.status}: ${r.stderr}`);
  }
});

test('--user-stories flag is normalized and propagated to template_conformance', () => {
  const root = sandbox();
  const r = run(root, ['--user-stories', 'custom-stories.md']);
  assert.equal(r.status, 1, r.stderr);
  const data = JSON.parse(r.stdout);
  const tmpl = data.results.find((x) => x.gate === 'template');
  assert.ok(tmpl);
  assert.match(tmpl.command, /--user-stories custom-stories\.md/);
  assert.match(tmpl.problems.join('\n'), /custom-stories\.md/);
});
