#!/usr/bin/env node
/**
 * dev/skill-catalog.js — maintainer tool for the external-skills catalog (03a §6.8-6.9).
 *
 * This file is NOT published: `package.json` "files" does not list `dev/`.
 *
 *   npm run skills -- tidy                         check + sync the OpenCode skill list
 *   npm run skills -- check | sync                 read-only check / write
 *   npm run skills -- catalog list
 *   npm run skills -- catalog add <github-url> --steward <persona> --demand "<who needs it> | YYYY-MM-DD" [--path <dir>] [--name <n>]
 *                                              [--commit <sha>] [--scripts] [--style-altering] [--group recommended|extra]
 *   npm run skills -- catalog bump <name>
 *   npm run skills -- catalog check
 *   npm run skills -- catalog remove <name>
 *
 * Nothing here commits. `add` and `bump` edit .agents/registry/external-skills.json only
 * after the gate passes; review the diff, then commit.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const AGENTS = path.join(ROOT, '.agents');
const X = require(path.join(AGENTS, 'scripts/lib/external_skills.js'));
const { syncOpencodeSkills } = require(path.join(ROOT, 'bin/lib/harnesses/opencode.js'));
const AUDIT = require(path.join(AGENTS, 'scripts/skill_ingestion_audit.js'));
const { parseFrontmatter } = require(path.join(AGENTS, 'scripts/spec_check.js'));

// SKILLS_CATALOG_FILE lets tests write to a scratch copy. Never set it in normal use.
const CATALOG_FILE = process.env.SKILLS_CATALOG_FILE || path.join(AGENTS, X.CATALOG_REL);
const OPENCODE_TARGETS = [
  path.join(ROOT, 'opencode.json'),
  path.join(AGENTS, 'templates/system/opencode.json.template'),
];

function coreSkillNames() {
  return X.skillFolders(path.join(AGENTS, 'skills'));
}

function readCatalog() {
  return JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
}

function writeCatalog(catalog) {
  const sorted = { version: catalog.version, skills: {} };
  for (const k of Object.keys(catalog.skills).sort()) sorted.skills[k] = catalog.skills[k];
  const problems = X.validateCatalog(sorted, { coreSkillNames: coreSkillNames(), agentNames: X.agentNamesIn(AGENTS) });
  if (problems.length) throw new Error(`catalog would be invalid:\n  ${problems.join('\n  ')}`);
  fs.writeFileSync(CATALOG_FILE, JSON.stringify(sorted, null, 2) + '\n');
}

// ---- OpenCode list ------------------------------------------------------------------
function syncAll({ write }) {
  const catalog = X.loadCatalog(AGENTS);
  const results = OPENCODE_TARGETS.map((file) => syncOpencodeSkills(file, {
    skillsDir: path.join(AGENTS, 'skills'),
    catalog,
    lock: { skills: {} }, // the source repo installs no external skills
    mode: 'full',
    write,
  }));
  return results;
}

function describe(results) {
  const lines = [];
  for (const r of results) {
    const rel = path.relative(ROOT, r.file);
    if (!r.exists) lines.push(`  - ${rel}: not present, skipped`);
    else if (!r.changed) lines.push(`  ✓ ${rel}: in sync`);
    else lines.push(`  ✗ ${rel}: +[${r.added.join(', ')}] -[${r.removed.join(', ')}]`);
  }
  return lines.join('\n');
}

function cmdCheck() {
  const results = syncAll({ write: false });
  const drift = results.some((r) => r.changed);
  console.log(describe(results));
  const problems = X.validateCatalog(X.loadCatalog(AGENTS), { coreSkillNames: coreSkillNames(), agentNames: X.agentNamesIn(AGENTS) });
  for (const p of problems) console.log(`  ✗ catalog: ${p}`);
  if (drift) console.log('Run: npm run skills -- tidy');
  return drift || problems.length ? 1 : 0;
}

function cmdSync() {
  const results = syncAll({ write: true });
  console.log(describe(results));
  return 0;
}

function cmdTidy() {
  const before = syncAll({ write: false });
  if (!before.some((r) => r.changed)) {
    console.log('Already tidy.');
    return cmdCheck();
  }
  console.log('Drift found:\n' + describe(before));
  syncAll({ write: true });
  console.log('Fixed. Re-checking:');
  return cmdCheck();
}

// ---- GitHub helpers ------------------------------------------------------------------
function ghHeaders() {
  const h = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function ghJson(apiPath, deps) {
  const get = deps.httpsGet || X.httpsGet;
  const buf = await get(`https://api.github.com${apiPath}`, { headers: ghHeaders(), maxBytes: 5 * 1024 * 1024 });
  return JSON.parse(buf.toString('utf8'));
}

/** "https://github.com/o/r/tree/main/skills/x" -> {owner, repo, ref, subPath} */
function parseGithubUrl(url) {
  const m = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.+?))?)?\/?$/.exec(url || '');
  if (!m) return null;
  return { owner: m[1], repo: m[2], ref: m[3] || null, subPath: m[4] || null };
}

