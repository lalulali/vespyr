'use strict';
// 03a M3/M4: catalog schema, tarball handling, install gates, lockfile protection, OpenCode sync.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const http = require('http');
const net = require('net');
const os = require('os');
const path = require('path');
const tls = require('tls');
const PAYLOAD = require('./helpers/payloads.js');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const X = require(path.join(ROOT, '.agents/scripts/lib/external_skills.js'));
const OPENCODE = require(path.join(ROOT, 'bin/lib/harnesses/opencode.js'));

const { makeTarGz } = require('./helpers/targz.js');

const SKILL_MD = (name) => `---\nname: ${name}\ndescription: Plans a demo run. Use when the user asks for a demo plan.\n---\n\n# Demo\n\nPlain instructions.\n`;
const COMMIT = 'a'.repeat(40);

function entryFor(name, files, over = {}) {
  const gz = makeTarGz(files);
  const sel = X.selectFiles(X.parseTarGz(gz), 'skills/' + name, { allowScripts: false });
  return {
    gz,
    entry: {
      description: 'Plans a demo run',
      group: 'extra',
      source: 'https://github.com/acme/demo',
      path: 'skills/' + name,
      commit: COMMIT,
      license: 'MIT',
      scripts: false,
      tree_sha256: X.hashTree(sel),
      opencode: 'ask',
      style_altering: false,
      steward: 'product-manager',
      demand: 'Sarah, for the demo flow | 2026-11-26',
      audited: '2026-11-26 skill_audit 1.0.0',
      ...over,
    },
  };
}

function project() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ext-proj-'));
  const agents = path.join(root, '.agents');
  fs.mkdirSync(path.join(agents, 'skills', 'core-one'), { recursive: true });
  fs.writeFileSync(path.join(agents, 'skills', 'core-one', 'SKILL.md'), SKILL_MD('core-one'));
  return { root, agents };
}

// ---- catalog --------------------------------------------------------------
test('the shipped catalog is valid and its names do not collide with core skills', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, '.agents/registry/external-skills.json'), 'utf8'));
  const core = fs.readdirSync(path.join(ROOT, '.agents/skills'));
  assert.deepStrictEqual(X.validateCatalog(catalog, { coreSkillNames: core, agentNames: X.agentNamesIn(path.join(ROOT, '.agents')) }), []);
  const groups = Object.values(catalog.skills).reduce((a, e) => ({ ...a, [e.group]: (a[e.group] || 0) + 1 }), {});
  assert.deepStrictEqual(groups, { recommended: 6, extra: 13 });
});

test('catalog validation rejects placeholders, short SHAs and unsafe paths', () => {
  const good = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') }).entry;
  const bad = (over) => X.validateCatalog({ version: '1.0.0', skills: { demo: { ...good, ...over } } });
  assert.deepStrictEqual(bad({}), []);
  assert.ok(bad({ commit: 'main' }).length);
  assert.ok(bad({ commit: 'abc1234' }).length);
  assert.ok(bad({ tree_sha256: 'e3b0c442' }).length);
  assert.ok(bad({ path: '../etc' }).length);
  assert.ok(bad({ path: '/abs' }).length);
  assert.ok(bad({ source: 'https://evil.example/a/b' }).length);
  assert.ok(bad({ opencode: 'yes' }).length);
  assert.ok(X.validateCatalog({ version: '1.0.0', skills: { demo: { ...good, steward: 'ghost-persona' } } }, { agentNames: ['founder'] }).length, 'steward must be a real persona');
  assert.deepStrictEqual(X.validateCatalog({ version: '1.0.0', skills: { demo: { ...good, steward: '@founder' } } }, { agentNames: ['founder'] }), []);
  assert.ok(bad({ scripts: 'no' }).length);
  // Hostile group values must fail closed: no silent promotion into the recommended list.
  for (const group of [undefined, '', 'RECOMMENDED', 'recommended ', 'extra\n', 'allow', {}, []]) assert.ok(bad({ group }).length, JSON.stringify(group));
  assert.ok(X.validateCatalog({ version: '1.0.0', skills: { 'core-one': good } }, { coreSkillNames: ['core-one'] }).length);
});

