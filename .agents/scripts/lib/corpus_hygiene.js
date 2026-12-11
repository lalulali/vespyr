#!/usr/bin/env node
/**
 * corpus_hygiene.js — Legacy-pattern & internal-plan corpus hygiene check.
 *
 * Scans active .agents/ files (skills, agents, references, templates, GUARDRAILS.md)
 * against .agents/scripts/lib/banned_legacy_patterns.json so retired conventions and
 * internal development-plan/task IDs do not ship to end users or confuse agents.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_RULES = path.join(__dirname, 'banned_legacy_patterns.json');
const TEXT_EXT_RE = /\.(md|js|mjs|ts|json|yaml|yml|txt|canonical)$/i;

function walkFiles(dirOrFile, out = []) {
  if (!fs.existsSync(dirOrFile)) return out;
  const st = fs.statSync(dirOrFile);
  if (st.isFile()) {
    if (TEXT_EXT_RE.test(path.basename(dirOrFile))) out.push(dirOrFile);
    return out;
  }
  for (const ent of fs.readdirSync(dirOrFile, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === '.DS_Store') continue;
    const full = path.join(dirOrFile, ent.name);
    if (ent.isDirectory()) walkFiles(full, out);
    else if (ent.isFile() && TEXT_EXT_RE.test(ent.name)) out.push(full);
  }
  return out;
}

function checkCorpusHygiene(root = process.cwd(), rulesPath = DEFAULT_RULES) {
  const resolvedRoot = path.resolve(root);
  const spec = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
  const scopes = Array.isArray(spec.default_scopes) ? spec.default_scopes : [];
  const rules = (spec.rules || []).map((r) => ({
    id: r.id,
    re: new RegExp(r.pattern, r.flags || ''),
    stripRe: r.strip_before_match ? new RegExp(r.strip_before_match, 'gi') : null,
    allowRe: r.allow_line_regex ? new RegExp(r.allow_line_regex, 'i') : null,
    message: r.message,
    scopes: Array.isArray(r.scopes) ? r.scopes : scopes,
  }));

  const filesByScope = new Map();
  for (const sc of new Set(rules.flatMap((r) => r.scopes))) {
    filesByScope.set(sc, walkFiles(path.join(resolvedRoot, sc)).sort());
  }

  const scannedSet = new Set();
  const violations = [];

  for (const rule of rules) {
    for (const sc of rule.scopes) {
      for (const filePath of filesByScope.get(sc) || []) {
        scannedSet.add(filePath);
        const rel = path.relative(resolvedRoot, filePath).split(path.sep).join('/');
        const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const candidate = rule.stripRe ? line.replace(rule.stripRe, '') : line;
          if (!rule.re.test(candidate)) continue;
          if (rule.allowRe && rule.allowRe.test(line)) continue;
          violations.push({
            rule: rule.id,
            file: rel,
            line: i + 1,
            message: rule.message,
            snippet: line.trim().slice(0, 120),
          });
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    scanned: scannedSet.size,
    violations,
  };
}

function main() {
  const args = process.argv.slice(2);
  let root = process.cwd();
  let json = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
    else if (args[i] === '--json') json = true;
  }
  const result = checkCorpusHygiene(root);
  if (json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(`✓ corpus hygiene OK (${result.scanned} active files scanned, 0 legacy violations)`);
  } else {
    console.error(`✗ corpus hygiene FAILED (${result.violations.length} violation(s)):`);
    for (const v of result.violations) {
      console.error(`  - [${v.rule}] ${v.file}:${v.line} — ${v.message}`);
    }
  }
  process.exit(result.ok ? 0 : 1);
}

if (require.main === module) main();

module.exports = { checkCorpusHygiene, DEFAULT_RULES };
