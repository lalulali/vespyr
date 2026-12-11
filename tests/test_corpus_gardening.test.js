'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { checkCorpusHygiene } = require('../.agents/scripts/lib/corpus_hygiene');
const { findExcuseComments } = require('../.agents/scripts/lib/excuse_comment_check');

function makeTempCorpus() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-hygiene-'));
  for (const sub of ['skills/demo', 'agents', 'references', 'templates']) {
    fs.mkdirSync(path.join(dir, '.agents', sub), { recursive: true });
  }
  return dir;
}

test('DF-5/DF-6: corpus_hygiene flags retired legacy references but allows explicit prohibition notes', () => {
  const root = makeTempCorpus();
  fs.writeFileSync(
    path.join(root, '.agents', 'agents', 'developer.md'),
    '`@reader`/`@writer`/`@executor` were deleted 2026-08-10 — never dispatch to them.\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(root, '.agents', 'skills', 'demo', 'SKILL.md'),
    'Dispatch file reads to @reader and verify with witness.js.\n',
    'utf8'
  );

  const res = checkCorpusHygiene(root);
  assert.equal(res.ok, false);
  assert.equal(res.violations.length, 2);
  assert.deepEqual(
    res.violations.map((v) => v.rule).sort(),
    ['LEGACY-TRIO-DISPATCH', 'LEGACY-WITNESS-JS']
  );
});

test('DF-6: live repository .agents/ corpus passes corpus_hygiene check', () => {
  const res = checkCorpusHygiene(path.resolve(__dirname, '..'));
  assert.equal(res.ok, true, `Unexpected violations: ${JSON.stringify(res.violations)}`);
  assert.ok(res.scanned > 50);
});

test('DF-7: findExcuseComments flags unlinked workaround/timer excuses and allows ADR/invariant comments', () => {
  const bad = [
    '// HACK: quick fix for timing issue',
    '// setTimeout workaround so React finishes rendering',
  ].join('\n');
  const badFindings = findExcuseComments(bad);
  assert.equal(badFindings.length, 2);

  const good = [
    '// ADR-012: temporary workaround until upstream SDK v3 ships',
    '// Invariant: POSIX atomic rename requires same-filesystem temp path (OWASP)',
    '// Issue #412: defer focus restoration after modal close',
  ].join('\n');
  const goodFindings = findExcuseComments(good);
  assert.equal(goodFindings.length, 0);
});

test('DF-7: stop-check-console-log hook warns on unlinked excuse comments without breaking 13-hook count', () => {
  const hook = path.resolve(__dirname, '../.agents/scripts/hooks/stop-check-console-log.js');
  const res = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ last_assistant_message: '// HACK: workaround for race condition' }),
    encoding: 'utf8',
  });
  assert.equal(res.status, 0);
  assert.match(res.stderr, /\[VESPYR-EXCUSE-COMMENT\]/);
});

test('QA review: stop-check-console-log blocks with exit 2 under VESPYR_HOOK_PROFILE=strict', () => {
  const hook = path.resolve(__dirname, '../.agents/scripts/hooks/stop-check-console-log.js');
  const res = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ last_assistant_message: '// setTimeout workaround to avoid timing race' }),
    env: { ...process.env, VESPYR_HOOK_PROFILE: 'strict' },
    encoding: 'utf8',
  });
  assert.equal(res.status, 2);
  assert.match(res.stderr, /\[VESPYR-EXCUSE-COMMENT\]/);
});

test('NO-INTERNAL-PLAN-REFS: flags internal plan, task IDs, and artifacts/docs/ paths in AGENTS.md/.agents while allowing valid skill step references', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-plan-ref-'));
  fs.mkdirSync(path.join(dir, '.agents', 'agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, '.agents', 'skills', 'demo'), { recursive: true });

  fs.writeFileSync(
    path.join(dir, '.agents', 'agents', 'sample.md'),
    [
      '- Follow step-02a and step 02b (Feature (02a) / Full-Cycle (02b)), plus 02a→05a loops.',
      '- See 03b DF-14 for guardrails.',
      '- Per Review 10 and 02o / Task 3.2 / F2.15.',
      '- Check artifacts/docs/strategy/development-plan/03b-phase-2-deterministic-foundation.md.',
      '- Rationale in artifacts/docs/review/07-roundtable.md.',
    ].join('\n')
  );
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '### Bootstrap (02q)\n');

  const res = checkCorpusHygiene(dir);
  assert.equal(res.ok, false);
  const flaggedAgentLines = res.violations
    .filter((v) => v.rule === 'NO-INTERNAL-PLAN-REFS' && v.file === '.agents/agents/sample.md')
    .map((v) => v.line);
  assert.deepEqual(flaggedAgentLines, [2, 3, 4, 5]);
  assert.ok(res.violations.some((v) => v.rule === 'NO-INTERNAL-PLAN-REFS' && v.file === 'AGENTS.md'));
});
