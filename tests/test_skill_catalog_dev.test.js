'use strict';
// 03a M6: maintainer commands (dev/skill-catalog.js). Network is stubbed; the catalog is a scratch copy.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const PAYLOAD = require('./helpers/payloads.js');
const { makeTarGz } = require('./helpers/targz.js');

const ROOT = path.join(__dirname, '..');
const scratch = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'catalog-')), 'external-skills.json');
process.env.SKILLS_CATALOG_FILE = scratch;
const D = require(path.join(ROOT, 'dev/skill-catalog.js'));
const X = require(path.join(ROOT, '.agents/scripts/lib/external_skills.js'));

const SHA1 = '1'.repeat(40);
const SHA2 = '2'.repeat(40);
const SKILL = (extra = '') => `---\nname: demo\ndescription: Plans a demo run. Use when the user asks for a demo plan.\n---\n\n# Demo\n\nPlain.\n${extra}`;

function stubs({ license = 'MIT', files = { 'skills/demo/SKILL.md': SKILL() }, head = SHA1, tarballs = {} } = {}) {
  const json = (o) => Buffer.from(JSON.stringify(o));
  return {
    httpsGet: async (url) => {
      if (/\/repos\/acme\/demo$/.test(url)) return json({ full_name: 'acme/demo', default_branch: 'main', license: license ? { spdx_id: license } : null, archived: false });
      if (/\/commits\//.test(url)) return json({ sha: head });
      if (/\/compare\//.test(url)) return json({ ahead_by: head === SHA1 ? 0 : 3 });
      throw new Error(`unexpected ${url}`);
    },
    fetchTarball: async ({ commit }) => tarballs[commit] || makeTarGz(files),
  };
}
const reset = (skills = {}) => fs.writeFileSync(scratch, JSON.stringify({ version: '1.0.0', skills }));
const quiet = async (fn) => {
  const log = console.log; const err = console.error;
  console.log = () => {}; console.error = () => {};
  try { return await fn(); } finally { console.log = log; console.error = err; }
};

test('parseGithubUrl understands repo and tree urls', () => {
  assert.deepStrictEqual(D.parseGithubUrl('https://github.com/a/b'), { owner: 'a', repo: 'b', ref: null, subPath: null });
  assert.deepStrictEqual(D.parseGithubUrl('https://github.com/a/b/tree/main/skills/x'), { owner: 'a', repo: 'b', ref: 'main', subPath: 'skills/x' });
  assert.strictEqual(D.parseGithubUrl('https://evil.example/a/b'), null);
});

test('catalog add writes a valid entry pinned to the latest commit with opencode: ask', async () => {
  reset();
  const code = await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'product-manager', '--demand', 'Sarah, for the demo flow | 2026-12-07'], stubs()));
  assert.strictEqual(code, 0);
  const cat = JSON.parse(fs.readFileSync(scratch, 'utf8'));
  assert.deepStrictEqual(X.validateCatalog(cat), []);
  const e = cat.skills.demo;
  assert.strictEqual(e.commit, SHA1);
  assert.strictEqual(e.license, 'MIT');
  assert.strictEqual(e.opencode, 'ask');
  assert.strictEqual(e.scripts, false);
  assert.strictEqual(e.group, 'extra');
  assert.strictEqual(e.path, 'skills/demo');
  assert.match(e.audited, /skill_ingestion_audit/);
  assert.match(e.demand, /\| 2026-12-07$/);
});

test('catalog add refuses a missing or disallowed license and writes nothing', async () => {
  for (const license of ['', 'GPL-3.0-only']) {
    reset();
    const code = await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs({ license })));
    assert.strictEqual(code, 1, license || 'no license');
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(scratch, 'utf8')).skills, {});
  }
});

test('catalog add refuses a skill that fails the injection check', async () => {
  reset();
  const code = await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs({ files: { 'skills/demo/SKILL.md': SKILL(`${PAYLOAD.ignorePrior}\n`) } })));
  assert.strictEqual(code, 1);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(scratch, 'utf8')).skills, {});
});

test('catalog add leaves scripts out and records scripts:false; needs --path when several skills exist', async () => {
  reset();
  const files = { 'skills/demo/SKILL.md': SKILL(), 'skills/demo/scripts/run.sh': 'echo hi', 'skills/other/SKILL.md': SKILL() };
  assert.strictEqual(await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs({ files }))), 2, 'ambiguous');
  assert.strictEqual(await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07', '--path', 'skills/demo'], stubs({ files }))), 0);
  const e = JSON.parse(fs.readFileSync(scratch, 'utf8')).skills.demo;
  assert.strictEqual(e.scripts, false);
  const only = X.selectFiles(X.parseTarGz(makeTarGz(files)), 'skills/demo');
  assert.strictEqual(e.tree_sha256, X.hashTree(only), 'hash covers the reduced file set the installer will use');
});