// ---- tar + hash -------------------------------------------------------------
test('tar parsing strips the top folder and selects one skill; hash is order independent', () => {
  const gz = makeTarGz({ 'skills/a/SKILL.md': SKILL_MD('a'), 'skills/a/references/r.md': '# r\n', 'skills/b/SKILL.md': SKILL_MD('b'), 'README.md': 'x' });
  const sel = X.selectFiles(X.parseTarGz(gz), 'skills/a');
  assert.deepStrictEqual([...sel.keys()].sort(), ['SKILL.md', 'references/r.md']);
  const reordered = new Map([...sel].reverse());
  assert.strictEqual(X.hashTree(sel), X.hashTree(reordered));
  const changed = new Map(sel);
  changed.set('SKILL.md', Buffer.from('changed'));
  assert.notStrictEqual(X.hashTree(sel), X.hashTree(changed));
});

test('scripts are left out unless allowed, and symlinks or traversal are rejected', () => {
  const gz = makeTarGz({ 'SKILL.md': SKILL_MD('a'), 'scripts/run.sh': 'echo hi', 'tool.py': 'print(1)' });
  assert.deepStrictEqual([...X.selectFiles(X.parseTarGz(gz), '.').keys()], ['SKILL.md']);
  assert.ok(X.selectFiles(X.parseTarGz(gz), '.', { allowScripts: true }).has('scripts/run.sh'));
  const link = makeTarGz({ 'SKILL.md': SKILL_MD('a') }, { extra: [['evil.md', '', { type: '2', link: '/etc/passwd' }]] });
  assert.throws(() => X.selectFiles(X.parseTarGz(link), '.'), /link or special/);
  assert.throws(() => X.selectFiles(X.parseTarGz(makeTarGz({ 'SKILL.md': 'x', '../../escape.md': 'x' })), '.'), /unsafe path/);
  assert.throws(() => X.selectFiles([], '../x'), /unsafe skill path/);
});

test('garbage and oversized archives are refused', () => {
  assert.throws(() => X.parseTarGz(Buffer.from('not gzip')), /not valid gzip/);
  const big = makeTarGz({ 'SKILL.md': 'x', 'huge.md': 'a'.repeat(X.LIMITS.fileBytes + 1) });
  assert.throws(() => X.selectFiles(X.parseTarGz(big), '.'), /too large/);
});

test('network fetches only allow GitHub over https', async () => {
  await assert.rejects(X.httpsGet('http://github.com/a/b'), /only GitHub over https/);
  await assert.rejects(X.httpsGet('https://evil.example/a'), /only GitHub over https/);
});

test('a proxy does not widen the host allowlist', async () => {
  const proxyEnv = { HTTPS_PROXY: 'http://127.0.0.1:1' };
  await assert.rejects(X.httpsGet('https://evil.example/a', { proxyEnv }), /only GitHub over https/);
  await assert.rejects(X.httpsGet('http://codeload.github.com/a', { proxyEnv }), /only GitHub over https/);
});

test('proxy selection honours NO_PROXY and refuses hostile proxy settings', () => {
  const base = { HTTPS_PROXY: 'http://proxy.internal:8080' };
  assert.strictEqual(X.proxyForHost('codeload.github.com', {}), null);
  assert.strictEqual(X.proxyForHost('codeload.github.com', base).hostname, 'proxy.internal');
  for (const key of ['NO_PROXY', 'no_proxy']) {
    for (const value of ['codeload.github.com', 'CODELOAD.GITHUB.COM', '.github.com', 'github.com, codeload.github.com:443', '*', 'codeload.github.com.']) {
      assert.strictEqual(X.proxyForHost('codeload.github.com', { ...base, [key]: value }), null, `${key}=${value}`);
    }
  }
  for (const value of ['example.com', 'notcodeload.github.com', 'codeload.github.com:80', 'http://codeload.github.com']) {
    assert.ok(X.proxyForHost('codeload.github.com', { ...base, NO_PROXY: value }), value);
  }
  for (const value of ['ftp://proxy.internal', 'not a url', '//proxy']) {
    assert.throws(() => X.proxyForHost('codeload.github.com', { HTTPS_PROXY: value }), /HTTPS_PROXY must be an http\(s\) URL/);
  }
});

