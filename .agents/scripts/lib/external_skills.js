'use strict';
/**
 * external_skills.js — curated external skills (03a).
 *
 * The catalog (.agents/registry/external-skills.json) lists skills that live in
 * other people's repos, each pinned to one commit and one content hash. `init`
 * and `update` fetch only what the user picks, check the hash, run the gate
 * (skill_audit.js), write the skill into .agents/skills/<name>/, and record it
 * in .agents/external-skills.lock.json.
 *
 * Zero dependencies. All network access goes through an injectable
 * `fetchTarball` so tests never touch the network.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const https = require('https');
const crypto = require('crypto');

const LOCK_NAME = 'external-skills.lock.json';
const CATALOG_REL = path.join('registry', 'external-skills.json');
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SHA1_RE = /^[0-9a-f]{40}$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
// A catalog entry can never grant itself `allow`: only a human editing opencode.json does that.
const PERMISSIONS = new Set(['ask', 'deny']);
const GROUPS = new Set(['recommended', 'extra']);
const ALLOWED_HOSTS = new Set(['github.com', 'codeload.github.com', 'api.github.com']);

const LIMITS = {
  tarballBytes: 50 * 1024 * 1024,
  inflatedBytes: 256 * 1024 * 1024,
  files: 200,
  fileBytes: 512 * 1024,
  totalBytes: 2 * 1024 * 1024,
  timeoutMs: 30000,
  deadlineMs: 120000, // whole download, redirects included
};

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseSource(source) {
  const m = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/.exec(String(source || ''));
  if (!m || ['.', '..'].includes(m[1]) || ['.', '..'].includes(m[2])) return null; // "..": the URL normaliser would fetch a different repo
  return { owner: m[1], repo: m[2] };
}

function safeRelPath(p) {
  if (typeof p !== 'string') return false;
  if (p === '' || p === '.') return true;
  if (p.startsWith('/') || p.includes('\\') || p.includes('\0')) return false;
  return !p.split('/').some((seg) => seg === '..' || seg === '' || seg === '.' || WINDOWS_HAZARD.test(seg));
}

// ':' opens an NTFS alternate data stream; reserved device names and trailing dots or spaces are
// rewritten or hidden by Windows, so a path that looks safe here would land somewhere else there.
const WINDOWS_HAZARD = /[:<>"|?*]|[. ]$|^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;

/** @returns {string[]} human-readable problems; empty when the catalog is valid */
function validateCatalog(catalog, { coreSkillNames = [], agentNames = null } = {}) {
  const errs = [];
  if (!catalog || typeof catalog !== 'object') return ['catalog is not an object'];
  if (typeof catalog.version !== 'string') errs.push('version must be a string');
  if (!catalog.skills || typeof catalog.skills !== 'object' || Array.isArray(catalog.skills)) {
    errs.push('skills must be an object');
    return errs;
  }
  const core = new Set(coreSkillNames);
  for (const [name, e] of Object.entries(catalog.skills)) {
    const at = (m) => errs.push(`${name}: ${m}`);
    if (!NAME_RE.test(name) || name.length > 64) at('name must be lowercase kebab-case, at most 64 chars');
    if (core.has(name)) at('name collides with a core skill');
    if (!e || typeof e !== 'object') { at('entry must be an object'); continue; }
    if (!GROUPS.has(e.group)) at('group must be recommended or extra');
    if (typeof e.description !== 'string' || !e.description.trim() || e.description.length > 200) at('description must be 1-200 chars');
    if (!parseSource(e.source)) at('source must be https://github.com/<owner>/<repo>');
    if (!safeRelPath(e.path)) at('path must be a relative folder with no .. segments');
    if (!SHA1_RE.test(String(e.commit || ''))) at('commit must be a full 40-char lowercase SHA');
    if (typeof e.license !== 'string' || !e.license.trim()) at('license must be an SPDX id');
    if (typeof e.scripts !== 'boolean') at('scripts must be true or false');
    if (!SHA256_RE.test(String(e.tree_sha256 || ''))) at('tree_sha256 must be a 64-char hex hash');
    if (!PERMISSIONS.has(e.opencode)) at('opencode must be ask or deny (an external skill cannot grant itself allow)');
    if (typeof e.style_altering !== 'boolean') at('style_altering must be true or false');
    if (typeof e.steward !== 'string' || !e.steward.trim()) at('steward must name a persona');
    else if (agentNames && !agentNames.includes(e.steward.replace(/^@/, ''))) at(`steward "${e.steward}" is not a persona in .agents/agents/`);
    if (typeof e.audited !== 'string' || !e.audited.trim()) at('audited must record the date and gate version');
    if (typeof e.demand !== 'string' || !/\|\s*\d{4}-\d{2}-\d{2}\s*$/.test(e.demand) || e.demand.length > 200) at('demand must read "<task or person it serves, or none recorded> | YYYY-MM-DD"');
  }
  return errs;
}