function findSkillDirs(entries) {
  const dirs = new Set();
  for (const e of entries) {
    if (e.type === 'file' && path.posix.basename(e.path) === 'SKILL.md') {
      const d = path.posix.dirname(e.path);
      dirs.add(d === '.' ? '.' : d);
    }
  }
  return [...dirs].sort();
}

/**
 * Build a catalog entry from a commit, running the gate. Pure apart from the injected fetchers.
 * @returns {Promise<{name:string, entry:object, report:object, droppedScripts:string[]}>}
 */
async function buildEntry({ owner, repo, commit, subPath, license, name, steward, demand = '', group = 'extra', scripts = false, styleAltering = false, opencode = 'ask', deps = {} }) {
  const fetchTar = deps.fetchTarball || X.fetchTarball;
  const entries = X.parseTarGz(await fetchTar({ owner, repo, commit }));

  let p = subPath;
  if (!p) {
    const dirs = findSkillDirs(entries);
    if (dirs.length === 0) throw new Error('no SKILL.md found in that repo');
    if (dirs.length > 1) throw new Error(`several skills found; pass --path <dir>:\n  ${dirs.join('\n  ')}`);
    p = dirs[0];
  }
  const all = X.selectFiles(entries, p, { allowScripts: true });
  const kept = X.selectFiles(entries, p, { allowScripts: scripts });
  const droppedScripts = [...all.keys()].filter((k) => !kept.has(k)).sort();
  if (!kept.has('SKILL.md')) throw new Error(`no SKILL.md at ${p}`);

  const fm = parseFrontmatter(kept.get('SKILL.md').toString('utf8'), { allowBlockScalars: true });
  const skillName = name || (fm.data && fm.data.name);
  if (!skillName) throw new Error('skill has no name in its frontmatter; pass --name');
  const fullDescription = String((fm.data && fm.data.description) || '').replace(/\s+/g, ' ').trim();
  // Cut at a word boundary so the picker never shows half a word.
  const description = fullDescription.length <= 200 ? fullDescription : `${fullDescription.slice(0, 197).replace(/\s+\S*$/, '')}…`;

  const stageRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-catalog-'));
  try {
    const stage = path.join(stageRoot, skillName);
    for (const [rel, data] of kept) {
      const out = path.join(stage, rel);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, data);
    }
    const report = AUDIT.auditSkill(stage, { external: true, license, allowScripts: scripts });
    const entry = {
      description,
      group,
      source: `https://github.com/${owner}/${repo}`,
      path: p,
      commit,
      license: license || '',
      scripts,
      tree_sha256: X.hashTree(kept),
      opencode,
      style_altering: styleAltering,
      steward,
      demand,
      audited: `${new Date().toISOString().slice(0, 10)} skill_ingestion_audit ${AUDIT.VERSION}`,
    };
    return { name: skillName, entry, report, droppedScripts };
  } finally {
    fs.rmSync(stageRoot, { recursive: true, force: true });
  }
}

function printReport(name, report, droppedScripts) {
  console.log(`Gate for ${name}: ${report.pass ? 'PASS' : 'FAIL'} (${report.errors} error, ${report.warnings} warning)`);
  for (const f of report.findings) console.log(`  [T${f.tier}] ${f.severity.toUpperCase()} ${f.code}: ${f.message}`);
  if (droppedScripts.length) console.log(`  Left out (scripts need --scripts and steward approval): ${droppedScripts.join(', ')}`);
}

function parseOpts(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--scripts') o.scripts = true;
    else if (a === '--style-altering') o.styleAltering = true;
    else if (a.startsWith('--')) {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new Error(`${a} needs a value`);
      o[a.slice(2)] = v;
    } else o._.push(a);
  }
  return o;
}