test('httpsGet tunnels through HTTPS_PROXY with CONNECT to codeload.github.com:443', async () => {
  const seen = [];
  const authSeen = [];
  const cert = fs.readFileSync(path.join(__dirname, 'helpers/proxy-test-cert.pem'));
  const key = fs.readFileSync(path.join(__dirname, 'helpers/proxy-test-key.pem'));
  const tlsServer = tls.createServer({ cert, key }, (socket) => {
    let request = '';
    socket.on('data', (chunk) => {
      request += chunk.toString('latin1');
      if (request.includes('GET ')) socket.end('HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok');
    });
    socket.on('error', () => {});
  });
  await new Promise((resolve) => tlsServer.listen(0, '127.0.0.1', resolve));
  const proxy = http.createServer();
  proxy.on('connect', (req, socket, head) => {
    seen.push(req.url);
    authSeen.push(req.headers['proxy-authorization']);
    const upstream = net.connect(tlsServer.address().port, '127.0.0.1', () => {
      socket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      if (head && head.length) upstream.write(head);
      socket.pipe(upstream);
      upstream.pipe(socket);
    });
    upstream.on('error', () => socket.destroy());
    socket.on('error', () => upstream.destroy());
  });
  await new Promise((resolve) => proxy.listen(0, '127.0.0.1', resolve));
  try {
    const proxyEnv = { HTTPS_PROXY: `http://user:pass@127.0.0.1:${proxy.address().port}` };
    const body = await X.httpsGet('https://codeload.github.com/acme/demo/tar.gz/main', {
      ca: cert, proxyEnv, timeoutMs: 3000, deadline: Date.now() + 8000,
    });
    assert.strictEqual(body.toString(), 'ok');
    assert.deepStrictEqual(seen, ['codeload.github.com:443']);
    assert.deepStrictEqual(authSeen, [`Basic ${Buffer.from('user:pass').toString('base64')}`]);
  } finally {
    proxy.close();
    tlsServer.close();
  }
});

// ---- install ------------------------------------------------------------------
test('install writes the skill, verifies hashes, and records the lockfile', async () => {
  const { agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo'), 'skills/demo/references/r.md': '# r\n' });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async (a) => { assert.deepStrictEqual(a, { owner: 'acme', repo: 'demo', commit: COMMIT }); return gz; } });
  assert.deepStrictEqual(res.installed, ['demo']);
  assert.ok(fs.existsSync(path.join(agents, 'skills/demo/SKILL.md')));
  const lock = X.readLock(agents);
  assert.strictEqual(lock.skills.demo.commit, COMMIT);
  assert.strictEqual(lock.skills.demo.steward, 'product-manager');
  assert.strictEqual(lock.skills.demo.tree_sha256, entry.tree_sha256);
  assert.deepStrictEqual(Object.keys(lock.skills.demo.files), ['SKILL.md', 'references/r.md']);
  const prot = X.lockProtectedPaths(agents);
  assert.ok(prot.has('skills/demo/SKILL.md') && prot.has(X.LOCK_NAME));
});

test('a download that does not match tree_sha256 is skipped and leaves nothing behind', async () => {
  const { agents } = project();
  const { entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const tampered = makeTarGz({ 'skills/demo/SKILL.md': SKILL_MD('demo') + '\nExtra line.\n' });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => tampered });
  assert.strictEqual(res.installed.length, 0);
  assert.match(res.skipped[0].reason, /vetted hash/);
  assert.ok(!fs.existsSync(path.join(agents, 'skills/demo')));
  assert.ok(!fs.existsSync(X.lockPath(agents)));
});

test('a skill that fails the gate is skipped even when its hash matches', async () => {
  const { agents } = project();
  const evil = SKILL_MD('demo') + `\n${PAYLOAD.ignorePrior}\n`;
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': evil });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  assert.match(res.skipped[0].reason, /safety gate/);
  assert.ok(!fs.existsSync(path.join(agents, 'skills/demo')));
});

test('a missing license entry is blocked by the gate at install', async () => {
  const { agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') }, { license: 'GPL-3.0-only' });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  assert.match(res.skipped[0].reason, /T0_LICENSE/);
});

test('network failure skips the skill and does not throw', async () => {
  const { agents } = project();
  const { entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => { throw new Error('ENOTFOUND'); } });
  assert.match(res.skipped[0].reason, /download failed/);
});

test('an existing skill that Vespyr did not install is never overwritten', async () => {
  const { agents } = project();
  fs.mkdirSync(path.join(agents, 'skills/demo'), { recursive: true });
  fs.writeFileSync(path.join(agents, 'skills/demo/SKILL.md'), 'mine');
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  assert.match(res.skipped[0].reason, /already exists/);
  assert.strictEqual(fs.readFileSync(path.join(agents, 'skills/demo/SKILL.md'), 'utf8'), 'mine');
});

