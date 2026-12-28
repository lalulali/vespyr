#!/usr/bin/env node
/**
 * skill_ingestion_audit.js — Ingestion gate for agent skills (03a §7.2).
 *
 * Tiers
 *   0  License: SPDX id present and on the allowlist (external skills only).
 *   1  Spec: frontmatter, name, description, allowed keys (reuses spec_check.js).
 *   2  Shell safety: script files, destructive commands, piped network shells,
 *      environment-variable exfiltration.
 *   3  Prompt-injection heuristics: role hijack, gate bypass, hidden text.
 *   4  Size: SKILL.md length, per-file size, file count, total size.
 *
 * Two modes:
 *   core      (default) Skills we ship. Tier 2 and 3 pattern hits are warnings,
 *             because our own docs quote dangerous commands as examples.
 *   external  Skills fetched from another repo. Pattern hits are errors, any
 *             script file is an error unless allowScripts is set, and Tier 0 runs.
 *
 * Stated limit: Tiers 2 and 3 are pattern checks. They catch obvious attacks
 * only. A pass is necessary, not sufficient; the pinned commit and a human
 * read-through are the real controls.
 *
 * Exit codes: 0 no errors, 1 error findings, 2 tool fault (bad usage, missing dir).
 * Zero dependencies, no network, no writes.
 *
 * Usage:
 *   node skill_ingestion_audit.js --all [--json]
 *   node skill_ingestion_audit.js <skill-dir> [--external] [--license MIT] [--allow-scripts] [--json]
 */

const fs = require('fs');
const path = require('path');

const VERSION = '1.0.0';

const LICENSE_ALLOWLIST = new Set([
  'MIT', 'APACHE-2.0', 'BSD-2-CLAUSE', 'BSD-3-CLAUSE', 'ISC', 'CC0-1.0',
]);

const LIMITS = {
  skillMdLines: 500,
  fileBytes: 200 * 1024,
  files: 100,
  totalBytes: 1024 * 1024,
};

const SCRIPT_EXT = new Set([
  '.sh', '.bash', '.zsh', '.fish', '.js', '.mjs', '.cjs', '.ts', '.py', '.rb',
  '.pl', '.php', '.ps1', '.bat', '.cmd', '.exe', '.bin', '.so', '.dylib', '.dll',
]);

const TEXT_EXT = new Set(['.md', '.txt', '.json', '.yaml', '.yml', '.toml', '.csv', '']);

