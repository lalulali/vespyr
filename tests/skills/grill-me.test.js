const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { parseFrontmatter } = require('../../.agents/scripts/lib/frontmatter.js');

// Scope honesty: verifies the lean, Vespyr-improved structural contract of /grill-me on disk.
// Does NOT verify live LLM interrogation quality — that lives in
// evals/suites/invariants/grill-me-spcp.json.
describe('/grill-me lean frontier-rounds contract', () => {
  const skillPath = path.join(__dirname, '..', '..', '.agents', 'skills', 'grill-me', 'SKILL.md');
  const content = fs.readFileSync(skillPath, 'utf8').replace(/\r\n/g, '\n');

  it('has valid frontmatter with domain-general description and boundary clause', () => {
    const parsed = parseFrontmatter(content);
    assert.ok(parsed.hasFrontmatter, 'SKILL.md must carry frontmatter');
    assert.strictEqual(parsed.frontmatter.name, 'grill-me');
    assert.match(parsed.frontmatter.description, /any plan/i, 'description must claim domain-general scope');
    assert.match(parsed.frontmatter.description, /Do not use for/i, 'description must state its boundary');
  });

  it('stays lean (no bloated tables or essays)', () => {
    const lineCount = content.trim().split('\n').length;
    assert.ok(lineCount <= 60, `expected lean SKILL.md <= 60 lines, got ${lineCount}`);
  });

  it('uses design-tree frontier rounds improved with trade-offs, round cap, and failure check', () => {
    assert.match(content, /design tree/i);
    assert.match(content, /frontier/i);
    assert.match(content, /recommended answer/i);
    assert.match(content, /trade-off it pays/i);
    assert.match(content, /6–8 questions/);
    assert.match(content, /`?"yes"`? accepts it/i);
    assert.match(content, /Finding \*\*facts\*\* is your job/i);
    assert.match(content, /what breaks, what can't be undone, and what counts as done/i);
    assert.match(content, /Do not act on the result until the user confirms/i);
    assert.doesNotMatch(content, /Asking multiple questions at once/i, 'must not contradict frontier-round batching');
  });

  it('is stateless and portable', () => {
    assert.match(content, /It is stateless/i);
    assert.match(content, /writes no files/i);
    assert.match(content, /no repo/i);
    assert.match(content, /not assume the subject is software/i);
  });

  it('keeps Vespyr guardrails: anti-sycophancy, bare-yes pushback, contradiction check, ungrillable escape, indirect handoff', () => {
    assert.match(content, /Do not accept a weak first answer/i);
    assert.match(content, /bare "yes"/i);
    assert.match(content, /blast radius/i);
    assert.match(content, /cannot both be true/i);
    assert.match(content, /stop grilling/i);
    assert.match(content, /hand the caller your findings and stop/i);
    assert.match(content, /caller owns its own artifact/i);
  });

  it('keeps deleted audit machinery out', () => {
    for (const [label, re] of [
      ['the eight-move table', /\*\*Premise & Purpose\*\*/],
      ['the disposition ledger', /Disposition ledger/i],
      ['the decision-log schema', /\*\*Decision:\*\*/],
      ['a memory artifact target', /artifacts\/memory\//],
      ['a summary artifact', /grill-me-decisions\.md/],
      ['the point-coverage canon', /point-coverage\.md/],
      ['a gate reference', /critique_session_check/],
      ['a coverage-machinery reference', /coverage-machinery\.md/],
    ]) assert.ok(!re.test(content), `${label} must not be inlined`);
  });
});