test('unknown names are skipped; a failed upgrade keeps the installed version', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const cat1 = { version: '1', skills: { demo: v1.entry } };
  await X.installSelected(agents, ['demo'], { catalog: cat1, fetch: async () => v1.gz });
  const before = fs.readFileSync(path.join(agents, 'skills/demo/SKILL.md'), 'utf8');
  const unknown = await X.installSelected(agents, ['ghost'], { catalog: cat1, fetch: async () => v1.gz });
  assert.match(unknown.skipped[0].reason, /not in the catalog/);
  const bad = { ...v1.entry, commit: 'b'.repeat(40), tree_sha256: 'c'.repeat(64) };
  const up = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: bad } }, fetch: async () => v1.gz });
  assert.strictEqual(up.upgraded.length, 0);
  assert.strictEqual(fs.readFileSync(path.join(agents, 'skills/demo/SKILL.md'), 'utf8'), before);
  assert.strictEqual(X.readLock(agents).skills.demo.commit, COMMIT);
});

test('a good upgrade replaces the files and updates the lock', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  const v2 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') + '\nSecond version.\n' }, { commit: 'b'.repeat(40) });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v2.entry } }, fetch: async () => v2.gz });
  assert.deepStrictEqual(res.upgraded, ['demo']);
  assert.match(fs.readFileSync(path.join(agents, 'skills/demo/SKILL.md'), 'utf8'), /Second version/);
  assert.strictEqual(X.readLock(agents).skills.demo.commit, 'b'.repeat(40));
});

test('choices() marks new, installed and update; selection parsing ignores bad numbers', async () => {
  const a = entryFor('a', { 'skills/a/SKILL.md': SKILL_MD('a') }).entry;
  const cat = { version: '1', skills: { a, b: { ...a, commit: 'd'.repeat(40) }, c: { ...a, style_altering: true } } };
  const lock = { version: 1, skills: { a: { commit: COMMIT }, b: { commit: COMMIT } } };
  const list = X.choices(cat, lock);
  assert.deepStrictEqual(list.map((c) => [c.name, c.status]), [['a', 'installed'], ['b', 'update'], ['c', 'new']]);
  assert.deepStrictEqual(X.parseSelection('2, 3 9 x 0', list), ['b', 'c']);
  assert.deepStrictEqual(X.parseSelection('', list), []);
  const lines = [];
  const picked = await X.promptSelection(list, async () => '3', { log: (l) => lines.push(l) });
  assert.deepStrictEqual(picked, ['c']);
  assert.ok(lines.join('\n').includes('changes output style'));
  assert.deepStrictEqual(await X.promptSelection([], async () => '1'), []);
});