function loadCatalog(agentsDir) {
  const file = path.join(agentsDir, CATALOG_REL);
  if (!fs.existsSync(file)) return { version: '1.0.0', skills: {} };
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// ---------------------------------------------------------------------------
// Lockfile
// ---------------------------------------------------------------------------

function lockPath(agentsDir) {
  return path.join(agentsDir, LOCK_NAME);
}

function readLock(agentsDir) {
  const file = lockPath(agentsDir);
  if (!fs.existsSync(file)) return { version: 1, skills: {} };
  try {
    const lock = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!lock || typeof lock.skills !== 'object') throw new Error('bad shape');
    return lock;
  } catch (e) {
    const err = new Error(`${LOCK_NAME} is corrupt (${e.message}); fix or delete it`);
    err.code = 'LOCK_CORRUPT';
    throw err;
  }
}

function writeLock(agentsDir, lock) {
  const file = lockPath(agentsDir);
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, JSON.stringify(lock, null, 2) + '\n');
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* best effort */ }
    throw e;
  }
}

/**
 * Paths (inside .agents/) that stale-file cleanup must never delete. Returns an
 * object with `has(rel)`. Every file under an installed external skill folder is
 * protected, including files the user added. If the lockfile exists but cannot be
 * read, everything under `skills/` is protected for this run, so a corrupt lock
 * can never turn into deleted community skills.
 */
function lockProtectedPaths(agentsDir) {
  const file = lockPath(agentsDir);
  if (!fs.existsSync(file)) return { has: () => false };
  let lock;
  try { lock = readLock(agentsDir); } catch { return { has: (rel) => rel === LOCK_NAME || rel.startsWith('skills/') }; }
  const prefixes = Object.keys(lock.skills).map((name) => `skills/${name}/`);
  return { has: (rel) => rel === LOCK_NAME || prefixes.some((pre) => rel.startsWith(pre)) };
}

// ---------------------------------------------------------------------------
// Tarball handling
// ---------------------------------------------------------------------------

function readOctal(buf, start, len) {
  const s = buf.toString('ascii', start, start + len).replace(/\0.*$/, '').trim();
  return s ? parseInt(s, 8) : 0;
}

function parsePax(data) {
  const out = {};
  let i = 0;
  while (i < data.length) {
    const sp = data.indexOf(0x20, i);
    if (sp < 0) break;
    const len = parseInt(data.toString('utf8', i, sp), 10);
    if (!Number.isFinite(len) || len <= 0) break;
    const rec = data.toString('utf8', sp + 1, i + len - 1);
    const eq = rec.indexOf('=');
    if (eq > 0) out[rec.slice(0, eq)] = rec.slice(eq + 1);
    i += len;
  }
  return out;
}

/**
 * Parse a gzipped tar into entries. The first path segment (GitHub's
 * `<repo>-<sha>/` folder) is stripped. Throws on malformed archives.
 * @returns {Array<{path:string,type:'file'|'dir'|'symlink'|'other',mode:number,data:Buffer}>}
 */
