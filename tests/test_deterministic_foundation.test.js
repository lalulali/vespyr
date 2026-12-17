'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const QA_CHECK = path.join(ROOT, '.agents/scripts/qa_check.js');
const { checkBehavioralProof, computeSignature } = require(QA_CHECK);

test('DF-9 & DF-13: feature-map and repo-guardrails templates exist with required sections', () => {
  const featureMap = fs.readFileSync(
    path.join(ROOT, '.agents/templates/product/feature-map-template.md'),
    'utf8'
  );
  assert.match(featureMap, /Reusable Driver Command/);
  assert.match(featureMap, /Key States & Transitions/);
  assert.match(featureMap, /State Transition Summary/);

  const guardrails = fs.readFileSync(
    path.join(ROOT, '.agents/templates/architecture/repo-guardrails-template.md'),
    'utf8'
  );
  assert.match(guardrails, /Module & Process Import Boundaries/);
  assert.match(guardrails, /Banned Footgun APIs/);
  assert.match(guardrails, /Fast Pre-PR Verify Command/);
});

test('DF-11: checkBehavioralProof is backwards-compatible on doc-only reports and strict when required', () => {
  const docOnly = '# QA Report\n**Date:** 2026-12-07\n**Release recommendation:** [GO]\n';
  assert.equal(checkBehavioralProof(docOnly).ok, true);
  assert.equal(checkBehavioralProof(docOnly).active, false);

  const missingWhenRequired = checkBehavioralProof(docOnly, { requireBehavioralProof: true });
  assert.equal(missingWhenRequired.active, true);
  assert.equal(missingWhenRequired.ok, false);
  assert.match(missingWhenRequired.failures[0], /Behavioral Proof/);

  const runtimeFlagMissing = checkBehavioralProof(
    '# QA Report\n**Runtime-Change:** yes\n**Release recommendation:** [GO]\n'
  );
  assert.equal(runtimeFlagMissing.active, true);
  assert.equal(runtimeFlagMissing.ok, false);

  const placeholderProof = [
    '# QA Report',
    '## Behavioral Proof',
    '- **Driver:** {command}',
    '- **Exit:** TBD',
    '- **Evidence:** N/A',
  ].join('\n');
  const placeholderRes = checkBehavioralProof(placeholderProof);
  assert.equal(placeholderRes.ok, false);
  assert.equal(placeholderRes.failures.length, 3);

  const validProof = [
    '# QA Report',
    '**Runtime-Change:** yes',
    '## Behavioral Proof',
    '- **Driver:** node .agents/scripts/lib/corpus_hygiene.js',
    '- **Exit:** 0',
    '- **Evidence:** artifacts/output/05-execution/quality/proof-trace.log',
  ].join('\n');
  const validRes = checkBehavioralProof(validProof, { requireBehavioralProof: true });
  assert.equal(validRes.active, true);
  assert.equal(validRes.ok, true);
  assert.equal(validRes.failures.length, 0);

  // When root is supplied, Evidence file path must exist on disk
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-qa-bp-'));
  const missingFileRes = checkBehavioralProof(validProof, { requireBehavioralProof: true, root: tmpRoot });
  assert.equal(missingFileRes.ok, false);
  assert.match(missingFileRes.failures[0], /Evidence file not found on disk/);

  const evAbs = path.join(tmpRoot, 'artifacts/output/05-execution/quality/proof-trace.log');
  fs.mkdirSync(path.dirname(evAbs), { recursive: true });
  fs.writeFileSync(evAbs, 'driver ok\n', 'utf8');
  const foundFileRes = checkBehavioralProof(validProof, { requireBehavioralProof: true, root: tmpRoot });
  assert.equal(foundFileRes.ok, true);
});

test('QA review: qa_check.js CLI --require-behavioral-proof blocks missing proof and passes with real evidence file', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-qa-cli-'));
  const qualDir = path.join(tmpRoot, 'artifacts/output/05-execution/quality');
  fs.mkdirSync(qualDir, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);

  const reportPath = path.join(qualDir, 'qa-report.md');
  const signoffPath = path.join(qualDir, 'qa-signoff.md');

  fs.writeFileSync(reportPath, `# QA Report\n**Date:** ${today}\n**Release recommendation:** [GO]\n`, 'utf8');
  const sig1 = computeSignature(reportPath);
  fs.writeFileSync(
    signoffPath,
    `---\ndate: ${today}\nverdict: GO\n---\n**Mode:** M1\n**Signature:** ${sig1}\nVERDICT: [GO]\n`,
    'utf8'
  );

  const failCli = spawnSync(
    process.execPath,
    [QA_CHECK, '--root', tmpRoot, '--require-behavioral-proof'],
    { encoding: 'utf8' }
  );
  assert.equal(failCli.status, 1);
  assert.match(failCli.stderr, /Behavioral Proof/);

  const evAbs = path.join(qualDir, 'proof-trace.log');
  fs.writeFileSync(evAbs, 'exit=0\n', 'utf8');
  fs.writeFileSync(
    reportPath,
    [
      '# QA Report',
      `**Date:** ${today}`,
      '**Release recommendation:** [GO]',
      '## Behavioral Proof',
      '- **Driver:** node .agents/scripts/lib/corpus_hygiene.js',
      '- **Exit:** 0',
      '- **Evidence:** artifacts/output/05-execution/quality/proof-trace.log',
    ].join('\n'),
    'utf8'
  );
  const sig2 = computeSignature(reportPath);
  fs.writeFileSync(
    signoffPath,
    `---\ndate: ${today}\nverdict: GO\n---\n**Mode:** M1\n**Signature:** ${sig2}\nVERDICT: [GO]\n`,
    'utf8'
  );

  const passCli = spawnSync(
    process.execPath,
    [QA_CHECK, '--root', tmpRoot, '--require-behavioral-proof'],
    { encoding: 'utf8' }
  );
  assert.equal(passCli.status, 0, passCli.stderr);
});