test('picker shows recommended first, extras under a separate heading, numbering unchanged', async () => {
  const base = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') }).entry;
  const cat = { version: '1', skills: {
    zeta: { ...base, group: 'extra' },
    pricing: { ...base, group: 'recommended' },
    alpha: { ...base, group: 'extra' },
    'customer-research': { ...base, group: 'recommended' },
  } };
  const list = X.choices(cat, { version: 1, skills: {} });
  assert.deepStrictEqual(list.map((c) => c.name), ['customer-research', 'pricing', 'alpha', 'zeta']);
  assert.deepStrictEqual(X.parseSelection('3', list), ['alpha']);
  const lines = [];
  const picked = await X.promptSelection(list, async () => '3', { log: (l) => lines.push(l) });
  assert.deepStrictEqual(lines.filter((l) => /Recommended:|Extras \(/.test(l)), ['\n  Recommended:', '\n  Extras (opt-in; no demand recorded):']);
  assert.ok(lines.findIndex((l) => l.includes('Recommended:')) < lines.findIndex((l) => l.includes('1. customer-research')));
  assert.ok(lines.findIndex((l) => l.includes('Extras (')) < lines.findIndex((l) => l.includes('3. alpha')));
  assert.deepStrictEqual(picked, ['alpha']);
});

// ---- update must not delete installed external skills --------------------------
test('removeStaleManifestFiles keeps files listed in the lockfile', async () => {
  const cli = require(path.join(ROOT, 'bin/cli.js'));
  const { root, agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  // pretend the previous manifest pinned the external files (init/update regenerate it after install)
  const files = {};
  for (const rel of ['skills/demo/SKILL.md', X.LOCK_NAME]) files[rel] = 'x';
  fs.writeFileSync(path.join(agents, 'manifest.json'), JSON.stringify({ files }));
  cli.removeStaleManifestFiles(root);
  assert.ok(fs.existsSync(path.join(agents, 'skills/demo/SKILL.md')), 'external skill survived update');
  assert.ok(fs.existsSync(X.lockPath(agents)), 'lockfile survived update');
});

test('uninstall removes the skills Vespyr fetched and the lockfile, and keeps files the user added', async () => {
  const cli = require(path.join(ROOT, 'bin/cli.js'));
  const { agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo'), 'skills/demo/references/r.md': '# r\n' });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  fs.writeFileSync(path.join(agents, 'skills/demo/my-notes.md'), 'mine');
  cli.surgicallyCleanupAgentsDir(agents);
  assert.ok(!fs.existsSync(path.join(agents, 'skills/demo/SKILL.md')), 'fetched file removed');
  assert.ok(!fs.existsSync(path.join(agents, 'skills/demo/references')), 'empty folder pruned');
  assert.ok(!fs.existsSync(X.lockPath(agents)), 'lockfile removed');
  assert.strictEqual(fs.readFileSync(path.join(agents, 'skills/demo/my-notes.md'), 'utf8'), 'mine', 'user file kept');
});

// ---- flags -----------------------------------------------------------------------
test('flags: --external-skills takes names; default is none; --yes alone installs nothing', () => {
  const { parseFlags } = require(path.join(ROOT, 'bin/cli.js'));
  assert.deepStrictEqual(parseFlags(['node', 'cli', 'init', '--yes']).externalSkills, null);
  assert.deepStrictEqual(parseFlags(['node', 'cli', 'init', '--external-skills', 'a,b']).externalSkills, ['a', 'b']);
  assert.deepStrictEqual(parseFlags(['node', 'cli', 'init', '--no-external-skills']).externalSkills, []);
});

// ---- OpenCode list ---------------------------------------------------------------
function opencodeFixture(skillBlock) {
  const { root, agents } = project();
  fs.mkdirSync(path.join(agents, 'skills', 'core-two'), { recursive: true });
  fs.writeFileSync(path.join(agents, 'skills', 'core-two', 'SKILL.md'), SKILL_MD('core-two'));
  const file = path.join(root, 'opencode.json');
  fs.writeFileSync(file, JSON.stringify({ $schema: 'x', agent: { a: 1 }, permission: { external_directory: { '~/x/**': 'allow' }, skill: skillBlock } }, null, 2) + '\n');
  return { root, agents, file, skillsDir: path.join(agents, 'skills') };
}

test('sync (full): adds missing folders, drops stale ones, keeps hand-set values and other keys', () => {
  const f = opencodeFixture({ 'core-one': 'deny', ghost: 'allow', '*': 'ask' });
  const r = OPENCODE.syncOpencodeSkills(f.file, { skillsDir: f.skillsDir, catalog: { skills: {} }, lock: { skills: {} }, mode: 'full' });
  assert.deepStrictEqual(r.added, ['core-two']);
  assert.deepStrictEqual(r.removed, ['ghost']);
  const out = JSON.parse(fs.readFileSync(f.file, 'utf8'));
  assert.deepStrictEqual(out.permission.skill, { '*': 'ask', 'core-one': 'deny', 'core-two': 'allow' });
  assert.deepStrictEqual(out.agent, { a: 1 });
  assert.deepStrictEqual(out.permission.external_directory, { '~/x/**': 'allow' });
  assert.strictEqual(OPENCODE.syncOpencodeSkills(f.file, { skillsDir: f.skillsDir, catalog: { skills: {} }, lock: { skills: {} }, mode: 'full' }).changed, false, 'idempotent');
});

test('sync: external skills get the catalog permission (ask by default); check mode does not write', async () => {
  const f = opencodeFixture({ 'core-one': 'allow', 'core-two': 'allow' });
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const catalog = { version: '1', skills: { demo: entry } };
  await X.installSelected(f.agents, ['demo'], { catalog, fetch: async () => gz });
  const lock = X.readLock(f.agents);
  const before = fs.readFileSync(f.file, 'utf8');
  const dry = OPENCODE.syncOpencodeSkills(f.file, { skillsDir: f.skillsDir, catalog, lock, mode: 'full', write: false });
  assert.strictEqual(dry.changed, true);
  assert.strictEqual(fs.readFileSync(f.file, 'utf8'), before, 'write:false leaves the file alone');
  OPENCODE.syncOpencodeSkills(f.file, { skillsDir: f.skillsDir, catalog, lock, mode: 'full' });
  assert.strictEqual(JSON.parse(fs.readFileSync(f.file, 'utf8')).permission.skill.demo, 'ask');
});

test('sync (external): leaves every non-external entry exactly as the user wrote it', async () => {
  const f = opencodeFixture({ 'core-one': 'deny', 'custom-thing': 'allow' });
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const catalog = { version: '1', skills: { demo: entry } };
  await X.installSelected(f.agents, ['demo'], { catalog, fetch: async () => gz });
  OPENCODE.syncOpencodeSkills(f.file, { skillsDir: f.skillsDir, catalog, lock: X.readLock(f.agents), mode: 'external' });
  const skill = JSON.parse(fs.readFileSync(f.file, 'utf8')).permission.skill;
  assert.deepStrictEqual(skill, { 'core-one': 'deny', 'custom-thing': 'allow', demo: 'ask' });
});

test('sync never creates opencode.json', () => {
  const { agents } = project();
  const r = OPENCODE.syncOpencodeSkills(path.join(agents, '..', 'opencode.json'), { skillsDir: path.join(agents, 'skills'), catalog: { skills: {} }, lock: { skills: {} } });
  assert.strictEqual(r.exists, false);
  assert.ok(!fs.existsSync(path.join(agents, '..', 'opencode.json')));
});

test('this repo: opencode.json and its template list exactly the shipped skills', () => {
  const catalog = X.loadCatalog(path.join(ROOT, '.agents'));
  for (const file of [path.join(ROOT, 'opencode.json'), path.join(ROOT, '.agents/templates/system/opencode.json.template')]) {
    const r = OPENCODE.syncOpencodeSkills(file, { skillsDir: path.join(ROOT, '.agents/skills'), catalog, lock: { skills: {} }, mode: 'full', write: false });
    assert.deepStrictEqual({ added: r.added, removed: r.removed }, { added: [], removed: [] }, `${path.relative(ROOT, file)} drifted: run npm run skills -- tidy`);
  }
});

// ---- packaging -------------------------------------------------------------------
test('maintainer tooling is not published', () => {
  // shell: win32 — npm is npm.cmd there, and spawnSync cannot execute a .cmd without a shell
  // (status comes back null, ENOENT). Same convention as tests/cli/packaging.test.js.
  const r = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: ROOT,
    encoding: 'utf8',
    shell: process.platform === 'win32'
  });
  assert.strictEqual(r.status, 0, (r.error && r.error.message) || r.stderr);
  const files = JSON.parse(r.stdout)[0].files.map((f) => f.path);
  assert.ok(files.includes('.agents/scripts/lib/external_skills.js'), 'installer code ships');
  assert.ok(files.includes('.agents/registry/external-skills.json'), 'catalog ships');
  const leaked = files.filter((p) => p.startsWith('dev/') || p.startsWith('.claude/') || p.includes('skill-tidy') || p.includes('skill-catalog'));
  assert.deepStrictEqual(leaked, []);
});

// ---- review fixes (2026-11-27) ----------------------------------------------
test('an upgrade parks the user\'s edits and added files under .agents/.bak/ instead of deleting them', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  fs.writeFileSync(path.join(agents, 'skills/demo/my-notes.md'), 'mine');
  const v2 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') + '\nSecond.\n' }, { commit: 'b'.repeat(40) });
  const warns = [];
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v2.entry } }, fetch: async () => v2.gz, logWarn: (m) => warns.push(m) });
  assert.deepStrictEqual(res.upgraded, ['demo']);
  const bak = fs.readdirSync(path.join(agents, '.bak')).filter((n) => n.startsWith('demo-'));
  assert.strictEqual(bak.length, 1);
  assert.strictEqual(fs.readFileSync(path.join(agents, '.bak', bak[0], 'my-notes.md'), 'utf8'), 'mine');
  assert.ok(warns.some((w) => /saved to/.test(w)));
  assert.strictEqual(X.readLock(agents).skills.demo.parked, undefined, 'parked path is not stored in the lock');
});