function parseTarGz(gz) {
  let tar;
  try {
    tar = zlib.gunzipSync(gz, { maxOutputLength: LIMITS.inflatedBytes });
  } catch (e) {
    throw new Error(`tarball is not valid gzip or is too large (${e.message})`);
  }
  const entries = [];
  let off = 0;
  let nextName = null;
  let pax = {};
  while (off + 512 <= tar.length) {
    const header = tar.subarray(off, off + 512);
    if (header.every((b) => b === 0)) break;
    const size = readOctal(header, 124, 12);
    if (!Number.isInteger(size) || size < 0) throw new Error('tarball has an unreadable entry size');
    const typeflag = String.fromCharCode(header[156] || 0x30);
    const mode = readOctal(header, 100, 8);
    let name = header.toString('utf8', 0, 100).replace(/\0.*$/, '');
    const prefix = header.toString('utf8', 345, 500).replace(/\0.*$/, '');
    if (prefix) name = `${prefix}/${name}`;
    const dataStart = off + 512;
    const dataEnd = dataStart + size;
    if (dataEnd > tar.length) throw new Error('tarball is truncated');
    const data = tar.subarray(dataStart, dataEnd);
    off = dataStart + Math.ceil(size / 512) * 512;

    if (typeflag === 'g') continue;
    if (typeflag === 'x') { pax = parsePax(data); continue; }
    if (typeflag === 'L') { nextName = data.toString('utf8').replace(/\0.*$/, ''); continue; }
    if (pax.path) name = pax.path;
    if (nextName) name = nextName;
    pax = {};
    nextName = null;

    let type = 'other';
    if (typeflag === '0' || typeflag === '\0') type = 'file';
    else if (typeflag === '5') type = 'dir';
    else if (typeflag === '1' || typeflag === '2') type = 'symlink';

    const slash = name.indexOf('/');
    const stripped = slash < 0 ? '' : name.slice(slash + 1).replace(/\/$/, '');
    entries.push({ path: stripped, type, mode, data: Buffer.from(data) });
  }
  return entries;
}

const SCRIPT_EXT = new Set(['.sh', '.bash', '.zsh', '.fish', '.js', '.mjs', '.cjs', '.ts', '.py', '.rb', '.pl', '.php', '.ps1', '.bat', '.cmd', '.exe', '.bin', '.so', '.dylib', '.dll']);