test('DF-10, DF-12, DF-14, DF-15: skills and agent contracts reference behavioral proof & guardrail scaffolding', () => {
  const filesAndPatterns = [
    ['.agents/agents/architect.md', /repo-guardrails-template\.md/],
    ['.agents/agents/tech-lead.md', /repo-guardrails-template\.md/],
    ['.agents/agents/code-reviewer.md', /Turn recurring findings into deterministic checks/],
    ['.agents/agents/developer.md', /repo-guardrails-template\.md/],
    ['.agents/agents/developer.md', /feature-map-template\.md/],
    ['.agents/agents/qa-engineer.md', /--require-behavioral-proof/],
    ['.agents/agents/product-designer.md', /User-Facing State Transitions/],
    ['.agents/agents/devops-engineer.md', /corpus_hygiene\.js/],
    ['.agents/agents/memory-controller.md', /stream-ndjson/],
    ['.agents/agents/ml-ai-engineer.md', /graduate-check/],
    ['.agents/references/developer-guidelines.md', /repo-guardrails-template\.md/],
    ['.agents/skills/plan/SKILL.md', /repo-guardrails-template\.md/],
    ['.agents/skills/review/SKILL.md', /excuse_comment_check\.js/],
    ['.agents/skills/launch/SKILL.md', /--require-behavioral-proof/],
    ['.agents/skills/incident/SKILL.md', /graduate-check/],
    ['.agents/skills/iterate/SKILL.md', /feature-map-template\.md/],
    ['.agents/skills/iterate/steps/step-04-plan-execute.md', /Behavioral Proof/],
    ['.agents/skills/create-skill/SKILL.md', /corpus_hygiene\.js/],
    ['.agents/skills/create-agent/SKILL.md', /corpus_hygiene\.js/],
    ['.agents/skills/develop/steps/step-02-architecture.md', /repo-guardrails-template\.md/],
    ['.agents/skills/develop/steps/step-03a-arch-review.md', /repo-guardrails-template\.md/],
    ['.agents/skills/develop/steps/step-06-dev-loop.md', /feature-map-template\.md/],
    ['.agents/skills/develop/steps/step-07-quality-gates.md', /--require-behavioral-proof/],
    ['.agents/skills/develop/steps/step-10-completion.md', /--require-behavioral-proof/],
    ['.agents/skills/test/SKILL.md', /Behavioral Proof/],
    ['.agents/skills/test/steps/step-04-completion.md', /## Behavioral Proof/],
    ['.agents/skills/design/steps/step-04b-finalize.md', /User-Facing State Transitions/],
    ['.agents/skills/design/steps/step-04c-lock-handoff.md', /User-Facing State Transitions/],
    ['.agents/skills/design/steps/step-06a-handoff.md', /User-Facing State Transitions/],
  ];
  for (const [rel, re] of filesAndPatterns) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(content, re, `Expected ${rel} to match ${re}`);
  }
});

test('Frontend UI Polish two-exit contract: deterministic checks in repo-guardrails, optical rules in design & review', () => {
  const guardrails = fs.readFileSync(path.join(ROOT, '.agents/templates/architecture/repo-guardrails-template.md'), 'utf8');
  assert.match(guardrails, /## 4\. Frontend UI Guardrails/);
  assert.match(guardrails, /svh/);
  assert.match(guardrails, /focus-visible/);
  assert.match(guardrails, /375px/);
  assert.match(guardrails, /launch-preflight-routing\.md/);

  const designTpl = fs.readFileSync(path.join(ROOT, '.agents/templates/product/design.md'), 'utf8');
  assert.match(designTpl, /hue-tinted/i);
  assert.match(designTpl, /group/i);

  const designer = fs.readFileSync(path.join(ROOT, '.agents/agents/product-designer.md'), 'utf8');
  assert.match(designer, /Optical craft & polish rules/);

  const review = fs.readFileSync(path.join(ROOT, '.agents/skills/review/SKILL.md'), 'utf8');
  assert.match(review, /Frontend UI Polish/);
});