async function resolveRepo(owner, repo, ref, deps) {
  const meta = await ghJson(`/repos/${owner}/${repo}`, deps);
  const license = meta.license && meta.license.spdx_id ? meta.license.spdx_id : '';
  const branch = ref || meta.default_branch;
  const c = await ghJson(`/repos/${owner}/${repo}/commits/${encodeURIComponent(branch)}`, deps);
  return { license, branch, commit: c.sha, fullName: meta.full_name };
}

async function catalogAdd(argv, deps = {}) {
  const o = parseOpts(argv);
  const parsed = parseGithubUrl(o._[0]);
  if (!parsed) { console.error('Usage: catalog add <https://github.com/owner/repo[/tree/branch/path]> --steward <persona>'); return 2; }
  if (!o.steward) { console.error('--steward <persona> is required (who owns this skill)'); return 2; }
  if (!o.demand) { console.error('--demand "<task or person it serves, or none recorded> | YYYY-MM-DD" is required: say who needs this skill, or record that nobody asked'); return 2; }
  const group = o.group === undefined ? 'extra' : o.group;
  if (!['recommended', 'extra'].includes(group)) { console.error('--group must be recommended or extra (default: extra)'); return 2; }
  const catalog = readCatalog();

  const info = o.commit
    ? { ...(await resolveRepo(parsed.owner, parsed.repo, null, deps)), commit: o.commit }
    : await resolveRepo(parsed.owner, parsed.repo, parsed.ref, deps);
  if (!/^[0-9a-f]{40}$/.test(info.commit)) { console.error('commit must be a full 40-char SHA'); return 2; }
  console.log(`Repo ${info.fullName || `${parsed.owner}/${parsed.repo}`}  license: ${info.license || '(none reported)'}  commit: ${info.commit}`);

  const { name, entry, report, droppedScripts } = await buildEntry({
    owner: parsed.owner, repo: parsed.repo, commit: info.commit, subPath: o.path || parsed.subPath,
    license: info.license, name: o.name, steward: o.steward, demand: o.demand, group, scripts: Boolean(o.scripts),
    styleAltering: Boolean(o['style-altering'] || o.styleAltering), opencode: o.opencode || 'ask', deps,
  });
  printReport(name, report, droppedScripts);
  if (!report.pass) { console.error('Not added: the gate failed.'); return 1; }
  if (catalog.skills[name]) { console.error(`"${name}" is already in the catalog; use \`catalog bump ${name}\`.`); return 2; }
  catalog.skills[name] = entry;
  writeCatalog(catalog);
  console.log(`Added ${name} @ ${info.commit.slice(0, 7)} with opencode: ${entry.opencode}. Review .agents/registry/external-skills.json, then commit.`);
  return 0;
}

async function catalogBump(argv, deps = {}) {
  const o = parseOpts(argv);
  const name = o._[0];
  const catalog = readCatalog();
  const old = catalog.skills[name];
  if (!old) { console.error(`No catalog entry named "${name}".`); return 2; }
  const src = X.parseSource(old.source);
  const info = await resolveRepo(src.owner, src.repo, null, deps);
  if (info.commit === old.commit) { console.log(`${name} is already at the latest commit (${old.commit.slice(0, 7)}).`); return 0; }

  const next = await buildEntry({
    owner: src.owner, repo: src.repo, commit: info.commit, subPath: old.path, license: info.license,
    name, steward: old.steward, demand: old.demand, group: old.group || 'extra', scripts: old.scripts, styleAltering: old.style_altering, opencode: old.opencode, deps,
  });
  // What changed, file by file, between the pinned commit and the new one.
  const fetchTar = deps.fetchTarball || X.fetchTarball;
  const oldFiles = X.selectFiles(X.parseTarGz(await fetchTar({ owner: src.owner, repo: src.repo, commit: old.commit })), old.path, { allowScripts: old.scripts });
  const newFiles = X.selectFiles(X.parseTarGz(await fetchTar({ owner: src.owner, repo: src.repo, commit: info.commit })), old.path, { allowScripts: old.scripts });
  const added = [...newFiles.keys()].filter((k) => !oldFiles.has(k));
  const removed = [...oldFiles.keys()].filter((k) => !newFiles.has(k));
  const changed = [...newFiles.keys()].filter((k) => oldFiles.has(k) && !oldFiles.get(k).equals(newFiles.get(k)));
  console.log(`${name}: ${old.commit.slice(0, 7)} -> ${info.commit.slice(0, 7)}   ${old.source}/compare/${old.commit}...${info.commit}`);
  console.log(`  added: ${added.join(', ') || '-'}\n  removed: ${removed.join(', ') || '-'}\n  changed: ${changed.join(', ') || '-'}`);
  if (info.license !== old.license) console.log(`  LICENSE CHANGED: ${old.license} -> ${info.license || '(none)'}`);
  printReport(name, next.report, next.droppedScripts);
  if (!next.report.pass) { console.error('Not bumped: the gate failed on the new commit. Read the changes above.'); return 1; }
  catalog.skills[name] = { ...next.entry, opencode: old.opencode };
  writeCatalog(catalog);
  console.log('Pin moved. Read the changed files above, then commit.');
  return 0;
}