function looksLikeScript(rel, mode) {
  if (SCRIPT_EXT.has(path.extname(rel).toLowerCase())) return true;
  if (/(^|\/)scripts\//.test(rel)) return true;
  return Boolean(mode && (mode & 0o111) !== 0);
}

/**
 * Pick the files that belong to the skill at `subPath`. Throws on traversal,
 * links, device files or size limits. When `allowScripts` is false, script
 * files are left out (the catalog hash covers the same reduced set).
 * @returns {Map<string, Buffer>} path relative to the skill folder -> content
 */
function selectFiles(entries, subPath, { allowScripts = false } = {}) {
  if (!safeRelPath(subPath)) throw new Error(`unsafe skill path: ${subPath}`);
  const base = subPath === '.' ? '' : subPath;
  const prefix = base ? `${base}/` : '';
  const files = new Map();
  const seen = new Set();
  let total = 0;
  for (const e of entries) {
    if (e.path === '' ) continue;
    if (base && e.path !== base && !e.path.startsWith(prefix)) continue;
    if (e.path === base) continue;
    const rel = e.path.slice(prefix.length);
    if (!safeRelPath(rel)) throw new Error(`unsafe path in tarball: ${e.path}`);
    if (e.type === 'dir') continue;
    if (e.type !== 'file') throw new Error(`tarball entry is a link or special file: ${e.path}`);
    if (path.basename(rel) === '.DS_Store') continue;
    if (!allowScripts && looksLikeScript(rel, e.mode)) continue;
    if (e.data.length > LIMITS.fileBytes) throw new Error(`file too large: ${e.path} (${e.data.length} bytes)`);
    total += e.data.length;
    if (total > LIMITS.totalBytes) throw new Error(`skill is larger than ${LIMITS.totalBytes} bytes`);
    const folded = rel.normalize('NFC').toLowerCase(); // APFS/HFS+ treat é and e+´ as one name
    if (seen.has(folded)) throw new Error(`two files differ only by letter case: ${rel}`);
    seen.add(folded);
    files.set(rel, e.data);
    if (files.size > LIMITS.files) throw new Error(`skill has more than ${LIMITS.files} files`);
  }
  return files;
}

/** Deterministic hash of a file set: sorted `path NUL sha256(content) LF` lines. */
function hashTree(files) {
  const h = crypto.createHash('sha256');
  for (const rel of [...files.keys()].sort()) h.update(`${rel}\0${sha256(files.get(rel))}\n`);
  return h.digest('hex');
}

// ---------------------------------------------------------------------------
// Network
// ---------------------------------------------------------------------------

function httpsGet(url, { maxBytes = LIMITS.tarballBytes, timeoutMs = LIMITS.timeoutMs, headers = {}, redirects = 4, deadline = Date.now() + LIMITS.deadlineMs } = {}) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(url); } catch { return reject(new Error(`bad URL: ${url}`)); }
    if (u.protocol !== 'https:' || !ALLOWED_HOSTS.has(u.hostname)) {
      return reject(new Error(`refusing to fetch ${u.protocol}//${u.hostname} (only GitHub over https is allowed)`));
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) return reject(new Error('network deadline exceeded'));
    const req = https.get(u, { headers: { 'User-Agent': 'vespyr-installer', ...headers }, timeout: timeoutMs }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume();
        if (redirects <= 0) return reject(new Error('too many redirects'));
        const next = new URL(res.headers.location, u).toString();
        return resolve(httpsGet(next, { maxBytes, timeoutMs, headers, redirects: redirects - 1, deadline }));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} from ${u.hostname}`));
      }
      const chunks = [];
      let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size > maxBytes) { req.destroy(new Error(`download is larger than ${maxBytes} bytes`)); return; }
        chunks.push(c);
      });
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    // The socket timeout only fires on silence; this one caps the whole transfer, so a server that
    // sends one byte at a time cannot hold the install open.
    const overall = setTimeout(() => req.destroy(new Error('network deadline exceeded')), remaining);
    req.on('close', () => clearTimeout(overall));
    req.on('timeout', () => req.destroy(new Error('network timeout')));
    req.on('error', reject);
  });
}

/** Default fetcher: the repo tarball at one commit. */
function fetchTarball({ owner, repo, commit }) {
  return httpsGet(`https://codeload.github.com/${owner}/${repo}/tar.gz/${commit}`);
}

// ---------------------------------------------------------------------------
// Install
// ---------------------------------------------------------------------------

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

function rmQuiet(p) {
  try { fs.rmSync(p, { recursive: true, force: true }); } catch { /* best effort */ }
}

/** Files in an installed skill folder that differ from, or are missing in, the lockfile record. */
function userChangedFiles(dest, lockEntry) {
  const recorded = (lockEntry && lockEntry.files) || {};
  const changed = [];
  const walk = (dir, rel = '') => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (!(r in recorded) || sha256(fs.readFileSync(path.join(dir, e.name))) !== recorded[r]) changed.push(r);
    }
  };
  try { walk(dest); } catch { /* unreadable: treat as unchanged, backup in tmp still covers a failed write */ }
  return changed;
}

/** True when every file the lock recorded for a skill is on disk with the recorded hash. */
function matchesLock(dir, lockEntry) {
  const files = (lockEntry && lockEntry.files) || {};
  const names = Object.keys(files);
  if (names.length === 0) return false;
  return names.every((rel) => {
    try { return sha256(fs.readFileSync(path.join(dir, rel))) === files[rel]; } catch { return false; }
  });
}

/**
 * Put back or clear what a crashed install left in skills/. `.name.new-*` is an unfinished copy
 * (delete it). `.name.old-*` is the previous version: it is restored if the live folder is gone,
 * or if the live folder does not match the lockfile while the old one does (the crash came after
 * the swap but before the lock was written); otherwise it is deleted. Safe to call at any time.
 */
