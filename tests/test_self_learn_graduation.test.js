'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SELF_LEARN = path.resolve(__dirname, '../.agents/scripts/self_learn.js');
const {
  paths,
  loadPatterns,
  promotePattern,
  promoteInstinct,
  graduateCheck,
  suggest,
  scan,
} = require(SELF_LEARN);

function makeTempProject() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-grad-'));
  fs.mkdirSync(path.join(dir, 'artifacts', 'memory'), { recursive: true });
  fs.mkdirSync(path.join(dir, '.agents', 'state'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'artifacts', 'memory', 'patterns-and-conventions.md'),
    '# Patterns & Conventions\n\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, 'artifacts', 'memory', 'instincts.md'),
    '# Instincts\n\n## Active Instincts\n\n## Demoted Instincts\n\n',
    'utf8'
  );
  return dir;
}

test('DF-1: promotePattern stores judgment vs checkable kind and enforced_by', () => {
  const root = makeTempProject();
  const p = paths(root);

  const j = promotePattern(p, [
    '--title=Challenge weak product premises early',
    '--kind=judgment',
    '--occurrences=3',
    '--agents=@founder,@architect',
    '--last-seen=2026-12-01',
  ]);
  assert.equal(j.kind, 'judgment');

  const c = promotePattern(p, [
    '--title=Forbid direct renderer-to-main imports',
    '--kind=checkable',
    '--enforced-by=tests/lint_boundaries.test.js',
    '--occurrences=4',
    '--agents=@developer,@code-reviewer',
    '--last-seen=2026-12-02',
  ]);
  assert.equal(c.kind, 'checkable');
  assert.equal(c.enforced_by, 'tests/lint_boundaries.test.js');

  const loaded = loadPatterns(p);
  assert.equal(loaded.length, 2);
  assert.equal(loaded[0].kind, 'judgment');
  assert.equal(loaded[1].kind, 'checkable');
  assert.equal(loaded[1].enforced_by, 'tests/lint_boundaries.test.js');
});

test('DF-2: graduate-check exits 1 when checkable pattern has missing or absent enforced_by check', () => {
  const root = makeTempProject();
  const p = paths(root);

  promotePattern(p, [
    '--title=Disallow missing signature fields',
    '--kind=checkable',
    '--occurrences=3',
    '--agents=@qa-engineer,@developer',
  ]);

  const res = spawnSync(process.execPath, [SELF_LEARN, 'graduate-check', '--root', root], {
    encoding: 'utf8',
  });
  assert.equal(res.status, 1);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.ungraduated.length, 1);
  assert.equal(parsed.ungraduated[0].title, 'Disallow missing signature fields');
  assert.equal(parsed.graduation_rate, 0);
});

test('DF-2: graduate-check --prune graduates checkable pattern & prunes checkable instinct while keeping judgment instinct', () => {
  const root = makeTempProject();
  const p = paths(root);

  fs.mkdirSync(path.join(root, 'checks'), { recursive: true });
  fs.writeFileSync(path.join(root, 'checks', 'no_bad_imports.js'), 'module.exports = () => true;\n', 'utf8');

  promotePattern(p, [
    '--title=Ban legacy imports across modules',
    '--kind=checkable',
    '--enforced-by=checks/no_bad_imports.js',
    '--occurrences=5',
    '--agents=@developer,@architect',
  ]);

  fs.writeFileSync(
    p.instincts,
    `# Instincts

## Active Instincts

### [INS-001] Always state evidence before signoff
**Source pattern:** Evidence first
**Promoted:** 2026-10-01
**Evidence:** 2 ADR references
**Status:** active

### [INS-002] Ban legacy imports across modules
**Source pattern:** Ban legacy imports across modules
**Kind:** checkable
**Enforced-By:** checks/no_bad_imports.js
**Promoted:** 2026-10-01
**Evidence:** 2 ADR references
**Status:** active

## Demoted Instincts

`,
    'utf8'
  );

  const preview = graduateCheck(p, []);
  assert.equal(preview.ungraduated.length, 0);
  assert.equal(preview.ready_to_prune.length, 2);

  const pruned = graduateCheck(p, ['--prune']);
  assert.equal(pruned.ungraduated.length, 0);
  assert.equal(pruned.pruned.length, 2);
  assert.equal(pruned.graduation_rate, 1);

  const patText = fs.readFileSync(p.patterns, 'utf8');
  assert.match(patText, /\[GRADUATED: checks\/no_bad_imports\.js\]/);
  assert.match(patText, /\*\*Status:\*\*\s*graduated/);

  const insText = fs.readFileSync(p.instincts, 'utf8');
  const activePart = insText.split('## Demoted Instincts')[0];
  const demotedPart = insText.split('## Demoted Instincts')[1];
  assert.match(activePart, /\[INS-001\] Always state evidence before signoff/);
  assert.doesNotMatch(activePart, /\[INS-002\]/);
  assert.match(demotedPart, /\[INS-002\] Ban legacy imports across modules/);
  assert.match(demotedPart, /\*\*Graduated:\*\*.*checks\/no_bad_imports\.js/);
});