async function catalogCheck(deps = {}) {
  const catalog = readCatalog();
  let bad = 0;
  const names = Object.keys(catalog.skills);
  if (names.length === 0) { console.log('Catalog is empty.'); return 0; }
  for (const name of names) {
    const e = catalog.skills[name];
    const src = X.parseSource(e.source);
    try {
      const meta = await ghJson(`/repos/${src.owner}/${src.repo}`, deps);
      const moved = meta.full_name.toLowerCase() !== `${src.owner}/${src.repo}`.toLowerCase();
      const cmp = await ghJson(`/repos/${src.owner}/${src.repo}/compare/${e.commit}...${meta.default_branch}`, deps);
      const lic = meta.license && meta.license.spdx_id ? meta.license.spdx_id : '';
      const notes = [];
      if (moved) notes.push(`repo moved to ${meta.full_name}`);
      if (meta.archived) notes.push('archived');
      if (lic !== e.license) notes.push(`license now ${lic || 'none'}`);
      if (cmp.ahead_by > 0) notes.push(`${cmp.ahead_by} newer commit(s)`);
      if (notes.length) bad++;
      console.log(`${notes.length ? '!' : '✓'} ${name}: ${notes.join('; ') || 'up to date'}`);
    } catch (err) {
      bad++;
      console.log(`✗ ${name}: unreachable (${err.message})`);
    }
  }
  return bad ? 1 : 0;
}

function cmdCatalogRemove(argv) {
  const name = argv[0];
  const catalog = readCatalog();
  if (!name || !catalog.skills[name]) { console.error(`No catalog entry named "${name || ''}".`); return 2; }
  delete catalog.skills[name];
  writeCatalog(catalog);
  console.log(`Removed ${name} from the catalog. Projects that already installed it keep it until they remove it.`);
  return 0;
}

function cmdCatalogList() {
  const catalog = readCatalog();
  const names = Object.keys(catalog.skills);
  if (!names.length) console.log('Catalog is empty.');
  for (const n of names) {
    const e = catalog.skills[n];
    console.log(`${n}  ${e.source}@${e.commit.slice(0, 7)}  ${e.license}  opencode:${e.opencode}${e.style_altering ? '  style-altering' : ''}  steward:${e.steward}`);
  }
  return 0;
}

// A thrown error becomes exit code 2 with a message, never a stack trace.
const safe = (fn) => async (...args) => {
  try {
    return await fn(...args);
  } catch (e) {
    console.error(`skills: ${e.message}`);
    return 2;
  }
};
const cmdCatalogAdd = safe(catalogAdd);
const cmdCatalogBump = safe(catalogBump);
const cmdCatalogCheck = safe(catalogCheck);

async function main(argv) {
  const [cmd, sub, ...rest] = argv;
  try {
    if (cmd === 'check') return cmdCheck();
    if (cmd === 'sync') return cmdSync();
    if (cmd === 'tidy') return cmdTidy();
    if (cmd === 'catalog') {
      if (sub === 'add') return await cmdCatalogAdd(rest);
      if (sub === 'bump') return await cmdCatalogBump(rest);
      if (sub === 'check') return await cmdCatalogCheck();
      if (sub === 'list') return cmdCatalogList();
      if (sub === 'remove') return cmdCatalogRemove(rest);
    }
  } catch (e) {
    console.error(`skills: ${e.message}`);
    return 2;
  }
  console.error('Usage: npm run skills -- tidy | check | sync | catalog add|bump|check|list|remove');
  return 2;
}

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}

module.exports = { cmdCatalogRemove, main, buildEntry, parseGithubUrl, findSkillDirs, syncAll, cmdCheck, cmdTidy, cmdCatalogAdd, cmdCatalogBump, cmdCatalogCheck, resolveRepo };