function recoverAll(agentsDir) {
  const skillsDir = path.join(agentsDir, 'skills');
  let entries;
  try { entries = fs.readdirSync(skillsDir); } catch { return; }
  let lock = { skills: {} };
  try { lock = readLock(agentsDir); } catch { /* corrupt lock: recover by folder presence only */ }
  for (const e of entries) {
    const m = /^\.(.+)\.(new|old)-[^/]+$/.exec(e);
    if (!m) continue;
    const [, name, kind] = m;
    const full = path.join(skillsDir, e);
    if (kind === 'new') { rmQuiet(full); continue; }
    const dest = path.join(skillsDir, name);
    let live = true;
    try { fs.lstatSync(dest); } catch { live = false; }
    if (!live) { try { fs.renameSync(full, dest); continue; } catch { /* leave it */ } }
    else if (lock.skills[name] && !matchesLock(dest, lock.skills[name]) && matchesLock(full, lock.skills[name])) {
      // The live folder does not match the lockfile, so it is either an unfinished new version or the
      // user's own edits. It cannot be told apart here, so keep a copy before putting the old one back.
      try {
        const park = path.join(agentsDir, '.bak', `${name}-recovered-${new Date().toISOString().replace(/[:.]/g, '-')}`);
        fs.mkdirSync(path.dirname(park), { recursive: true });
        fs.cpSync(dest, park, { recursive: true });
        rmQuiet(dest);
        fs.renameSync(full, dest);
        continue;
      } catch { process.stderr.write(`external skill ${name}: could not park your edits under .agents/.bak, so the folder was left as is and the previous version was discarded\n`); }
    }
    rmQuiet(full);
  }
}

/**
 * Fetch, verify and write one skill.
 *
 * The new version is copied next to the live folder (same filesystem), checked, then swapped in
 * with two renames. `record(lockEntry)` runs after the swap; if it throws, the previous version is
 * put back, so the folder and the lockfile never disagree. A crash between the renames is repaired
 * by recoverLeftovers on the next run.
 *
 * Throws an Error with .code BAD_ENTRY | TREE_HASH_MISMATCH | GATE_FAILED | NAME_COLLISION |
 * NO_SKILL_MD | FETCH_FAILED | BAD_ARCHIVE | WRITE_VERIFY_FAILED.
 * @returns {{lockEntry:object, parked:string|null}}
 */
