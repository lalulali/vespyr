'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const EXPECTED_CLAUSE = 'Writing DNA: no stock metaphors, short word over long word, cut every cuttable word, active voice over passive, everyday word over jargon. Break any of these sooner than write something ugly or unclear.';

test('S04: every persona file carries the identical Writing DNA clause', () => {
  const agentsDir = path.join(ROOT, '.agents/agents');
  const files = fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort();
  assert.strictEqual(files.length, 20, `expected 20 personas, found ${files.length}`);
  for (const f of files) {
    const content = fs.readFileSync(path.join(agentsDir, f), 'utf8');
    const occurrences = content.split(EXPECTED_CLAUSE).length - 1;
    assert.strictEqual(occurrences, 1, `${f}: expected exactly 1 identical Writing DNA clause, got ${occurrences}`);
  }
});

test('S04: humanize SKILL.md documents Orwell six rules mapped to 44-pattern catalog and Rule 6 escape', () => {
  const txt = fs.readFileSync(path.join(ROOT, '.agents/skills/humanize/SKILL.md'), 'utf8');
  assert.match(txt, /Orwell's six rules/);
  assert.match(txt, /44-pattern catalog/);
  assert.match(txt, /Rule 6 keep:/);
  assert.match(txt, /does not force a blind rewrite/i);
});

test('S04: deslop remains a pure alias pointing at humanize', () => {
  const deslopDir = path.join(ROOT, '.agents/skills/deslop');
  const txt = fs.readFileSync(path.join(deslopDir, 'SKILL.md'), 'utf8');
  assert.match(txt, /canonical:\s*"humanize"/);
  assert.match(txt, /alias for \/humanize/);
  assert.strictEqual(fs.existsSync(path.join(deslopDir, 'scripts')), false);
});