test('QA/ML-AI review: promoteInstinct blocks checkable and graduated patterns', () => {
  const root = makeTempProject();
  const p = paths(root);

  fs.mkdirSync(path.join(root, 'artifacts', 'output', '04-architecture'), { recursive: true });
  fs.writeFileSync(path.join(root, 'artifacts', 'output', '04-architecture', 'adr-001.md'), 'Ban raw sql queries', 'utf8');
  fs.writeFileSync(path.join(root, 'artifacts', 'output', '04-architecture', 'adr-002.md'), 'Ban raw sql queries', 'utf8');
  fs.mkdirSync(path.join(root, 'checks'), { recursive: true });
  fs.writeFileSync(path.join(root, 'checks', 'no_raw_sql.js'), 'module.exports = () => true;\n', 'utf8');

  promotePattern(p, [
    '--title=Ban raw sql queries',
    '--kind=checkable',
    '--enforced-by=checks/no_raw_sql.js',
    '--occurrences=3',
    '--agents=@developer,@architect',
  ]);
  // Age pattern past 30 days so only kind/status check triggers
  const aged = fs.readFileSync(p.patterns, 'utf8').replace(/\[promoted: \d{4}-\d{2}-\d{2}\]/, '[promoted: 2026-01-01]');
  fs.writeFileSync(p.patterns, aged, 'utf8');

  assert.throws(
    () => promoteInstinct(p, ['--pattern=Ban raw sql queries', '--approve']),
    /Checkable pattern/
  );

  graduateCheck(p, ['--prune']);
  assert.throws(
    () => promoteInstinct(p, ['--pattern=Ban raw sql queries', '--approve']),
    /already graduated/
  );
});

test('QA/ML-AI review: graduateCheck bounds rate in [0,1], rejects traversal and comment-only stubs, and surfaces in suggest/scan', () => {
  const root = makeTempProject();
  const p = paths(root);

  fs.mkdirSync(path.join(root, 'checks'), { recursive: true });
  fs.writeFileSync(path.join(root, 'checks', 'stub.js'), '// check\n/* comment only */\n', 'utf8');

  // Pattern + matching active instinct with missing enforced_by (must not make graduation_rate negative)
  promotePattern(p, [
    '--title=Disallow unlinked excuse comments',
    '--kind=checkable',
    '--enforced-by=../../etc/passwd',
    '--occurrences=4',
    '--agents=@developer,@code-reviewer',
  ]);
  promotePattern(p, [
    '--title=Reject stub check files',
    '--kind=checkable',
    '--enforced-by=checks/stub.js',
    '--occurrences=3',
    '--agents=@qa-engineer,@developer',
  ]);
  fs.writeFileSync(
    p.instincts,
    `# Instincts

## Active Instincts

### [INS-001] Disallow unlinked excuse comments
**Kind:** checkable
**Status:** active

## Demoted Instincts
`,
    'utf8'
  );

  const res = graduateCheck(p, []);
  assert.equal(res.total_checkable, 2);
  assert.equal(res.graduation_rate, 0);
  assert.ok(res.graduation_rate >= 0 && res.graduation_rate <= 1);
  assert.ok(res.ungraduated.some((u) => /invalid or escaping/i.test(u.reason)));
  assert.ok(res.ungraduated.some((u) => /no executable\/substantive check/i.test(u.reason)));

  const s = suggest(p, ['--quiet']);
  assert.equal(s.graduation.total_checkable, 2);
  assert.equal(s.graduation.graduation_rate, 0);
  assert.equal(s.graduation.ungraduated_count, 3);

  const sc = scan(p, ['--quiet']);
  assert.equal(sc.graduation.total_checkable, 2);
  assert.match(fs.readFileSync(p.digest, 'utf8'), /Rule graduation rate: 0%/);
});