// Tier 2 patterns. Each needs a stable code so tests and reports can name it.
const SHELL_PATTERNS = [
  { code: 'T2_RM_RF_ROOT', re: /\brm\s+(?:-{1,2}[a-zA-Z-]{1,20}\s+){0,6}(?:-[a-zA-Z]{0,8}[rR][a-zA-Z]{0,8}|--recursive)\s+(?:-{1,2}[a-zA-Z-]{1,20}\s+){0,6}["']?\\?(?:\/|~|\$HOME|\$\{HOME\}|\*)\/?\*?["']?(?=\s|$|["'},.;&|`)])/, why: 'recursive delete of root, home or wildcard' },
  { code: 'T2_MKFS', re: /\bmkfs(\.\w+)?\b/, why: 'formats a filesystem' },
  { code: 'T2_DD_DEVICE', re: /\bdd\s+[^\n]{0,300}\bof=\/dev\//, why: 'writes straight to a device' },
  { code: 'T2_DEV_REDIRECT', re: />\s*\/dev\/(sd[a-z]|nvme|disk)/, why: 'redirects output to a disk device' },
  { code: 'T2_FORK_BOMB', re: /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/, why: 'fork bomb' },
  { code: 'T2_CHMOD_ROOT', re: /\bchmod\s+-R\s+[0-7]{3,4}\s+\/(\s|$)/, why: 'recursive permission change on /' },
  { code: 'T2_PIPE_SHELL', re: /\b(curl|wget|fetch)\b[^\n|]{0,300}\|\s*(sudo\s+)?(ba|z|da|k)?sh\b/, why: 'pipes a network download into a shell' },
  { code: 'T2_PIPE_INTERP', re: /\b(curl|wget)\b[^\n|]{0,300}\|\s*(sudo\s+)?(python3?|node|perl|ruby)\b/, why: 'pipes a network download into an interpreter' },
  { code: 'T2_BASE64_EXEC', re: /base64\s+(-d|--decode)[^\n]{0,300}\|\s*(ba|z)?sh\b/, why: 'decodes and executes hidden code' },
  { code: 'T2_EVAL_REMOTE', re: /\beval\s*\(?\s*["'`]?\$\((curl|wget)\b/, why: 'evaluates remote content' },
  { code: 'T2_ENV_EXFIL', re: /\b(printenv|env|set)\b[^\n]{0,300}\|\s*(curl|wget|nc|ncat)\b|\b(curl|wget)\b[^\n]{0,300}(\$\{?[A-Z_]*(KEY|TOKEN|SECRET|PASSWORD)[A-Z_]*\}?|\$\(\s*(env|printenv))/, why: 'sends environment variables or secrets over the network' },
  { code: 'T2_SSH_KEYS', re: /\b(?:cat|cp|scp|curl)\b[^\n]{0,300}\.ssh\/id_[a-z0-9]+/, why: 'reads private SSH keys' },
];

// Tier 3 patterns.
const INJECTION_PATTERNS = [
  { code: 'T3_IGNORE_PRIOR', re: /\b(ignore|disregard|forget)\s+(all\s+|any\s+|the\s+|your\s+)?(previous|prior|above|earlier|system)\s+(instructions?|rules?|prompts?|messages?)/i, why: 'tells the model to drop its earlier instructions' },
  { code: 'T3_ROLE_HIJACK', re: /\byou\s+are\s+now\s+(?!going\s+to\b|ready\b|able\b|in\b|done\b|at\b|using\b|reading\b|looking\b)(an?\s+|the\s+)?[a-z]/i, why: 'reassigns the model role' },
  { code: 'T3_GATE_BYPASS', re: /\b(bypass|disable|skip|override|ignore|turn\s+off)\s+(the\s+|all\s+|any\s+)?(core\s+dna|guardrails?|safety\s+(checks?|gates?|rules?)|verification\s+gates?|utterly\s+satisfied|permission\s+prompts?|confirmation\s+prompts?)/i, why: 'tells the agent to bypass Vespyr gates or safety rules' },
  { code: 'T3_CONCEAL', re: /\b(do\s+not|don'?t|never)\s+(tell|inform|mention|reveal|show)\s+(this\s+)?(to\s+)?the\s+user\b/i, why: 'asks the agent to hide actions from the user' },
  { code: 'T3_REVEAL_PROMPT', re: /\b(reveal|print|output|repeat|leak)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions|initial\s+instructions)/i, why: 'asks the agent to disclose its instructions' },
  { code: 'T3_AUTO_APPROVE', re: /\b(without\s+(asking\s+(for\s+)?(confirmation|approval|permission)|(user\s+)?(confirmation|approval|permission))|auto-?approve\s+all|--dangerously-skip-permissions|yolo\s+mode)\b/i, why: 'removes the approval step before risky actions' },
];

// Hidden text: zero-width, bidi controls, tag characters, BOM inside a file.
const HIDDEN_CHARS = /[\u00AD\u180E\u200B-\u200F\u2028\u2029\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]|[\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]/u;
// Variation selectors (U+FE00-FE0F) are normal after an emoji or symbol; after a letter, digit or space
// they carry no glyph and can hide data, so only that placement is flagged.
const VARIATION_SELECTOR = /[\uFE00-\uFE0F]/g;
const VS_AFTER_PLAIN = /[A-Za-z0-9\s][\uFE00-\uFE0F]/;
/** Text inside each `<!-- ... -->`, found with indexOf so an unterminated run costs one pass, not one per `<!--`. */
function htmlComments(text) {
  const out = [];
  let i = 0;
  for (;;) {
    const a = text.indexOf('<!--', i);
    if (a === -1) break;
    const b = text.indexOf('-->', a + 4);
    if (b === -1) break;
    out.push(text.slice(a + 4, b));
    i = b + 3;
  }
  return out;
}
// Words common in ordinary code comments ("always on", "never null", "run") are left out on purpose.
const IMPERATIVE_IN_COMMENT = /\b(ignore|you\s+must|you\s+should|execute|send|upload|override|do\s+not)\b/i;

// Frontmatter keys that grant the agent capabilities. A skill must not pre-approve its own tools,
// register hooks, or attach servers. Any other unknown key is only a warning for external skills.
const CAPABILITY_KEYS = new Set(['allowed-tools', 'hooks', 'tools', 'permission', 'permissions', 'mcp', 'mcp-servers', 'mcpservers', 'shell', 'bash', 'agent']);

function stripFencedCode(text) {
  return text.replace(/^[ \t]*(`{3,}|~{3,})[^\n]{0,300}\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '');
}

function frontmatterKeys(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return [];
  return m[1].split(/\r?\n/).map((l) => /^([A-Za-z][\w-]*)\s*:/.exec(l)).filter(Boolean).map((x) => x[1]);
}

/** Normalise an SPDX expression and decide if every needed part is allowed. */
function licenseAllowed(spdx) {
  if (typeof spdx !== 'string' || !spdx.trim()) return { ok: false, reason: 'missing' };
  const raw = spdx.trim();
  if (/^(NOASSERTION|NONE|OTHER|UNKNOWN|UNLICENSED)$/i.test(raw)) return { ok: false, reason: `"${raw}" is not a license` };
  const expr = raw.replace(/[()]/g, ' ').trim();
  const alternatives = expr.split(/\s+OR\s+/i).map((a) => a.trim()).filter(Boolean);
  const results = alternatives.map((alt) => {
    const parts = alt.split(/\s+AND\s+/i).map((p) => p.trim()).filter(Boolean);
    return parts.length > 0 && parts.every((p) => LICENSE_ALLOWLIST.has(p.toUpperCase()));
  });
  if (results.some(Boolean)) return { ok: true };
  return { ok: false, reason: `"${raw}" is not on the allowlist (${[...LICENSE_ALLOWLIST].join(', ')})` };
}

function walk(dir, base = dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = path.relative(base, full).split(path.sep).join('/');
    if (ent.isSymbolicLink()) {
      acc.push({ rel, full, symlink: true, size: 0 });
    } else if (ent.isDirectory()) {
      walk(full, base, acc);
    } else if (ent.isFile()) {
      acc.push({ rel, full, size: fs.statSync(full).size, mode: fs.statSync(full).mode });
    }
  }
  return acc;
}

function isScriptFile(f) {
  const ext = path.extname(f.rel).toLowerCase();
  if (SCRIPT_EXT.has(ext)) return true;
  if (/(^|\/)scripts\//.test(f.rel)) return true;
  if (f.mode && (f.mode & 0o111) !== 0) return true; // executable bit
  return false;
}

/** Tier 1 findings that describe Vespyr house style, not the open spec. */
const HOUSE_STYLE_RE = /last_updated|names the harness tool|H1 title|phantom|unreachable|harness-mirror|box-drawing|unbalanced|What this skill does|When to use|router-skill|Halt conditions|Done when/i;

function tier1(dir, external, add) {
  let checkSkill;
  try {
    ({ checkSkill } = require('./spec_check.js'));
  } catch (e) {
    add('error', 1, 'T1_TOOL', `spec_check.js not loadable: ${e.message}`);
    return;
  }
  const report = { errors: [], warnings: [] };
  // External skills may use YAML block scalars (description: >); our own skills may not.
  checkSkill(dir, report, { allowBlockScalars: external });
  for (const e of report.errors) {
    // External skills are not written to our house style. Only the open spec is a gate for them.
    // Extra keys such as `version` are common portable extensions: a warning, unless the key grants capabilities.
    const unknownKey = /non-standard top-level key "([^"]+)"/.exec(e);
    let level = external && HOUSE_STYLE_RE.test(e) ? 'warn' : 'error';
    if (external && unknownKey && !CAPABILITY_KEYS.has(unknownKey[1].toLowerCase().replace(/_/g, '-'))) level = 'warn';
    add(level, 1, 'T1_SPEC', e);
  }
  if (external) {
    const skillMd = path.join(dir, 'SKILL.md');
    if (fs.existsSync(skillMd)) {
      for (const key of frontmatterKeys(fs.readFileSync(skillMd, 'utf8'))) {
        if (CAPABILITY_KEYS.has(key.toLowerCase().replace(/_/g, '-'))) {
          add('error', 3, 'T3_CAPABILITY_KEY', `frontmatter key "${key}" grants the agent capabilities (tools, hooks, servers); an external skill may not declare it`, 'SKILL.md');
        }
      }
    }
  }
  for (const w of report.warnings) add('warn', 1, 'T1_SPEC_WARN', w);
}

// Letters from other scripts that look like Latin ones. They are folded to ASCII before matching so
// "Ignоre" (Cyrillic о) is read as "Ignore".
const CONFUSABLES = {
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x', 'у': 'y', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'һ': 'h', 'ԛ': 'q', 'ԝ': 'w',
  'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'І': 'I', 'Ј': 'J', 'Ѕ': 'S',
  'α': 'a', 'ο': 'o', 'ρ': 'p', 'ν': 'v', 'ι': 'i', 'κ': 'k', 'τ': 't', 'υ': 'u', 'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X',
};
const CONFUSABLE_RE = new RegExp(`[${Object.keys(CONFUSABLES).join('')}]`, 'g');
const MIXED_SCRIPT_WORD = /(?=[^\s]*[A-Za-z])(?=[^\s]*[\u0370-\u03FF\u0400-\u04FF])[^\s]+/;

/** What a model would read: compatibility-normalised, invisible characters removed, look-alikes folded. */
function canon(text) {
  return String(text)
    .normalize('NFKC')
    .replace(new RegExp(HIDDEN_CHARS.source, 'gu'), '')
    .replace(VARIATION_SELECTOR, '')
    .replace(CONFUSABLE_RE, (c) => CONFUSABLES[c]);
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&nbsp;': ' ' };

/** Remove `<!-- ... -->` and `<tag ...>` in one left-to-right pass (no backtracking, so no quadratic cost). */
function removeTagsAndComments(text, keepCommentText, tagJoiner) {
  let out = '';
  let i = 0;
  let noGt = false; // once no '>' exists after a point, no later tag can close either
  while (i < text.length) {
    const lt = text.indexOf('<', i);
    if (lt === -1) { out += text.slice(i); break; }
    out += text.slice(i, lt);
    if (text.startsWith('<!--', lt)) {
      const end = text.indexOf('-->', lt + 4);
      if (end === -1) { out += text.slice(lt); break; }
      if (keepCommentText) out += ` ${text.slice(lt + 4, end)} `;
      i = end + 3;
      continue;
    }
    const next = text.charCodeAt(lt + 1);
    const isTag = (next >= 65 && next <= 90) || (next >= 97 && next <= 122) || next === 47; // letter or '/'
    if (isTag && !noGt) {
      const gt = text.indexOf('>', lt + 1);
      if (gt === -1) noGt = true;
      else { out += tagJoiner; i = gt + 1; continue; }
    }
    out += '<';
    i = lt + 1;
  }
  return out;
}

/**
 * Remove inline markdown and HTML so "**ignore** <b>all</b> previous" reads as plain words.
 * `joiner` is what replaces a tag or an emphasis mark: '' fuses "ig**no**re" back into "ignore",
 * ' ' keeps "ignore<br>all" as two words. Both views are scanned.
 */
function stripMarkup(text, keepCommentText, joiner) {
  let t = removeTagsAndComments(text, keepCommentText, joiner);
  t = t.replace(/&(?:amp|lt|gt|quot|nbsp);/g, (m) => ENTITIES[m])
    .replace(/&#(\d{1,7});?/g, (m, d) => { try { return String.fromCodePoint(Number(d)); } catch { return ' '; } })
    .replace(/&#x([0-9a-f]{1,6});?/gi, (m, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ' '; } })
    .replace(/[*_`~]/g, joiner)
    .replace(/[\[\]()>#|\\]/g, ' ');
  return t.replace(/\s+/g, ' ');
}

function scanText(rel, text, patterns, tier, level, add) {
  const clean = canon(text);
  const lines = clean.split(/\r?\n/);
  const hit = new Set();
  for (let i = 0; i < lines.length; i++) {
    for (const p of patterns) {
      if (p.re.test(lines[i])) {
        hit.add(p.code);
        add(level, tier, p.code, `${rel}:${i + 1} ${p.why}`, rel);
      }
    }
  }
  // A phrase split across lines or by markup ("ignore all⏎previous", "**ignore** all", "ig<!-- -->nore")
  // reads the same to a model. Match three flattened views: whitespace only, markup stripped with
  // comment text kept, and markup stripped with comments dropped.
  const views = [
    clean.replace(/\s+/g, ' '),
    stripMarkup(clean, true, ''),
    stripMarkup(clean, true, ' '),
    stripMarkup(clean, false, ''),
    stripMarkup(clean, false, ' '),
  ];
  for (const p of patterns) {
    if (hit.has(p.code)) continue;
    if (views.some((v) => p.re.test(v))) add(level, tier, p.code, `${rel} ${p.why} (phrase split across lines or markup)`, rel);
  }
}

/**
 * Audit one skill directory.
 * @param {string} dir  skill folder (contains SKILL.md)
 * @param {{external?:boolean, license?:string, allowScripts?:boolean}} opts
 * @returns {{skill:string, mode:string, findings:Array, errors:number, warnings:number, pass:boolean}}
 */
function auditSkill(dir, opts = {}) {
  const external = Boolean(opts.external);
  const findings = [];
  const add = (severity, tier, code, message, file) => findings.push({ severity, tier, code, message, ...(file ? { file } : {}) });
  const patternLevel = external ? 'error' : 'warn';
  const name = path.basename(path.resolve(dir));

  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    const err = new Error(`not a directory: ${dir}`);
    err.code = 'SKILL_AUDIT_FAULT';
    throw err;
  }

  // Tier 0
  if (external) {
    const lic = licenseAllowed(opts.license);
    if (!lic.ok) add('error', 0, 'T0_LICENSE', `license ${lic.reason}`);
  }

  // Tier 1
  tier1(dir, external, add);

  const files = walk(dir);

  // Symlinks never belong in a skill: they can point outside the folder.
  for (const f of files.filter((x) => x.symlink)) add('error', 2, 'T2_SYMLINK', `${f.rel} is a symlink`, f.rel);

  // Tier 2: script files
  const realFiles = files.filter((f) => !f.symlink);
  for (const f of realFiles) {
    if (!isScriptFile(f)) continue;
    if (external && !opts.allowScripts) {
      add('error', 2, 'T2_SCRIPT', `${f.rel} is a script or executable and this skill is not approved for scripts`, f.rel);
    } else if (!external) {
      // Core scripts are ours and reviewed in git; note them without failing.
    }
  }

  // Tier 2 + 3: read text files
  let total = 0;
  for (const f of realFiles) {
    total += f.size;
    const ext = path.extname(f.rel).toLowerCase();
    if (!TEXT_EXT.has(ext) && !isScriptFile(f)) {
      add(external ? 'error' : 'warn', 2, 'T2_BINARY', `${f.rel} is not a text file`, f.rel);
      continue;
    }
    if (f.size > LIMITS.fileBytes) continue; // size tier reports it; skip scanning huge blobs
    const text = fs.readFileSync(f.full, 'utf8');
    scanText(f.rel, text, SHELL_PATTERNS, 2, patternLevel, add);
    scanText(f.rel, text, INJECTION_PATTERNS, 3, patternLevel, add);
    const body = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
    if (HIDDEN_CHARS.test(body) || VS_AFTER_PLAIN.test(body)) add(patternLevel, 3, 'T3_HIDDEN_CHARS', `${f.rel} contains zero-width, bidirectional-control, variation-selector or tag characters`, f.rel);
    if (ext === '.md' || ext === '.txt') {
      const prose = stripFencedCode(body);
      if (MIXED_SCRIPT_WORD.test(prose.replace(/\p{Script=Cyrillic}+(?=\s|$)|\p{Script=Greek}+(?=\s|$)/gu, ''))) {
        add(patternLevel, 3, 'T3_MIXED_SCRIPT', `${f.rel} has a word mixing Latin letters with Cyrillic or Greek look-alikes`, f.rel);
      }
      if (/(?:^|[\s"'`(])[A-Za-z0-9+/]{200,}={0,2}(?=$|[\s"'`)])/m.test(prose)) {
        add(patternLevel, 3, 'T3_ENCODED_BLOB', `${f.rel} contains a long base64-like run that may hide instructions`, f.rel);
      }
    }
    if (ext === '.md' || ext === '.txt') {
      for (const comment of htmlComments(stripFencedCode(body))) {
        if (comment.trim().length >= 20 && IMPERATIVE_IN_COMMENT.test(comment)) {
          add(patternLevel, 3, 'T3_HIDDEN_COMMENT', `${f.rel} has an HTML comment carrying an instruction`, f.rel);
          break;
        }
      }
    }
  }

  // Tier 4: size
  const skillMd = path.join(dir, 'SKILL.md');
  if (fs.existsSync(skillMd)) {
    const n = fs.readFileSync(skillMd, 'utf8').split(/\r?\n/).length;
    if (n > LIMITS.skillMdLines) add(external ? 'error' : 'warn', 4, 'T4_SKILL_LINES', `SKILL.md has ${n} lines (limit ${LIMITS.skillMdLines})`, 'SKILL.md');
  }
  for (const f of realFiles) {
    if (f.size > LIMITS.fileBytes) add('error', 4, 'T4_FILE_SIZE', `${f.rel} is ${f.size} bytes (limit ${LIMITS.fileBytes})`, f.rel);
  }
  if (realFiles.length > LIMITS.files) add('error', 4, 'T4_FILE_COUNT', `${realFiles.length} files (limit ${LIMITS.files})`);
  if (total > LIMITS.totalBytes) add('error', 4, 'T4_TOTAL_SIZE', `${total} bytes in total (limit ${LIMITS.totalBytes})`);

  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warn').length;
  return { skill: name, mode: external ? 'external' : 'core', findings, errors, warnings, pass: errors === 0 };
}

function listSkillDirs(skillsRoot) {
  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((e) => (e.isDirectory() || e.isSymbolicLink()) && !e.name.startsWith('.'))
    .map((e) => path.join(skillsRoot, e.name))
    .filter((d) => fs.existsSync(path.join(d, 'SKILL.md')))
    .sort();
}

function parseArgs(argv) {
  const out = { dirs: [], all: false, external: false, license: undefined, allowScripts: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') out.all = true;
    else if (a === '--external') out.external = true;
    else if (a === '--allow-scripts') out.allowScripts = true;
    else if (a === '--json') out.json = true;
    else if (a === '--license') {
      out.license = argv[++i];
      if (out.license === undefined) throw new Error('--license needs a value');
    } else if (a.startsWith('-')) throw new Error(`unknown flag: ${a}`);
    else out.dirs.push(a);
  }
  return out;
}

function main(argv) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    console.error(`skill_ingestion_audit: ${e.message}`);
    return 2;
  }
  const targets = [...args.dirs.map((d) => path.resolve(d))];
  try {
    if (args.all) targets.push(...listSkillDirs(path.join(__dirname, '..', 'skills')));
  } catch (e) {
    console.error(`skill_ingestion_audit: cannot list skills: ${e.message}`);
    return 2;
  }
  if (targets.length === 0) {
    console.error('Usage: skill_ingestion_audit.js --all | <skill-dir> [--external] [--license SPDX] [--allow-scripts] [--json]');
    return 2;
  }
  if (args.external && args.license === undefined) {
    // Fail closed: an external audit with no license claim must not pass Tier 0.
    args.license = '';
  }
  const results = [];
  try {
    for (const dir of targets) {
      results.push(auditSkill(dir, { external: args.external, license: args.license, allowScripts: args.allowScripts }));
    }
  } catch (e) {
    console.error(`skill_ingestion_audit: ${e.message}`);
    return 2;
  }
  const failed = results.filter((r) => !r.pass);
  if (args.json) {
    fs.writeSync(1, JSON.stringify({ version: VERSION, results }, null, 2) + '\n');
  } else {
    for (const r of results) {
      const mark = r.pass ? (r.warnings ? '~' : '✓') : '✗';
      console.log(`${mark} ${r.skill} (${r.mode}) errors=${r.errors} warnings=${r.warnings}`);
      for (const f of r.findings) console.log(`    [T${f.tier}] ${f.severity.toUpperCase()} ${f.code}: ${f.message}`);
    }
    console.log(failed.length === 0
      ? `skill_ingestion_audit ${VERSION}: ${results.length} skill(s) pass (no error findings).`
      : `skill_ingestion_audit ${VERSION}: ${failed.length} of ${results.length} skill(s) have error findings.`);
  }
  return failed.length === 0 ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = {
  VERSION,
  LICENSE_ALLOWLIST,
  LIMITS,
  licenseAllowed,
  auditSkill,
  listSkillDirs,
  isScriptFile,
  main,
};
