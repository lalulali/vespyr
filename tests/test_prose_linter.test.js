/**
 * Prose linter regression tests (humanize/deslop skills, patterns 34-43 additions).
 * Locks in: new banned words fail, watch-list phrases only warn, new regexes fire,
 * and the three linter/lexicon copies stay identical.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { lintProse } = require(path.join(ROOT, '.agents/skills/humanize/scripts/prose_linter.js'));

test('banned vocabulary added in 2.8.0 is an error', () => {
  const r = lintProse('The meticulous team shipped a seamless release.');
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes('"meticulous"')));
  assert.ok(r.errors.some((e) => e.includes('"seamless"')));
});

test('watch-list phrases warn but do not fail', () => {
  const r = lintProse('The robust parser handles the edge case. Honestly, it works.');
  assert.equal(r.valid, true, r.errors.join('; '));
  assert.ok(r.warnings.some((w) => w.includes('Watch-list') && w.includes('"robust"')));
});

test('watch-list matches whole words only', () => {
  const r = lintProse('The criticality of the outage was low.');
  assert.ok(!r.warnings.some((w) => w.includes('"critical"')));
});

test('staged reveal, teaser, and validation-opener regexes fire', () => {
  assert.ok(lintProse('The result? Faster builds.').errors.some((e) => e.includes('staged_reveal')));
  assert.ok(lintProse("Here's the part nobody tells you.").errors.some((e) => e.includes('cataphoric_teaser')));
  assert.ok(lintProse("Great question! The cache is warm.").errors.some((e) => e.includes('validation_opener')));
});

test('plain prose passes with no errors', () => {
  const r = lintProse('The parser reads the file in 40 ms. It fails on empty input, so the caller checks first.');
  assert.equal(r.valid, true, r.errors.join('; '));
});

test('linter and lexicon copies are identical across skills and .agents/', () => {
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const copies = [
    '.agents/skills/humanize/scripts/prose_linter.js',
    '.agents/skills/deslop/scripts/prose_linter.js',
    '.agents/scripts/prose_linter.js',
  ].map(read);
  assert.ok(copies.every((c) => c === copies[0]), 'prose_linter.js copies differ');
  const lex = [
    '.agents/skills/humanize/references/anti-slop-lexicon.json',
    '.agents/skills/deslop/references/anti-slop-lexicon.json',
    '.agents/references/anti-slop-lexicon.json',
  ].map(read);
  assert.ok(lex.every((c) => c === lex[0]), 'anti-slop-lexicon.json copies differ');
  assert.equal(read('.agents/skills/humanize/references/patterns.md'), read('.agents/skills/deslop/references/patterns.md'));
});

test('phrase rules match whole phrases: "deserves to" and "preserves to" are not "serves to"', () => {
  const r = lintProse('The cache deserves to be flushed. The loader preserves to the last byte.');
  assert.equal(r.valid, true, r.errors.join('; '));
  assert.equal(lintProse('The step serves to validate input.').valid, false);
});

test('a plain question followed by a full answer is not a staged reveal', () => {
  assert.ok(!lintProse('What is the result? The job exits with code 0.').errors.some((e) => e.includes('staged_reveal')));
});

test('the CLI rejects bad numbers, unknown options and a directory instead of passing silently', () => {
  const { spawnSync } = require('child_process');
  const cli = path.join(ROOT, '.agents/scripts/prose_linter.js');
  const file = path.join(ROOT, 'README.md');
  for (const args of [['--min-clarity', 'abc'], ['--explainr'], ['--cold-reader']]) {
    assert.equal(spawnSync(process.execPath, [cli, '--file', file, ...args]).status, 2, args.join(' '));
  }
  assert.equal(spawnSync(process.execPath, [cli, '--file', ROOT]).status, 2);
});