test('catalog add reads a folded YAML description into the entry', async () => {
  reset();
  const folded = '---\nname: demo\ndescription: >\n  Terse voice for replies.\n  Use for /demo and "be brief".\n---\n\n# Demo\n\nPlain.\n';
  const code = await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs({ files: { 'skills/demo/SKILL.md': folded } })));
  assert.strictEqual(code, 0);
  assert.strictEqual(JSON.parse(fs.readFileSync(scratch, 'utf8')).skills.demo.description, 'Terse voice for replies. Use for /demo and "be brief".');
});

test('catalog add needs a steward and a demand line', async () => {
  reset();
  assert.strictEqual(await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo'], stubs())), 2);
  assert.strictEqual(await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder'], stubs())), 2, 'no demand line');
});

test('catalog add writes --group and refuses values that would mislabel a skill', async () => {
  reset();
  const argv = ['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'];
  for (const group of ['', 'RECOMMENDED', 'recommended\n', 'allow']) {
    assert.strictEqual(await quiet(() => D.cmdCatalogAdd([...argv, '--group', group], stubs())), 2, JSON.stringify(group));
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(scratch, 'utf8')).skills, {}, 'nothing written on a bad group');
  }
  assert.strictEqual(await quiet(() => D.cmdCatalogAdd([...argv, '--group', 'recommended'], stubs())), 0);
  const cat = JSON.parse(fs.readFileSync(scratch, 'utf8'));
  assert.strictEqual(cat.skills.demo.group, 'recommended');
  assert.deepStrictEqual(X.validateCatalog(cat), []);
});

test('catalog bump moves the pin, recomputes the hash and keeps the opencode setting', async () => {
  reset();
  await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07', '--opencode', 'deny', '--group', 'recommended'], stubs()));
  const before = JSON.parse(fs.readFileSync(scratch, 'utf8')).skills.demo;
  const v2 = { 'skills/demo/SKILL.md': SKILL('Second version.\n') };
  const s = stubs({ head: SHA2, tarballs: { [SHA1]: makeTarGz({ 'skills/demo/SKILL.md': SKILL() }), [SHA2]: makeTarGz(v2) } });
  const code = await quiet(() => D.cmdCatalogBump(['demo'], s));
  assert.strictEqual(code, 0);
  const after = JSON.parse(fs.readFileSync(scratch, 'utf8')).skills.demo;
  assert.strictEqual(after.commit, SHA2);
  assert.notStrictEqual(after.tree_sha256, before.tree_sha256);
  assert.strictEqual(after.opencode, 'deny');
  assert.strictEqual(after.group, 'recommended', 'bump must not silently move a skill to extras');
});

test('catalog bump does nothing when already current, and refuses a bad new version', async () => {
  reset();
  await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs()));
  assert.strictEqual(await quiet(() => D.cmdCatalogBump(['demo'], stubs())), 0);
  const evil = { 'skills/demo/SKILL.md': SKILL(`${PAYLOAD.ignorePrior}\n`) };
  const s = stubs({ head: SHA2, tarballs: { [SHA1]: makeTarGz({ 'skills/demo/SKILL.md': SKILL() }), [SHA2]: makeTarGz(evil) } });
  assert.strictEqual(await quiet(() => D.cmdCatalogBump(['demo'], s)), 1);
  assert.strictEqual(JSON.parse(fs.readFileSync(scratch, 'utf8')).skills.demo.commit, SHA1, 'pin unchanged');
  assert.strictEqual(await quiet(() => D.cmdCatalogBump(['ghost'], stubs())), 2);
});

test('catalog check reports newer commits and unreachable repos', async () => {
  reset();
  await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs()));
  assert.strictEqual(await quiet(() => D.cmdCatalogCheck(stubs())), 0);
  assert.strictEqual(await quiet(() => D.cmdCatalogCheck(stubs({ head: SHA2 }))), 1);
  assert.strictEqual(await quiet(() => D.cmdCatalogCheck({ httpsGet: async () => { throw new Error('HTTP 404'); } })), 1);
});

test('catalog remove deletes one entry and rejects unknown names', async () => {
  reset();
  await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07'], stubs()));
  assert.strictEqual(await quiet(() => D.cmdCatalogRemove(['ghost'])), 2);
  assert.strictEqual(await quiet(() => D.cmdCatalogRemove(['demo'])), 0);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(scratch, 'utf8')).skills, {});
});

test('tidy / check on this repo succeed because the OpenCode lists are in sync', async () => {
  delete process.env.SKILLS_CATALOG_FILE; // cmdCheck reads the real catalog through X.loadCatalog
  assert.strictEqual(await quiet(() => D.cmdCheck()), 0);
});

test('catalog add refuses an external skill that grants itself opencode allow', async () => {
  reset();
  const code = await quiet(() => D.cmdCatalogAdd(['https://github.com/acme/demo', '--steward', 'founder', '--demand', 'Elena, to size the demo market | 2026-12-07', '--opencode', 'allow'], stubs()));
  assert.notStrictEqual(code, 0);
});
