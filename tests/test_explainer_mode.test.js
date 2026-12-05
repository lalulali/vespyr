/**
 * Explainer Mode evals (DNA 10).
 *
 * Locks in the owner-accepted outcome: dense fragment rows must FAIL the
 * explainer checks, the connected-sentence version must PASS, and the brevity
 * rules for requirement statements must behave exactly as before.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { lintProse, analyzeExplainer } = require(path.join(ROOT, '.agents/scripts/prose_linter.js'));

const read = (name) => fs.readFileSync(path.join(ROOT, 'tests/fixtures/explainer', name), 'utf8');
const BAD = read('bad-rows.md');
const GOOD = read('good-prose.md');

test('the rejected fragment rows fail the explainer checks', () => {
  const r = lintProse(BAD, { explainer: true });
  assert.equal(r.valid, false, 'fragment rows must not pass');
  assert.ok(r.errors.some((e) => e.includes('Unexplained term(s)') && e.includes('"F1"')), 'F1 has no definition');
  assert.ok(r.errors.some((e) => e.includes('compressed into a table cell')), 'a whole explanation in a cell is an error');
  // The clarity floor reads prose only (tables are scored by the cell checks above), so this fixture is rejected by the term and cell checks.
});

test('the accepted connected-sentence version passes', () => {
  const r = lintProse(GOOD, { explainer: true });
  assert.equal(r.valid, true, r.errors.join('; '));
  assert.deepEqual(r.explainer.undefinedTerms, []);
  assert.equal(r.explainer.tableIssues.length, 0);
  assert.equal(r.explainer.labelStacks.length, 0);
});

test('the cold-reader report returns the three lists for the bad rows', () => {
  const report = analyzeExplainer(BAD);
  assert.deepEqual(report.undefinedTerms, ['F1']);
  assert.ok(report.compressedCells.length >= 2, 'both compressed cells are reported');
  assert.equal(report.labelStacks.length, 0);
});

test('non-explainer documents keep the old behavior (DNA 7 brevity is untouched)', () => {
  const prd = [
    '# Requirements',
    '',
    'Users must export the audit log as CSV. The export keeps the last ninety days.',
    '',
    '| Field | Type | Required |',
    '|---|---|---|',
    '| id | string | yes |',
    '| createdAt | timestamp | yes |',
  ].join('\n');
  const proseMode = lintProse(prd);
  assert.equal(proseMode.valid, true, proseMode.errors.join('; '));
  assert.equal(proseMode.explainer, null, 'explainer checks are opt-in');
  const explainerMode = lintProse(BAD, { explainer: false });
  assert.equal(explainerMode.valid, true, 'the bad rows pass when explainer mode is off');
});

test('bold-label stacks fail; the same content as sentences passes', () => {
  const stacked = [
    '**In short:** STL splits a series into three parts.',
    '',
    '**Why needed:** A normal busy Monday should not raise an alarm.',
    '',
    '**Example:** Monday busy, Sunday quiet.',
    '',
    '**So:** Only the leftover gets checked.',
  ].join('\n');
  const r = lintProse(stacked, { explainer: true, minClarityScore: 0 });
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes('Bold-label stack repeated 4x')));

  const written = 'STL (Seasonal-Trend decomposition using Loess) splits a series into three parts, because a normal busy Monday should not raise an alarm. Monday busy and Sunday quiet are the cycle, so only the leftover gets checked.';
  const ok = lintProse(written, { explainer: true, minClarityScore: 0 });
  assert.equal(ok.valid, true, ok.errors.join('; '));
});

test('a glossary entry satisfies the term check; without it the same text fails', () => {
  const body = 'The STL step splits a series into a cycle, a trend, and a leftover.';
  const bare = lintProse(body, { explainer: true, minClarityScore: 0 });
  assert.ok(bare.errors.some((e) => e.includes('"STL"')), 'undefined term must fail');
  const glossed = [body, '', '## Glossary', '', '- **STL** — Seasonal-Trend decomposition using Loess.'].join('\n');
  const r = lintProse(glossed, { explainer: true, minClarityScore: 0 });
  assert.equal(r.valid, true, r.errors.join('; '));
});

test('a term defined once stays defined in later paragraphs', () => {
  const doc = 'STL (Seasonal-Trend decomposition using Loess) splits a series into parts that are easy to read.\n\nLater we run STL again and compare the two results, because the second pass uses fewer points.';
  assert.deepStrictEqual(analyzeExplainer(doc).undefinedTerms, []);
});

test('code fences, URLs and requirement IDs are not jargon, and tables do not wreck the clarity score', () => {
  const rows = Array.from({ length: 60 }, (_, i) => `| item ${i} | value ${i} |`).join('\n');
  const doc = `A short plain intro tells you what the table lists and why it matters here.\n\n| a | b |\n|---|---|\n${rows}\n\n\`\`\`sql\nSELECT A FROM WHERE\n\`\`\`\n\nSee https://example.com/API/V1 for FR-1 and Q3 notes. The closing sentence is plain and short too.`;
  const r = analyzeExplainer(doc);
  assert.deepStrictEqual(r.undefinedTerms, []);
  assert.ok(r.clarityScore >= 50, `clarity ${r.clarityScore}`);
});

test('three bold requirement IDs in a row are content, not a label stack', () => {
  const doc = '- **FR-1** The system exports CSV files.\n- **FR-2** The system exports PDF files.\n- **FR-3** The system exports XML files.\n';
  assert.ok(!lintProse(doc, { explainer: true, minClarityScore: 0 }).errors.some((e) => /Bold-label/.test(e)));
});

test('a very long run of letters after an acronym does not hang the linter', () => {
  const t0 = Date.now();
  analyzeExplainer(`STL (${'a'.repeat(150000)})\n`);
  assert.ok(Date.now() - t0 < 2000, 'must be linear');
});

test('a number with no nearby reason is reported', () => {
  const report = analyzeExplainer('Adoption grew 40% last quarter.');
  assert.ok(report.unreasonedClaims.some((c) => c.includes('40%')));

  const explained = analyzeExplainer('Adoption grew 40% last quarter, because the free tier removed the seat cap.');
  assert.equal(explained.unreasonedClaims.length, 0);
});

test('an acronym defined as a comma appositive counts as defined', () => {
  const report = analyzeExplainer('Classical methods scored lower on F1, which counts missed problems and false alarms.');
  assert.deepEqual(report.undefinedTerms, []);
});