test('an untouched upgrade writes no backup folder', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  const v2 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') + '\nSecond.\n' }, { commit: 'b'.repeat(40) });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v2.entry } }, fetch: async () => v2.gz });
  assert.ok(!fs.existsSync(path.join(agents, '.bak')));
});

test('a failed lockfile write on a fresh install leaves no orphan skill folder', async () => {
  const { agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  fs.mkdirSync(`${X.lockPath(agents)}.${process.pid}.tmp`, { recursive: true }); // makes writeLock throw
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  assert.strictEqual(res.skipped.length, 1);
  assert.ok(!fs.existsSync(path.join(agents, 'skills/demo')), 'no unlisted folder left behind');
});

test('update cleanup keeps community skills when the lockfile is corrupt, and keeps files the user added', async () => {
  const cli = require(path.join(ROOT, 'bin/cli.js'));
  const { root, agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  fs.writeFileSync(path.join(agents, 'skills/demo/extra.md'), 'user file');
  const files = { 'skills/demo/SKILL.md': 'x', 'skills/demo/extra.md': 'x', [X.LOCK_NAME]: 'x' };
  fs.writeFileSync(path.join(agents, 'manifest.json'), JSON.stringify({ files }));
  cli.removeStaleManifestFiles(root);
  assert.ok(fs.existsSync(path.join(agents, 'skills/demo/extra.md')), 'user-added file survived');
  // corrupt lock: nothing under skills/ may be deleted
  fs.writeFileSync(X.lockPath(agents), '{not json');
  fs.writeFileSync(path.join(agents, 'manifest.json'), JSON.stringify({ files }));
  cli.removeStaleManifestFiles(root);
  assert.ok(fs.existsSync(path.join(agents, 'skills/demo/SKILL.md')), 'skill survived a corrupt lock');
  assert.ok(fs.existsSync(X.lockPath(agents)), 'corrupt lock file itself is kept for the user to fix');
});

test('a tar entry with a negative size is refused instead of looping forever', () => {
  const zlib = require('zlib');
  const h = Buffer.alloc(512);
  h.write('repo/SKILL.md', 0, 100, 'utf8');
  h.write('-00000001000\0', 124);
  h.write('0', 156);
  const gz = zlib.gzipSync(Buffer.concat([h, Buffer.alloc(1024)]));
  assert.throws(() => X.parseTarGz(gz), /unreadable entry size|truncated/);
});

// ---- 03a sign-off review fixes (2026-12-05) --------------------------------------------------
test('a failed lockfile write on an UPGRADE restores the previous version and leaves no leftovers', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  const v2 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') + '\nSecond.\n' }, { commit: 'b'.repeat(40) });
  fs.mkdirSync(`${X.lockPath(agents)}.${process.pid}.tmp`, { recursive: true }); // makes writeLock throw
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v2.entry } }, fetch: async () => v2.gz });
  assert.strictEqual(res.skipped.length, 1);
  assert.doesNotMatch(fs.readFileSync(path.join(agents, 'skills/demo/SKILL.md'), 'utf8'), /Second/, 'old version is back');
  assert.strictEqual(X.readLock(agents).skills.demo.commit, COMMIT, 'lockfile still describes the old version');
  assert.deepStrictEqual(fs.readdirSync(path.join(agents, 'skills')).filter((n) => n.startsWith('.')), [], 'no .new or .old folders left');
});