async function installOne(agentsDir, name, entry, { fetch = fetchTarball, audit, now = () => new Date(), record = () => {} } = {}) {
  // The catalog is an input like any other: re-check the entry here, not only in the maintainer tool.
  const problems = validateCatalog({ version: '1', skills: { [name]: entry } });
  if (problems.length) throw fail('BAD_ENTRY', problems[0]);
  const src = parseSource(entry.source);
  const skillsDir = path.join(agentsDir, 'skills');
  const dest = path.join(skillsDir, name);
  const lock = readLock(agentsDir);

  recoverAll(agentsDir);
  let existing = false;
  try { fs.lstatSync(dest); existing = true; } catch { /* not there */ } // lstat: a dangling symlink still counts
  if (existing && !lock.skills[name]) {
    throw fail('NAME_COLLISION', `${name}: a skill with this name already exists and was not installed by Vespyr; leaving it alone`);
  }

  let gz;
  try {
    gz = await fetch({ owner: src.owner, repo: src.repo, commit: entry.commit });
  } catch (e) {
    throw fail('FETCH_FAILED', `${name}: download failed (${e.message})`);
  }

  let files;
  try {
    files = selectFiles(parseTarGz(gz), entry.path, { allowScripts: entry.scripts });
  } catch (e) {
    throw fail('BAD_ARCHIVE', `${name}: ${e.message}`);
  }
  if (!files.has('SKILL.md')) throw fail('NO_SKILL_MD', `${name}: no SKILL.md at ${entry.path}`);

  // Step 1 (6.5): the downloaded files must be the ones we vetted.
  const actual = hashTree(files);
  if (actual !== entry.tree_sha256) {
    throw fail('TREE_HASH_MISMATCH', `${name}: downloaded files do not match the vetted hash (got ${actual.slice(0, 12)}…, expected ${entry.tree_sha256.slice(0, 12)}…)`);
  }

  // Stage outside .agents so the gate never sees, and a crash never leaves, unlisted files in it.
  const stageRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vespyr-ext-'));
  const stage = path.join(stageRoot, name);
  const tag = `${process.pid}-${Date.now()}`;
  const fresh = path.join(skillsDir, `.${name}.new-${tag}`);
  const old = path.join(skillsDir, `.${name}.old-${tag}`);
  let swapped = false;
  let hadOld = false;
  let parked = null;
  try {
    for (const [rel, data] of files) {
      const out = path.join(stage, rel);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, data);
    }

    // Step 2: the gate, on the fetched files.
    const gate = audit || require('../skill_audit.js').auditSkill;
    const report = gate(stage, { external: true, license: entry.license, allowScripts: entry.scripts });
    if (!report.pass) {
      const first = report.findings.filter((f) => f.severity === 'error').slice(0, 3).map((f) => `${f.code}: ${f.message}`).join('; ');
      throw fail('GATE_FAILED', `${name}: failed the safety gate (${first})`);
    }

    // Step 3: copy beside the live folder, read back and hash what landed on disk.
    fs.mkdirSync(skillsDir, { recursive: true });
    fs.cpSync(stage, fresh, { recursive: true });
    const written = {};
    for (const rel of files.keys()) {
      const onDisk = path.join(fresh, rel);
      if (!fs.existsSync(onDisk)) throw fail('WRITE_VERIFY_FAILED', `${name}: ${rel} missing after write`);
      written[rel] = sha256(fs.readFileSync(onDisk));
      if (written[rel] !== sha256(files.get(rel))) throw fail('WRITE_VERIFY_FAILED', `${name}: ${rel} changed during write`);
    }
    const lockEntry = {
      source: entry.source,
      path: entry.path,
      commit: entry.commit,
      license: entry.license,
      scripts: entry.scripts,
      tree_sha256: actual,
      steward: entry.steward,
      installed: now().toISOString().slice(0, 10),
      files: Object.fromEntries(Object.entries(written).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))),
    };

    // Step 4: swap. Keep anything the user edited or added under .agents/.bak/ first.
    if (existing) {
      const kept = userChangedFiles(dest, lock.skills[name]);
      if (kept.length) {
        const park = path.join(agentsDir, '.bak', `${name}-${now().toISOString().replace(/[:.]/g, '-')}`);
        fs.mkdirSync(path.dirname(park), { recursive: true });
        fs.cpSync(dest, park, { recursive: true });
        parked = path.relative(agentsDir, park);
      }
      fs.renameSync(dest, old);
      hadOld = true;
    }
    fs.renameSync(fresh, dest);
    swapped = true;
    try {
      record(lockEntry);
    } catch (recordErr) {
      rmQuiet(dest);
      if (hadOld) fs.renameSync(old, dest);
      swapped = false;
      hadOld = false;
      throw recordErr;
    }
    if (hadOld) rmQuiet(old);
    return { lockEntry, parked };
  } catch (e) {
    // Failure before the swap finished: put the previous version back if it was moved aside.
    if (!swapped && hadOld) { try { rmQuiet(dest); fs.renameSync(old, dest); } catch { /* recoverLeftovers repairs it next run */ } }
    throw e;
  } finally {
    rmQuiet(fresh);
    rmQuiet(stageRoot);
  }
}

/**
 * Install or upgrade the named skills. A failure on one skill never stops the
 * others and never leaves a partial folder.
 * @returns {{installed:string[], upgraded:string[], skipped:{name:string,reason:string}[]}}
 */
