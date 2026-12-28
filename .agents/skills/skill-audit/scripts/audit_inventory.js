#!/usr/bin/env node
/**
 * audit_inventory.js — Deterministic inventory and defect check for S01 skill-audit.
 *
 * Input: explicit paths (--agents <dir> --skills <dir>, or --root <agents-dir>).
 * No network, no installs, no writes.
 *
 * Exit codes:
 *   0  no findings
 *   1  one or more findings
 *   2  check could not run (bad arguments, missing directory, unreadable file)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'do', 'for', 'from', 'if',
  'in', 'into', 'is', 'it', 'its', 'not', 'of', 'on', 'or', 'that', 'the',
  'their', 'them', 'this', 'to', 'use', 'when', 'with', 'you', 'your', 'user',
  'asks', 'asked', 'instead', 'skill', 'skills',
]);

const BOUNDARY_RE = /\b(do\s+not\s+use|don't\s+use|not\s+for|not\s+to\s+be\s+used)\b/i;
const PROCEDURE_HEADING_RE = /^#{2,3}\s+(workflow|procedure|how\s+to|process|step-by-step|steps|runbook|playbook|checklist)\b/i;
const STEP_LINE_RE = /^(?:#{2,4}\s+step\s+\d+|\d+\.\s+\*\*|-\s+\[\s\]\s+)/i;

function parseArgs(argv) {
  const opts = { agents: null, skills: null, root: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--agents' && argv[i + 1]) opts.agents = argv[++i];
    else if (a === '--skills' && argv[i + 1]) opts.skills = argv[++i];
    else if (a === '--root' && argv[i + 1]) opts.root = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (opts.root) {
    if (!opts.agents) opts.agents = path.join(opts.root, 'agents');
    if (!opts.skills) opts.skills = path.join(opts.root, 'skills');
  }
  if (!opts.agents || !opts.skills) {
    throw new Error('Explicit paths required: --agents <dir> --skills <dir> (or --root <dir>)');
  }
  return opts;
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    fm[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return fm;
}

function lastChanged(filePath) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', filePath], {
      cwd: path.dirname(filePath),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) return out;
  } catch {
    // Fall through to filesystem mtime when outside a git repo.
  }
  return fs.statSync(filePath).mtime.toISOString().slice(0, 10);
}

function tokenizeTrigger(desc) {
  // Focus on trigger/purpose text before any "Do not use" boundary clause.
  const primary = String(desc || '').split(/\b(?:do\s+not\s+use|don't\s+use)\b/i)[0];
  const tokens = primary
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  return new Set(tokens);
}

function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return { score: 0, shared: [] };
  const shared = [];
  for (const t of setA) if (setB.has(t)) shared.push(t);
  const union = setA.size + setB.size - shared.length;
  return { score: union === 0 ? 0 : shared.length / union, shared: shared.sort() };
}

function inspectPersona(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const lines = text.split(/\r?\n/);
  const fm = parseFrontmatter(text);
  const name = fm.name || path.basename(filePath, '.md');
  const procedureHits = [];
  let inCode = false;
  let consecutiveSteps = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (PROCEDURE_HEADING_RE.test(line)) {
      procedureHits.push({ line: i + 1, heading: line.trim() });
    } else if (STEP_LINE_RE.test(line)) {
      consecutiveSteps++;
      if (consecutiveSteps === 3) {
        procedureHits.push({ line: i - 1, heading: `step sequence near line ${i + 1}` });
      }
    } else if (line.trim() === '') {
      // Allow blank lines inside a numbered list.
    } else {
      consecutiveSteps = 0;
    }
  }

  return {
    name,
    file: filePath,
    description: fm.description || '',
    lineCount: lines.length,
    lastChanged: lastChanged(filePath),
    procedureHits,
    text,
  };
}

function hasFixtures(skillDir) {
  const dir = path.join(skillDir, 'fixtures');
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return false;
  const entries = fs.readdirSync(dir).filter((e) => !e.startsWith('.'));
  return entries.length > 0;
}

function inspectSkill(skillDir) {
  const skillMd = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillMd)) {
    return {
      name: path.basename(skillDir),
      file: skillMd,
      missingSkillMd: true,
      description: '',
      lineCount: 0,
      lastChanged: null,
      hasFixtures: hasFixtures(skillDir),
      hasBoundarySentence: false,
      tokens: new Set(),
    };
  }
  const text = fs.readFileSync(skillMd, 'utf8');
  const lines = text.split(/\r?\n/);
  const fm = parseFrontmatter(text);
  const description = fm.description || '';
  return {
    name: fm.name || path.basename(skillDir),
    file: skillMd,
    missingSkillMd: false,
    description,
    lineCount: lines.length,
    lastChanged: lastChanged(skillMd),
    hasFixtures: hasFixtures(skillDir),
    hasBoundarySentence: BOUNDARY_RE.test(description),
    tokens: tokenizeTrigger(description),
  };
}

function runAudit(opts) {
  const agentsDir = path.resolve(opts.agents);
  const skillsDir = path.resolve(opts.skills);
  if (!fs.existsSync(agentsDir) || !fs.statSync(agentsDir).isDirectory()) {
    throw new Error(`Agents directory not found: ${agentsDir}`);
  }
  if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) {
    throw new Error(`Skills directory not found: ${skillsDir}`);
  }

  const personaFiles = fs.readdirSync(agentsDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => path.join(agentsDir, f));
  const skillDirs = fs.readdirSync(skillsDir)
    .map((d) => path.join(skillsDir, d))
    .filter((d) => fs.statSync(d).isDirectory())
    .sort();

  const personas = personaFiles.map(inspectPersona);
  const skills = skillDirs.map(inspectSkill);
  const findings = [];

  for (const p of personas) {
    for (const hit of p.procedureHits) {
      findings.push({
        file: p.file,
        line: hit.line,
        ruleId: 'PROCEDURE_IN_PERSONA',
        message: `Persona "${p.name}" may contain a reusable procedure (${hit.heading}); review whether it belongs in a skill.`,
      });
    }
  }

  for (const s of skills) {
    if (s.missingSkillMd) {
      findings.push({
        file: s.file,
        line: 1,
        ruleId: 'MISSING_SKILL_MD',
        message: `Skill directory "${s.name}" is missing SKILL.md.`,
      });
      continue;
    }
    if (!s.hasBoundarySentence) {
      findings.push({
        file: s.file,
        line: 1,
        ruleId: 'MISSING_BOUNDARY',
        message: `Skill "${s.name}" description has no boundary sentence ("Do not use for ...").`,
      });
    }
    if (!s.hasFixtures) {
      findings.push({
        file: s.file,
        line: 1,
        ruleId: 'MISSING_FIXTURE',
        message: `Skill "${s.name}" has no fixtures/ cases.`,
      });
    }
    const nameRe = new RegExp(`(?:/|\\b)${s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    const refs = personas.filter((p) => nameRe.test(p.text)).map((p) => p.name);
    s.personaRefs = refs;
    if (refs.length === 0) {
      findings.push({
        file: s.file,
        line: 1,
        ruleId: 'NO_PERSONA_REF',
        message: `Skill "${s.name}" is not referenced by any persona file.`,
      });
    }
  }

  const overlapCandidates = [];
  for (let i = 0; i < skills.length; i++) {
    for (let j = i + 1; j < skills.length; j++) {
      const a = skills[i];
      const b = skills[j];
      if (a.missingSkillMd || b.missingSkillMd) continue;
      const { score, shared } = jaccard(a.tokens, b.tokens);
      if (score >= 0.4 && shared.length >= 3) {
        overlapCandidates.push({ a: a.name, b: b.name, score: Number(score.toFixed(2)), shared });
        findings.push({
          file: a.file,
          line: 1,
          ruleId: 'ROUTING_OVERLAP_CANDIDATE',
          message: `Skills "${a.name}" and "${b.name}" share trigger terms (${shared.join(', ')}; Jaccard ${score.toFixed(2)}). Check whether both match one request.`,
        });
      }
    }
  }

  return {
    summary: {
      personaCount: personas.length,
      skillCount: skills.length,
      missingBoundaryCount: skills.filter((s) => !s.missingSkillMd && !s.hasBoundarySentence).length,
      missingFixtureCount: skills.filter((s) => !s.hasFixtures).length,
      procedureCandidateCount: findings.filter((f) => f.ruleId === 'PROCEDURE_IN_PERSONA').length,
      overlapCandidateCount: overlapCandidates.length,
      findingCount: findings.length,
    },
    personas: personas.map(({ text, ...rest }) => rest),
    skills: skills.map(({ tokens, ...rest }) => rest),
    overlapCandidates,
    findings,
  };
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`audit_inventory: ${e.message}`);
    return 2;
  }
  let result;
  try {
    result = runAudit(opts);
  } catch (e) {
    console.error(`audit_inventory: ${e.message}`);
    return 2;
  }
  if (opts.json) {
    fs.writeSync(1, JSON.stringify(result, null, 2) + '\n');
  } else {
    for (const f of result.findings) {
      console.log(`${f.file}:${f.line} [${f.ruleId}] ${f.message}`);
    }
    const s = result.summary;
    console.log(
      `audit_inventory: ${s.personaCount} persona(s), ${s.skillCount} skill(s), ${s.findingCount} finding(s) ` +
      `(missingBoundary=${s.missingBoundaryCount}, missingFixture=${s.missingFixtureCount}, ` +
      `procedure=${s.procedureCandidateCount}, overlap=${s.overlapCandidateCount})`,
    );
  }
  return result.findings.length === 0 ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { parseArgs, parseFrontmatter, tokenizeTrigger, jaccard, runAudit, main };