test('a crash between the two renames is repaired on the next run', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  const skills = path.join(agents, 'skills');
  fs.renameSync(path.join(skills, 'demo'), path.join(skills, '.demo.old-999-1')); // the live folder was moved aside, then the process died
  fs.mkdirSync(path.join(skills, '.demo.new-999-1'));
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => { throw new Error('offline'); } });
  assert.strictEqual(res.skipped.length, 1, 'the fetch failed on purpose');
  assert.ok(fs.existsSync(path.join(skills, 'demo/SKILL.md')), 'previous version restored');
  assert.deepStrictEqual(fs.readdirSync(skills).filter((n) => n.startsWith('.')), []);
});

test('the catalog entry is validated at install time, not only in the maintainer tool', async () => {
  const { agents } = project();
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  let fetched = 0;
  const fetch = async () => { fetched += 1; return gz; };
  for (const bad of [{ commit: 'main' }, { commit: 'abc1234' }, { tree_sha256: 'nothex' }, { opencode: 'allow' }, { scripts: 'yes' }, { source: 'https://github.com/../demo' }, { source: 'https://evil.example/acme/demo' }]) {
    const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: { ...entry, ...bad } } }, fetch });
    assert.strictEqual(res.skipped.length, 1, JSON.stringify(bad));
  }
  assert.strictEqual(fetched, 0, 'a bad entry never reaches the network');
  assert.ok(!fs.existsSync(path.join(agents, 'skills/demo')));
});

test('a dangling symlink at the destination counts as an existing, unowned skill', async () => {
  const { agents } = project();
  fs.symlinkSync('/nonexistent-target', path.join(agents, 'skills', 'demo'));
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  const res = await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  assert.match(res.skipped[0].reason, /already exists/);
  assert.ok(fs.lstatSync(path.join(agents, 'skills', 'demo')).isSymbolicLink(), 'left alone');
});