async function installSelected(agentsDir, names, { catalog, fetch, audit, log = () => {}, logWarn = () => {}, now } = {}) {
  const cat = catalog || loadCatalog(agentsDir);
  const result = { installed: [], upgraded: [], skipped: [] };
  recoverAll(agentsDir);
  for (const name of names) {
    const entry = cat.skills[name];
    if (!entry) {
      result.skipped.push({ name, reason: 'not in the catalog' });
      logWarn(`  external skill "${name}": not in the catalog, skipped`);
      continue;
    }
    const before = readLock(agentsDir).skills[name];
    try {
      const { parked } = await installOne(agentsDir, name, entry, {
        fetch, audit, now,
        record: (lockEntry) => {
          const lock = readLock(agentsDir);
          lock.skills[name] = lockEntry;
          writeLock(agentsDir, lock);
        },
      });
      if (parked) logWarn(`  external skill ${name}: your edits were saved to .agents/${parked}`);
      (before ? result.upgraded : result.installed).push(name);
      log(`  ✓ external skill ${name} @ ${entry.commit.slice(0, 7)} (${entry.license}, community skill: pinned, hash-checked and pattern-scanned, not reviewed by you; OpenCode permission ${entry.opencode})`);
    } catch (e) {
      result.skipped.push({ name, reason: e.message });
      logWarn(`  ✗ external skill skipped: ${e.message}`);
    }
  }
  return result;
}

/** Skills the user can add or upgrade right now. */
function choices(catalog, lock) {
  const out = [];
  for (const [name, e] of Object.entries(catalog.skills)) {
    const have = lock.skills[name];
    let status = 'new';
    if (have) status = have.commit === e.commit ? 'installed' : 'update';
    out.push({ name, group: e.group === 'recommended' ? 'recommended' : 'extra', status, description: e.description, license: e.license, style_altering: e.style_altering, steward: e.steward, commit: e.commit });
  }
  const rank = (c) => (c.group === 'recommended' ? 0 : 1);
  return out.sort((a, b) => (rank(a) - rank(b)) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/** Parse "1,3" or "2 4" against a numbered list. Unknown numbers are ignored. */
function parseSelection(input, list) {
  const picks = new Set();
  for (const tok of String(input || '').split(/[\s,]+/).filter(Boolean)) {
    const n = Number(tok);
    if (Number.isInteger(n) && n >= 1 && n <= list.length) picks.add(list[n - 1].name);
  }
  return [...picks];
}

/** Ask the user. `ask(question)` resolves to a line of text. Returns names. */
async function promptSelection(list, ask, { log = console.log } = {}) {
  if (list.length === 0) return [];
  log('\n  Community skills (fetched from their own repos at a pinned commit; not part of Vespyr core):\n');
  let currentGroup = null;
  list.forEach((c, i) => {
    const group = c.group === 'recommended' ? 'recommended' : 'extra';
    if (group !== currentGroup) {
      currentGroup = group;
      log(group === 'recommended' ? '\n  Recommended:' : '\n  Extras (opt-in; no demand recorded):');
    }
    const tag = c.status === 'update' ? ' [update available]' : '';
    const style = c.style_altering ? ' [changes output style, off by default]' : '';
    log(`    ${i + 1}. ${c.name}${tag}${style}`);
    log(`       ${c.description} (${c.license})`);
  });
  const answer = await ask('\n  Add which? Enter numbers separated by commas, or press Enter to skip');
  return parseSelection(answer, list);
}

// ---------------------------------------------------------------------------
// OpenCode permission list
// ---------------------------------------------------------------------------

function skillFolders(skillsDir) {
  if (!fs.existsSync(skillsDir)) return [];
  return fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => (e.isDirectory() || e.isSymbolicLink()) && !e.name.startsWith('.'))
    .filter((e) => fs.existsSync(path.join(skillsDir, e.name, 'SKILL.md')))
    .map((e) => e.name)
    .sort();
}

/**
 * Rewrite only the text of `"skill": { ... }` inside `"permission"`, so the rest of the
 * file keeps its formatting. Returns null when the block cannot be found safely.
 */
function replaceSkillBlock(text, skillObj) {
  const perm = text.indexOf('"permission"');
  if (perm < 0) return null;
  const re = /"skill"\s*:\s*\{/g;
  re.lastIndex = perm;
  const m = re.exec(text);
  if (!m) return null;
  const open = m.index + m[0].length - 1;
  let depth = 0;
  let inStr = false;
  let close = -1;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) { close = i; break; }
  }
  if (close < 0) return null;
  const lineStart = text.lastIndexOf('\n', m.index) + 1;
  const indent = /^[ \t]*/.exec(text.slice(lineStart, m.index))[0];
  const keys = Object.keys(skillObj);
  const body = keys.length === 0
    ? '{}'
    : '{\n' + keys.map((k) => `${indent}  ${JSON.stringify(k)}: ${JSON.stringify(skillObj[k])}`).join(',\n') + `\n${indent}}`;
  return text.slice(0, open) + body + text.slice(close + 1);
}

