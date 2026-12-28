'use strict';

/**
 * End-to-end migration test for upgrading a 2.0.x project to 2.1.0:
 *   1. `bin/cli.js init` + `bin/cli.js update` installs `.agents/scripts/lib/verdicts.js`
 *      and ships clean `vespyr-dna.md` / `glossary.md` with zero retired tokens.
 *   2. `bin/cli.js verify` passes immediately after upgrade.
 *   3. Pre-2.1 user artifacts on disk (legacy `[GO]`, `[CONDITIONAL]`, `[RESHAPE]`,
 *      `[NO-GO]`, `[SPC: ...]`, `**Route:**`) continue to validate cleanly through
 *      the upgraded 2.1.0 scripts AND new 2.1.0 artifacts validate cleanly too.
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const CLI = path.join(REPO, 'bin', 'cli.js');
const { parseMarkdownAST, normalizeVerdict } = require(path.join(REPO, 'tools', 'eval', 'lib', 'ast.js'));
const verdicts = require(path.join(REPO, '.agents', 'scripts', 'lib', 'verdicts.js'));

function runNode(args, cwd) {
  return spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
}

function sha256File(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const mtimeMs = fs.statSync(filePath).mtimeMs;
  return crypto.createHash('sha256').update(content + '\n' + String(mtimeMs)).digest('hex');
}

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-v21-mig-'));
  try {
    fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('lib/verdicts.js normalizes every pre-2.1 alias cleanly', () => {
  assert.strictEqual(verdicts.normalizeDecisionVerdict('[GO]'), 'PROCEED');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('PASS'), 'PROCEED');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('[CONDITIONAL]'), 'HOLD');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('CONDITIONAL GO'), 'HOLD');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('[RESHAPE]'), 'REFRAME');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('pivot'), 'REFRAME');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('[NO-GO]'), 'STOP');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('NO  GO'), 'STOP');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('NO\u2013GO'), 'STOP');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('kill'), 'STOP');
  assert.strictEqual(verdicts.normalizeDecisionVerdict('CONFIRMED'), 'CONFIRMED');
  assert.strictEqual(verdicts.isLegacyDecisionToken('RESHAPE'), true);
  assert.strictEqual(verdicts.isLegacyDecisionToken('PROCEED'), false);
  assert.strictEqual(normalizeVerdict('KILL'), 'STOP');
});

test('init + update ships lib/verdicts.js, clean prompt docs, and verifies existing 2.0.x artifacts', () => {
  withTempDir((target) => {
    // 1. Install fresh copy then run update (simulating upgrade to 2.1.0).
    let r = runNode([CLI, 'init', '--yes', '--harness', 'opencode'], target);
    assert.strictEqual(r.status, 0, `init failed: ${r.stderr || r.stdout}`);

    r = runNode([CLI, 'update', '--yes'], target);
    assert.strictEqual(r.status, 0, `update failed: ${r.stderr || r.stdout}`);

    r = runNode([CLI, 'verify'], target);
    assert.strictEqual(r.status, 0, `verify failed: ${r.stderr || r.stdout}`);

    // 2. Shared helper is shipped; prompt docs carry zero retired tokens.
    const helperPath = path.join(target, '.agents', 'scripts', 'lib', 'verdicts.js');
    assert.ok(fs.existsSync(helperPath), 'lib/verdicts.js must be installed in upgraded projects');

    const legacyRe = /\[(?:GO|RESHAPE|NO-GO|PASS|PIVOT|KILL|CONDITIONAL)\]/;
    for (const rel of ['references/vespyr-dna.md', 'references/glossary.md']) {
      const text = fs.readFileSync(path.join(target, '.agents', rel), 'utf8');
      assert.ok(!legacyRe.test(text), `${rel} in upgraded project must contain zero retired tokens`);
    }

    // 3. Seed legacy 2.0.x artifacts into the upgraded project.
    const qaDir = path.join(target, 'artifacts', 'output', '05-execution', 'quality');
    const launchDir = path.join(target, 'artifacts', 'output', '06-launch');
    const researchDir = path.join(target, 'artifacts', 'output', '02-research');
    const discDir = path.join(target, 'artifacts', 'output', '01-discovery');
    fs.mkdirSync(qaDir, { recursive: true });
    fs.mkdirSync(launchDir, { recursive: true });
    fs.mkdirSync(researchDir, { recursive: true });
    fs.mkdirSync(discDir, { recursive: true });

    const today = new Date().toISOString().slice(0, 10);
    const reportPath = path.join(qaDir, 'qa-report.md');
    fs.writeFileSync(reportPath, `# QA Report\n\nDate: ${today}\nRelease recommendation: GO\n`);
    const sig = sha256File(reportPath);
    fs.writeFileSync(path.join(qaDir, 'coverage-report.md'), '# Coverage\n');
    const signoffPath = path.join(qaDir, 'qa-signoff.md');
    fs.writeFileSync(signoffPath, `---\nfeature: legacy-demo\ndate: "${today}"\nverdict: "GO"\n---\n# QA Sign-off\nVERDICT: [GO]\nMode: M2\nSignature: ${sig}\n\n## Evidence\n| E | P | R |\n|---|---|---|\n| C | \`05-execution/quality/coverage-report.md\` | pass |\n`);

    const devCheck = runNode([path.join(target, '.agents', 'scripts', 'develop_completion_check.js'), 'check', '--root', target, '--require-signoff', '--json'], target);
    assert.strictEqual(devCheck.status, 0, `legacy [GO] signoff should pass: ${devCheck.stdout || devCheck.stderr}`);
    assert.strictEqual(JSON.parse(devCheck.stdout).signoff.verdict, 'PROCEED');

    const qaCheck = runNode([path.join(target, '.agents', 'scripts', 'qa_check.js'), '--root', target, '--json'], target);
    assert.strictEqual(qaCheck.status, 0, `legacy GO qa_check should pass: ${qaCheck.stdout || qaCheck.stderr}`);
    assert.strictEqual(JSON.parse(qaCheck.stdout).recommendation, 'PROCEED');

    // Legacy [CONDITIONAL] sign-off normalizes to HOLD.
    const condSignoff = path.join(qaDir, 'qa-signoff-cond.md');
    fs.writeFileSync(condSignoff, `# QA Sign-off\nVERDICT: [CONDITIONAL]\n\n## Conditions\n| # | Condition | Owner | Due | Blocking? |\n|---|---|---|---|---|\n| C1 | Re-run load test | @qa-engineer | 2026-12-31 | no |\n`);
    const condCheck = runNode([path.join(target, '.agents', 'scripts', 'develop_completion_check.js'), 'check', '--root', target, '--signoff', condSignoff, '--json'], target);
    assert.strictEqual(condCheck.status, 0, `legacy [CONDITIONAL] should pass: ${condCheck.stdout || condCheck.stderr}`);
    assert.strictEqual(JSON.parse(condCheck.stdout).signoff.verdict, 'HOLD');

    // Legacy launch go-nogo-decision.md with NO-GO still blocks deployment as STOP.
    fs.writeFileSync(path.join(launchDir, 'release-readiness.md'), '# Release Readiness\n\n| Agent | Scope | State | Evidence | Date |\n|---|---|---|---|---|\n| @qa-engineer | Tests | `SATISFIED` | qa-signoff.md green | ' + today + ' |\n');
    fs.writeFileSync(path.join(launchDir, 'go-nogo-decision.md'), '# Go/No-Go\n\n**Decision:** NO-GO\n\n## Rollback\n@devops-engineer reverts image in 4 minutes if error rate exceeds 2%.\n');
    const launchStop = runNode([path.join(target, '.agents', 'scripts', 'launch_readiness_check.js'), 'check', '--root', target, '--require-readiness', '--json'], target);
    assert.strictEqual(launchStop.status, 1);
    assert.ok(JSON.parse(launchStop.stdout).failures.some((f) => /\*\*STOP\*\*/.test(f)), launchStop.stdout);

    // Legacy validation-results.md with [RESHAPE] normalizes to REFRAME.
    const valPath = path.join(researchDir, 'validation-results.md');
    fs.writeFileSync(valPath, `### [VALIDATION] Concierge MVP — admins abandon checkout at address step [date: 2026-10-11] [agent: @founder]\n\n**Hypothesis:** Admins abandon checkout because validation errors hide which field failed.\n\n**Method used:** Concierge MVP.\nTest: 10 admins over 2 weeks.\n\n**Signal.** This validates the hypothesis if at least 6 of 10 finish without support. It invalidates the hypothesis if fewer than 3 finish.\n\n**Confounds.** Sample bias from engaged power users.\n\n**Verdict:** \`[RESHAPE]\` — simplify the error summary first.\n\n**Status:** active\n`);
    const valCheck = runNode([path.join(target, '.agents', 'scripts', 'validation_record_check.js'), 'check', '--file', valPath, '--json'], target);
    assert.strictEqual(valCheck.status, 0, `legacy [RESHAPE] validation should pass: ${valCheck.stdout || valCheck.stderr}`);
    assert.strictEqual(JSON.parse(valCheck.stdout).verdict, 'REFRAME');

    // Legacy brainstorming-session.md carrying [GO] + [SPC: ...] + **Route:** passes without placeholder errors.
    const bsPath = path.join(discDir, 'brainstorming-session.md');
    fs.writeFileSync(bsPath, `# Brainstorming Session — checkout abandonment\n\n**Date:** 2026-10-11\n**Sharpened topic:** Why operations admins abandon checkout at the address step and how to fix it\n**Method:** Six Thinking Hats\n\n## Key Ideas\n1. Visible address preview step.\n\n## Decisions\n- Shortlist idea 1.\n\n## Open Questions\n1. **Risk:** preview adds one extra click.\n\n[SPC: inversion-applied]\n\n**Verdict:** Preview step.\n**Gate:** [GO]\n**Route:** grill-me (single bet)\n`);
    const bsCheck = runNode([path.join(target, '.agents', 'scripts', 'brainstorming_session_check.js'), 'check', '--file', bsPath, '--json'], target);
    assert.strictEqual(bsCheck.status, 0, `legacy brainstorming session should pass: ${bsCheck.stdout || bsCheck.stderr}`);

    // Legacy roundtable transcript normalizes GO/RESHAPE onto PROCEED/REFRAME and counts legacyTags.
    const rtDir = path.join(target, 'rt-legacy');
    fs.mkdirSync(rtDir, { recursive: true });
    fs.writeFileSync(path.join(rtDir, 'demo_native_1.md'), `# T\n\n\`\`\`roundtable-coverage\npanel: @architect,@tech-lead\nchallenges:\n- @architect -> @tech-lead:\n- @tech-lead -> @architect:\n\`\`\`\n\n[VERDICT: GO]\n[VERDICT: RESHAPE]\n\n[SYNTHESIS: RESHAPE]\n`);
    const rtCheck = runNode([path.join(target, '.agents', 'scripts', 'roundtable_eval.js'), 'score', '--dir', rtDir, '--json'], target);
    assert.strictEqual(rtCheck.status, 0, `legacy roundtable transcript should pass: ${rtCheck.stdout || rtCheck.stderr}`);
    const rtJson = JSON.parse(rtCheck.stdout);
    assert.strictEqual(rtJson.verdictStability.demo.nativeModalSynthesis, 'REFRAME');
    assert.deepStrictEqual(rtJson.detail[0].decisionVerdicts, ['PROCEED', 'REFRAME']);

    // AST normalizes legacy [NO-GO] and still enforces Zero-Blueprint-on-Stop.
    const ast = parseMarkdownAST('Do not build this — zero demand found.\n\nVERDICT: [NO-GO]\n\n```js\nconst x = 1;\n```');
    assert.deepStrictEqual(ast.verdicts, ['STOP']);
    assert.strictEqual(ast.violatesZeroBlueprintOnStop, true);
  });
});