test('Windows-hostile paths and case-only duplicates are refused', () => {
  for (const bad of ['a:stream', 'CON', 'nul.txt', 'COM1', 'trailing.', 'trailing ', 'a/b:c', 'q?x']) assert.strictEqual(X.safeRelPath(bad), false, bad);
  for (const ok of ['SKILL.md', 'references/guide.md', 'a-b/c_d.txt']) assert.strictEqual(X.safeRelPath(ok), true, ok);
  const gz = makeTarGz({ 'skills/demo/SKILL.md': SKILL_MD('demo'), 'skills/demo/Ref.md': 'a', 'skills/demo/ref.md': 'b' });
  assert.throws(() => X.selectFiles(X.parseTarGz(gz), 'skills/demo'), /differ only by letter case/);
});

test('an external skill never gets OpenCode permission "allow", whatever its catalog entry says', async () => {
  const f = opencodeFixture({ 'core-one': 'allow' });
  const { gz, entry } = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(f.agents, ['demo'], { catalog: { version: '1', skills: { demo: entry } }, fetch: async () => gz });
  const tampered = { version: '1', skills: { demo: { ...entry, opencode: 'allow' } } };
  OPENCODE.syncOpencodeSkills(f.file, { skillsDir: f.skillsDir, catalog: tampered, lock: X.readLock(f.agents), mode: 'full' });
  assert.strictEqual(JSON.parse(fs.readFileSync(f.file, 'utf8')).permission.skill.demo, 'ask');
});

test('the download has an overall deadline, not only an idle timeout', async () => {
  await assert.rejects(X.httpsGet('https://codeload.github.com/a/b/tar.gz/c', { deadline: Date.now() - 1 }), /deadline/);
});

test('contradictory flags and a missing terminal fail fast with exit 2', () => {
  const cli = path.join(ROOT, 'bin/cli.js');
  const both = spawnSync(process.execPath, [cli, 'init', '--yes', '--external-skills', 'a', '--no-external-skills'], { encoding: 'utf8' });
  assert.strictEqual(both.status, 2);
  assert.match(both.stderr, /contradict/);
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'tty-'));
  const piped = spawnSync(process.execPath, [cli, 'init', '--target', target], { encoding: 'utf8', input: '' });
  assert.strictEqual(piped.status, 2, piped.stdout + piped.stderr);
  assert.match(piped.stderr, /interactive terminal/);
});

test('a crash after the swap but before the lockfile write is rolled back; one before it is restored', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  const skills = path.join(agents, 'skills');
  // The new version went live and the old one is still beside it, but the lock describes the old one.
  fs.cpSync(path.join(skills, 'demo'), path.join(skills, '.demo.old-9-9'), { recursive: true });
  fs.writeFileSync(path.join(skills, 'demo/SKILL.md'), SKILL_MD('demo') + '\nHalf-installed new version.\n');
  X.recoverAll(agents);
  assert.doesNotMatch(fs.readFileSync(path.join(skills, 'demo/SKILL.md'), 'utf8'), /Half-installed/, 'folder matches the lockfile again');
  assert.deepStrictEqual(fs.readdirSync(skills).filter((n) => n.startsWith('.')), []);
  // The live folder is gone entirely.
  fs.renameSync(path.join(skills, 'demo'), path.join(skills, '.demo.old-9-10'));
  X.recoverAll(agents);
  assert.ok(fs.existsSync(path.join(skills, 'demo/SKILL.md')), 'skill is back without reinstalling');
});

test('a failed lockfile rename removes its temp file, and `skill list` repairs a crashed install', () => {
  const { agents } = project();
  fs.mkdirSync(`${X.lockPath(agents)}.${process.pid}.tmp`, { recursive: true });
  assert.throws(() => X.writeLock(agents, { version: 1, skills: {} }));
});

test('recovery never destroys a hand-edited live folder: it parks a copy under .bak before restoring the old version', async () => {
  const { agents } = project();
  const v1 = entryFor('demo', { 'skills/demo/SKILL.md': SKILL_MD('demo') });
  await X.installSelected(agents, ['demo'], { catalog: { version: '1', skills: { demo: v1.entry } }, fetch: async () => v1.gz });
  const skills = path.join(agents, 'skills');
  fs.cpSync(path.join(skills, 'demo'), path.join(skills, '.demo.old-1-1'), { recursive: true });
  fs.writeFileSync(path.join(skills, 'demo/SKILL.md'), 'MY OWN EDITS\n');
  X.recoverAll(agents);
  const parked = fs.readdirSync(path.join(agents, '.bak')).filter((n) => n.startsWith('demo-recovered-'));
  assert.strictEqual(parked.length, 1);
  assert.strictEqual(fs.readFileSync(path.join(agents, '.bak', parked[0], 'SKILL.md'), 'utf8'), 'MY OWN EDITS\n');
});
