'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SKILLS = [
  'show-me-your-work',
  'in-your-own-words',
  'verification-harness',
  'formal-verification',
  'statechart',
  'issue-triage',
  'arena',
];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('03k: every adopted skill exists, has the required sections, and passes the core audit', () => {
  const { auditSkill } = require(path.join(ROOT, '.agents/scripts/skill_ingestion_audit.js'));
  for (const name of SKILLS) {
    const dir = path.join(ROOT, '.agents/skills', name);
    const text = read(`.agents/skills/${name}/SKILL.md`);
    assert.match(text, /^---\nname: /, `${name}: frontmatter`);
    assert.match(text, /^## What this skill does$/m, `${name}: what section`);
    assert.match(text, /^## When to use$/m, `${name}: when section`);
    assert.doesNotMatch(text, /\b(03k|HS-\d+|DF-\d+)\b/, `${name}: internal plan reference`);
    const result = auditSkill(dir);
    assert.equal(result.pass, true, `${name}: ${JSON.stringify(result.findings)}`);
  }
});

test('03k: every adopted skill ships a command stub', () => {
  for (const name of SKILLS) {
    const stub = path.join(ROOT, '.agents/commands', `${name}.md`);
    assert.equal(fs.existsSync(stub), true, `${name}: missing .agents/commands/${name}.md`);
  }
});

test('03k: the help-me catalog and the skills catalog list every skill on disk', () => {
  const onDisk = fs.readdirSync(path.join(ROOT, '.agents/skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const catalog = JSON.parse(read('.agents/skills/help-me/skills-catalog.json'));
  assert.deepEqual(catalog.map((entry) => entry.name).sort(), onDisk);

  const skillsDoc = read('.agents/skills.md');
  for (const name of onDisk) {
    assert.match(skillsDoc, new RegExp(`\\\`/${name}\\\``), `.agents/skills.md is missing /${name}`);
  }
  assert.match(skillsDoc, /Curated Skills Catalog \(\d+ Skills\)/);
});

test('03k: status exposes telemetry and recent decisions', () => {
  const status = read('.agents/skills/status/SKILL.md');
  assert.match(status, /hot_path_analyzer\.js --days=90/);
  assert.match(status, /dispatch_ledger\.js summary/);
  assert.match(status, /### Telemetry \(last 90 days\)/);
  assert.match(status, /### Recent Decisions/);
});

test('03k: bug-fix evidence is wired into test, develop and review', () => {
  const testSkill = read('.agents/skills/test/SKILL.md');
  assert.match(testSkill, /Bug-fix repro gate/);
  assert.match(testSkill, /baseline-broken evidence/);
  assert.match(testSkill, /same path passing twice/);

  const develop = read('.agents/skills/develop/steps/step-07-quality-gates.md');
  assert.match(develop, /Bug-fix evidence/);
  assert.match(develop, /baseline-broken evidence/);

  const review = read('.agents/skills/review/SKILL.md');
  assert.match(review, /Bug-fix evidence/);
  assert.match(review, /baseline-broken proof/);
  assert.match(review, /mark the claim `unverified`/);
});

test('03k: the bug-fix QA gate rejects a report with no evidence section', () => {
  const { checkBugfixProof } = require(path.join(ROOT, '.agents/scripts/qa_check.js'));
  const missing = checkBugfixProof('# QA report\n\nAll good.\n', { requireBugfixProof: true });
  assert.equal(missing.ok, false);
  assert.match(missing.failures.join(' '), /Bug-Fix Evidence/);

  const placeholder = checkBugfixProof(
    '## Bug-Fix Evidence\n\n- Baseline broken: TODO\n- Repro: {link}\n- Fix: n/a\n- Result: TBD\n',
    { requireBugfixProof: true }
  );
  assert.equal(placeholder.ok, false);

  const filled = checkBugfixProof(
    '## Bug-Fix Evidence\n\n- Baseline broken: tests/repro.test.js fails on main\n- Repro: `node --test tests/repro.test.js`\n- Fix: commit abc123\n- Result: passes twice\n',
    { requireBugfixProof: true }
  );
  assert.equal(filled.ok, true, filled.failures.join(' '));
  assert.equal(checkBugfixProof('no section', {}).ok, true, 'gate is opt-in');
});

test('03k: worker isolation is present in every generated entry point', () => {
  for (const rel of ['AGENTS.md', 'agent.md', 'CLAUDE.md', '.agents/templates/system/AGENTS.md.canonical']) {
    const text = read(rel);
    assert.match(text, /### 3a\. Worker Isolation \(multi-agent runs\)/, `${rel}: worker isolation`);
    assert.match(text, /coordinator owns every external write/, `${rel}: one poster`);
    assert.match(text, /must not pass a write credential/, `${rel}: no child credentials`);
    assert.match(text, /confirm none is exposed/, `${rel}: preflight check`);
    assert.match(text, /Freeze the source repository, issue, thread and revision/, `${rel}: immutable coordinates`);
  }
});

test('03k: harness skills write to loader-scanned paths with distinct prefixes', () => {
  const verification = read('.agents/skills/verification-harness/SKILL.md');
  assert.match(verification, /\.agents\/skills\/verify-<app>\/SKILL\.md/);
  assert.match(verification, /record the exact failure and stop/);
  assert.match(verification, /Cap the pass at 20 features or 30 minutes/);

  const formal = read('.agents/skills/formal-verification/SKILL.md');
  assert.match(formal, /\.agents\/skills\/check-<area>\/SKILL\.md/);
  assert.match(formal, /tool and its exact version/);
  assert.match(formal, /inconclusive \(timeout\)/);
  assert.doesNotMatch(formal, /Prefer a tool the project can install/);
});

test('03k: triage, arena and intent restatement keep their fail-closed rules', () => {
  const triage = read('.agents/skills/issue-triage/SKILL.md');
  assert.match(triage, /NEEDS-INFO — no tracker access/);
  assert.match(triage, /`VALID` requires `confirmed` or `likely`/);
  assert.match(triage, /claimed the fix/);

  const arena = read('.agents/skills/arena/SKILL.md');
  assert.match(arena, /one worktree per candidate|worktree_create/);
  assert.match(arena, /recommendation is the default/);
  assert.match(arena, /same model counts as a single-model review/);

  const ownWords = read('.agents/skills/in-your-own-words/SKILL.md');
  assert.match(ownWords, /ask for the user's confirmation and permission before making any edit/i);
  assert.match(ownWords, /Do not proceed in the same turn/i);
  assert.match(ownWords, /Track Fork card replaces this skill/);
});

test('03k: merged pstack rules are owned by existing skills and agents', () => {
  const selfLearning = read('.agents/skills/self-learning/SKILL.md');
  assert.match(selfLearning, /--kind=checkable/);
  assert.match(selfLearning, /--enforced-by/);
  assert.match(selfLearning, /graduate-check --prune/);

  assert.match(read('.agents/agents/performance-engineer.md'), /n ≥ 3 per side/);
  assert.match(read('.agents/agents/performance-engineer.md'), /label the number `anecdote`/);
  assert.match(read('.agents/agents/technical-writer.md'), /one instruction per sentence/i);
  assert.match(read('.agents/skills/humanize/SKILL.md'), /^## Technical documents$/m);

  const grill = read('.agents/skills/grill-me/SKILL.md');
  assert.doesNotMatch(grill, /in-your-own-words/);
});

test('03k: statechart is wired into design, develop and test', () => {
  for (const rel of [
    '.agents/skills/design/steps/step-04c-lock-handoff.md',
    '.agents/skills/develop/steps/step-06-dev-loop.md',
    '.agents/skills/test/SKILL.md',
  ]) {
    assert.match(read(rel), /statechart/, `${rel} does not mention statechart`);
  }
  const statechart = read('.agents/skills/statechart/SKILL.md');
  assert.match(statechart, /state × event matrix/);
  assert.match(statechart, /reachable set/);
  assert.match(statechart, /formal check not run — no verification record/);
});
