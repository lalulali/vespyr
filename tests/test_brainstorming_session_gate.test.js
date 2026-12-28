/**
 * tests/test_brainstorming_session_gate.test.js — Exploration-tier gate for /brainstorming.
 *
 * /brainstorming is an exploration skill (no formal Decision Gate verdict card, no mandatory
 * Step 4b routing script, no [SPC: ...] marker taxonomy). The script checks:
 *   - Date & no unfilled template placeholders
 *   - Substantive sharpened topic
 *   - Exact method name(s) in methods.csv
 *   - Honesty Check: at least one concrete tension, risk, trade-off, or open question in the
 *     substance sections — OR an auditable declaration of what was checked and not found
 *   - Required output sections: ## Key Ideas, ## Decisions, ## Open Questions
 *   - **Suggested Next Step:** field
 */

'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const GATE = path.join(REPO, '.agents/scripts/brainstorming_session_check.js');
const METHODS = path.join(REPO, '.agents/skills/brainstorming/methods.csv');

function check(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brainstorm-'));
  const f = path.join(dir, 'brainstorming-session.md');
  fs.writeFileSync(f, body);
  const r = spawnSync(process.execPath, [GATE, 'check', '--file', f, '--methods', METHODS, '--json'], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  fs.rmSync(dir, { recursive: true, force: true });
  let j = {};
  try { j = JSON.parse(r.stdout || '{}'); } catch { /* fail-closed prints JSON too */ }
  return { code: r.status, json: j };
}
const has = (r, re) => r.json.failures && r.json.failures.some((f) => re.test(f));

const SESSION = ({ method = 'Six Thinking Hats', nextStep = '`/validate-idea` on Idea 1', tensions } = {}) => `# Brainstorming Session — checkout abandonment

**Date:** 2026-10-11
**Sharpened topic:** Why operations admins abandon checkout at the address step, and what would let them finish without calling support
**Method:** ${method}

## Key Ideas

1. A visible address-preview step that resolves ambiguity before submit.
2. A "request a human check" affordance when validation fails twice.
3. A pre-launch rule that every new postcode market ships with a fixture.

## Decisions

- Idea 3 shortlisted first; it removes the class, not the instance.

## Open Questions
${tensions === undefined ? `1. Does the admin trust the preview as much as their own eye? **Risk:** they will still export and reconcile by hand.
2. **Trade-off:** a preview step adds a screen to a flow we are trying to shorten.
3. **Unknown:** how often a rejected address blocks completion rather than delaying it.` : tensions}

**Suggested Next Step:** ${nextStep}
`;

test('a conformant exploration session passes without a Decision Gate card or SPC marker', () => {
  const r = check(SESSION());
  assert.strictEqual(r.code, 0, `expected PASS, got: ${JSON.stringify(r.json.failures, null, 2)}`);
  assert.strictEqual(r.json.kind, 'brainstorming-session');
});

test('a session missing Suggested Next Step fails', () => {
  const r = check(SESSION().replace(/^\*\*Suggested Next Step:\*\*.*\n?/m, ''));
  assert.strictEqual(r.code, 1);
  assert.ok(has(r, /Suggested Next Step/i), JSON.stringify(r.json.failures));
});

test('a session with no tension, risk, open question or objection fails', () => {
  const r = check(SESSION({
    tensions: '- Everything looks smooth and positive for the launch.'
  }));
  assert.strictEqual(r.code, 1);
  assert.ok(has(r, /no tension/i), JSON.stringify(r.json.failures));
});

test('a bare assertion of zero tension still fails (not an auditable basis)', () => {
  const r = check(SESSION({
    tensions: '- Zero tension. Zero risk. Zero objection. This is a great session.'
  }));
  assert.strictEqual(r.code, 1);
  assert.ok(has(r, /no tension/i), JSON.stringify(r.json.failures));
});

test('a session with no tension passes when it declares what it checked and did not find', () => {
  const r = check(SESSION({
    tensions: '- We ran the Eliminate pass across every checkout field and found nothing removable without losing invoice compliance.'
  }));
  assert.strictEqual(r.code, 0, JSON.stringify(r.json.failures));
  assert.ok(r.json.notes.some((n) => /No tension recorded/i.test(n)));
});

test('a heading named after tension vocabulary does not count as tension', () => {
  const r = check(`# Brainstorming Session — simple note

**Date:** 2026-10-11
**Sharpened topic:** Ideas to make the checkout address step faster and clearer
**Method:** Six Thinking Hats

## Key Ideas
1. Keep the form clean.

## Decisions
- Idea 1 shortlisted.

## Open Questions
### Tension and Risks
- All smooth.

**Suggested Next Step:** none needed
`);
  assert.strictEqual(r.code, 1);
  assert.ok(has(r, /no tension/i), JSON.stringify(r.json.failures));
});

test('the method must exist in the 60-method catalog, exactly', () => {
  const r = check(SESSION({ method: 'Six Thinking Hats Plus Deluxe' }));
  assert.strictEqual(r.code, 1);
  assert.ok(has(r, /60-method catalog/i), JSON.stringify(r.json.failures));
});

test('multiple real catalog methods separated by + pass', () => {
  const r = check(SESSION({ method: 'Six Thinking Hats + Reverse Brainstorming' }));
  assert.strictEqual(r.code, 0, JSON.stringify(r.json.failures));
});

test('a wholly invented co-dispatched method still fails', () => {
  const r = check(SESSION({ method: 'Six Thinking Hats + Magic Hat Method' }));
  assert.strictEqual(r.code, 1);
  assert.ok(has(r, /Magic Hat Method/), JSON.stringify(r.json.failures));
});

test('a missing topic, missing outputs, or missing Date fails', () => {
  const noDate = check(SESSION().replace(/^\*\*Date:\*\*.*\n/m, ''));
  assert.ok(has(noDate, /Date/));
  const noTopic = check(SESSION().replace(/^\*\*Sharpened topic:\*\*.*\n/m, ''));
  assert.ok(has(noTopic, /sharpened topic/i));
  const noDecisions = check(SESSION().replace(/## Decisions[\s\S]*?(?=## Open Questions)/, ''));
  assert.ok(has(noDecisions, /Decisions/));
});

test('the shipped template in brainstorming/SKILL.md is present and contains no unfilled placeholders when filled', () => {
  const skill = fs.readFileSync(path.join(REPO, '.agents/skills/brainstorming/SKILL.md'), 'utf8');
  assert.ok(skill.includes('brainstorming_session_check.js'));
  assert.ok(skill.includes('## Key Ideas'));
  assert.ok(skill.includes('## Decisions'));
  assert.ok(skill.includes('## Open Questions'));
  assert.ok(skill.includes('**Suggested Next Step:**'));
  assert.ok(!skill.includes('F-13'), 'internal dev-diary references must not ship in brainstorming/SKILL.md');
  assert.ok(!skill.includes('Worth building'), 'brainstorming must not tell users to build unvalidated ideas');
});

test('missing and empty files fail closed (exit 2)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brainstorm-io-'));
  const missing = spawnSync(process.execPath, [GATE, 'check', '--file', path.join(dir, 'nope.md'), '--json'], { encoding: 'utf8' });
  assert.strictEqual(missing.status, 2);
  const emptyPath = path.join(dir, 'empty.md');
  fs.writeFileSync(emptyPath, '   \n');
  const empty = spawnSync(process.execPath, [GATE, 'check', '--file', emptyPath, '--json'], { encoding: 'utf8' });
  assert.strictEqual(empty.status, 2);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('unreadable catalog fails closed rather than treating every method as valid', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brainstorm-cat-'));
  const f = path.join(dir, 'brainstorming-session.md');
  fs.writeFileSync(f, SESSION());
  const r = spawnSync(process.execPath, [GATE, 'check', '--file', f, '--methods', path.join(dir, 'missing.csv'), '--json'], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  assert.strictEqual(r.status, 1);
  const j = JSON.parse(r.stdout);
  assert.ok(j.failures.some((x) => /methods\.csv/i.test(x)));
});

test('a green result states it is not a judgement on the ideas', () => {
  const r = check(SESSION());
  assert.strictEqual(r.code, 0);
  assert.match(r.json.note, /does not judge whether the ideas are good/i);
});