/**
 * Compute (and optionally write) the `permission.skill` block.
 *  mode "full"     every skill folder gets an entry; stale entries are dropped.
 *                  Used by the maintainer in this repo.
 *  mode "external" touches only external skills; every other entry stays as the
 *                  user left it. Used by init/update in a user's project.
 * Existing values (including hand-set deny/ask) are always kept. Keys with `*`
 * are patterns and are never touched. Only an existing file is edited.
 * @returns {{file:string, exists:boolean, changed:boolean, added:string[], removed:string[]}}
 */
function syncOpencodeSkills(file, { skillsDir, catalog, lock, mode = 'full', write = true } = {}) {
  if (!fs.existsSync(file)) return { file, exists: false, changed: false, added: [], removed: [] };
  const text = fs.readFileSync(file, 'utf8');
  const json = JSON.parse(text);
  const current = (json.permission && json.permission.skill) || {};
  const onDisk = skillFolders(skillsDir);
  const externalInstalled = new Set(Object.keys((lock && lock.skills) || {}));
  const catalogNames = new Set(Object.keys((catalog && catalog.skills) || {}));
  // An external skill is never `allow` by default, whatever its catalog entry says.
  const defaultFor = (name) => (externalInstalled.has(name) ? ((catalog.skills[name] && catalog.skills[name].opencode) === 'deny' ? 'deny' : 'ask') : 'allow');

  const next = {};
  const added = [];
  const removed = [];

  if (mode === 'full') {
    for (const [k, v] of Object.entries(current)) if (k.includes('*')) next[k] = v;
    for (const name of onDisk) {
      if (name in current) next[name] = current[name];
      else { next[name] = defaultFor(name); added.push(name); }
    }
    for (const k of Object.keys(current)) if (!k.includes('*') && !onDisk.includes(k)) removed.push(k);
  } else {
    Object.assign(next, current);
    for (const name of externalInstalled) {
      if (onDisk.includes(name) && !(name in next)) { next[name] = defaultFor(name); added.push(name); }
    }
    for (const k of Object.keys(current)) {
      if (catalogNames.has(k) && !externalInstalled.has(k) && !onDisk.includes(k)) { delete next[k]; removed.push(k); }
    }
  }

  const sameSet = (a, b) => {
    const ak = Object.keys(a).sort();
    const bk = Object.keys(b).sort();
    return ak.length === bk.length && ak.every((k, i) => k === bk[i] && a[k] === b[k]);
  };
  const changed = !sameSet(current, next);
  if (changed && write) {
    const finalSkill = mode === 'full'
      ? Object.fromEntries(Object.entries(next).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : next;
    const patched = replaceSkillBlock(text, finalSkill);
    if (patched !== null) {
      fs.writeFileSync(file, patched);
    } else {
      json.permission = json.permission || {};
      json.permission.skill = finalSkill;
      fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
    }
  }
  return { file, exists: true, changed, added, removed };
}

/** Persona names (file stems in .agents/agents/). */
function agentNamesIn(agentsDir) {
  const dir = path.join(agentsDir, 'agents');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')).sort();
}

module.exports = {
  agentNamesIn,
  LOCK_NAME,
  CATALOG_REL,
  LIMITS,
  sha256,
  parseSource,
  safeRelPath,
  validateCatalog,
  loadCatalog,
  lockPath,
  readLock,
  writeLock,
  lockProtectedPaths,
  recoverAll,
  parseTarGz,
  selectFiles,
  hashTree,
  httpsGet,
  fetchTarball,
  installOne,
  installSelected,
  choices,
  parseSelection,
  promptSelection,
  skillFolders,
  syncOpencodeSkills,
};
