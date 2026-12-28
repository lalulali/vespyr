#!/usr/bin/env node
/**
 * verify_skill_fixtures.js — Sample-input fixture runner for S02 verify-skill.
 *
 * Input: explicit skill path or name (--skill <path|name>) and optional --case <name>.
 * No scanning the whole repo by default. No network, no installs, no writes.
 *
 * Exit codes:
 *   0  all checks ran and passed
 *   1  one or more checks failed
 *   2  check could not run (missing skill/fixtures/expected.md, invalid checks.json, zero checks)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DEFAULT_SKILLS_ROOT = path.resolve(__dirname, '..', 'skills');

function parseArgs(argv) {
  const opts = { skill: null, caseName: null, outputFile: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--skill' && argv[i + 1]) opts.skill = argv[++i];
    else if (a === '--case' && argv[i + 1]) opts.caseName = argv[++i];
    else if (a === '--output' && argv[i + 1]) opts.outputFile = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.skill) {
    throw new Error('Explicit skill required: --skill <path-or-name> [--case <case>] [--output <file>] [--json]');
  }
  return opts;
}

function resolveSkillDir(skillArg) {
  const direct = path.resolve(skillArg);
  if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) return direct;
  const named = path.join(DEFAULT_SKILLS_ROOT, skillArg);
  if (fs.existsSync(named) && fs.statSync(named).isDirectory()) return named;
  throw new Error(`Skill directory not found: ${skillArg}`);
}

function getDotted(obj, dottedPath) {
  return dottedPath.split('.').reduce((acc, key) => (acc !== null && acc !== undefined ? acc[key] : undefined), obj);
}

function excerptAround(text, needle) {
  const str = String(text || '');
  if (!str) return '(empty output)';
  const idx = needle ? str.toLowerCase().indexOf(String(needle).toLowerCase()) : -1;
  if (idx >= 0) {
    const start = Math.max(0, idx - 60);
    const end = Math.min(str.length, idx + String(needle).length + 60);
    return str.slice(start, end).replace(/\r?\n/g, ' ');
  }
  return str.slice(0, 180).replace(/\r?\n/g, ' ');
}

function parseCommandSpec(spec, vars) {
  const sub = (s) => String(s)
    .replaceAll('{input}', vars.input)
    .replaceAll('{fixture}', vars.fixture)
    .replaceAll('{skill}', vars.skill);

  if (spec.cmd) {
    return {
      cmd: sub(spec.cmd),
      args: Array.isArray(spec.args) ? spec.args.map(sub) : [],
    };
  }
  if (typeof spec.command === 'string' && spec.command.trim()) {
    const parts = spec.command.trim().match(/(?:[^\s"]+|"[^"]*")+/g) || [];
    if (parts.length === 0) throw new Error('checks.json command is empty');
    return {
      cmd: sub(parts[0].replace(/^"|"$/g, '')),
      args: parts.slice(1).map((p) => sub(p.replace(/^"|"$/g, ''))),
    };
  }
  throw new Error('checks.json mode="command" requires cmd/args or command');
}

function runCase(skillDir, caseDir, opts) {
  const caseName = path.basename(caseDir);
  const expectedPath = path.join(caseDir, 'expected.md');
  const checksPath = path.join(caseDir, 'checks.json');
  const inputDir = path.join(caseDir, 'input');

  if (!fs.existsSync(expectedPath)) {
    throw new Error(`Fixture "${caseName}" missing expected.md at ${expectedPath}`);
  }
  if (!fs.existsSync(checksPath)) {
    throw new Error(`Fixture "${caseName}" missing checks.json at ${checksPath}`);
  }

  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(checksPath, 'utf8'));
  } catch (e) {
    throw new Error(`Fixture "${caseName}" has invalid checks.json: ${e.message}`);
  }

  const mode = spec.mode || 'output';
  const vars = { input: inputDir, fixture: caseDir, skill: skillDir };
  let outputText = '';
  let exitCode = null;
  const checks = [];

  if (mode === 'command') {
    const { cmd, args } = parseCommandSpec(spec, vars);
    const res = spawnSync(cmd, args, {
      encoding: 'utf8',
      timeout: Number(spec.timeoutMs || 30000),
    });
    if (res.error) {
      throw new Error(`Fixture "${caseName}" failed to spawn "${cmd}": ${res.error.message}`);
    }
    exitCode = res.status;
    outputText = `${res.stdout || ''}${res.stderr || ''}`;
    if (spec.expectedExitCode !== undefined) {
      const ok = exitCode === spec.expectedExitCode;
      checks.push({
        ruleId: 'EXIT_CODE',
        pass: ok,
        message: ok
          ? `exit code matched ${spec.expectedExitCode}`
          : `expected exit code ${spec.expectedExitCode}, got ${exitCode}`,
        excerpt: ok ? undefined : excerptAround(outputText, ''),
      });
    }
    if (spec.expectedJson && typeof spec.expectedJson === 'object') {
      let parsed = null;
      let parseErr = null;
      try {
        parsed = JSON.parse(res.stdout || '');
      } catch (e) {
        parseErr = e.message;
      }
      for (const [dotted, expected] of Object.entries(spec.expectedJson)) {
        if (parseErr) {
          checks.push({
            ruleId: `JSON:${dotted}`,
            pass: false,
            message: `stdout is not valid JSON (${parseErr})`,
            excerpt: excerptAround(res.stdout, ''),
          });
          continue;
        }
        const actual = getDotted(parsed, dotted);
        const ok = actual === expected;
        checks.push({
          ruleId: `JSON:${dotted}`,
          pass: ok,
          message: ok
            ? `${dotted} === ${JSON.stringify(expected)}`
            : `expected ${dotted} === ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
          excerpt: ok ? undefined : excerptAround(res.stdout, dotted.split('.').pop()),
        });
      }
    }
  } else if (mode === 'output') {
    const outPath = opts.outputFile
      ? path.resolve(opts.outputFile)
      : path.join(inputDir, spec.outputFile || 'output.md');
    if (!fs.existsSync(outPath)) {
      throw new Error(`Fixture "${caseName}" output file not found: ${outPath}`);
    }
    outputText = fs.readFileSync(outPath, 'utf8');
  } else {
    throw new Error(`Fixture "${caseName}" has unsupported mode "${mode}"`);
  }

  for (const needle of spec.mustContain || []) {
    const ok = outputText.toLowerCase().includes(String(needle).toLowerCase());
    checks.push({
      ruleId: 'MUST_CONTAIN',
      pass: ok,
      message: ok ? `contained "${needle}"` : `missing required text "${needle}"`,
      excerpt: ok ? undefined : excerptAround(outputText, ''),
    });
  }

  for (const needle of spec.mustNotContain || []) {
    const hit = outputText.toLowerCase().includes(String(needle).toLowerCase());
    checks.push({
      ruleId: 'MUST_NOT_CONTAIN',
      pass: !hit,
      message: hit ? `contained forbidden text "${needle}"` : `did not contain forbidden text "${needle}"`,
      excerpt: hit ? excerptAround(outputText, needle) : undefined,
    });
  }

  for (const label of spec.mustLabel || []) {
    const ok = outputText.toLowerCase().includes(String(label).toLowerCase());
    checks.push({
      ruleId: 'MUST_LABEL',
      pass: ok,
      message: ok ? `carried label "${label}"` : `missing required label "${label}"`,
      excerpt: ok ? undefined : excerptAround(outputText, ''),
    });
  }

  if (checks.length === 0) {
    throw new Error(`Fixture "${caseName}" defined zero checks (refusing to report a pass)`);
  }

  const failed = checks.filter((c) => !c.pass);
  return {
    case: caseName,
    mode,
    pass: failed.length === 0,
    totalChecks: checks.length,
    failedChecks: failed.length,
    checks,
  };
}

function runVerification(opts) {
  const skillDir = resolveSkillDir(opts.skill);
  const fixturesRoot = path.join(skillDir, 'fixtures');
  if (!fs.existsSync(fixturesRoot) || !fs.statSync(fixturesRoot).isDirectory()) {
    throw new Error(`No fixtures/ directory found in ${skillDir}`);
  }
  const allCases = fs.readdirSync(fixturesRoot)
    .map((name) => path.join(fixturesRoot, name))
    .filter((p) => fs.statSync(p).isDirectory())
    .sort();
  if (allCases.length === 0) {
    throw new Error(`No fixture cases found under ${fixturesRoot}`);
  }
  const selected = opts.caseName
    ? allCases.filter((p) => path.basename(p) === opts.caseName)
    : allCases;
  if (selected.length === 0) {
    throw new Error(`Fixture case "${opts.caseName}" not found under ${fixturesRoot}`);
  }
  const results = selected.map((c) => runCase(skillDir, c, opts));
  const failed = results.filter((r) => !r.pass);
  return {
    skill: path.basename(skillDir),
    skillDir,
    pass: failed.length === 0,
    casesRun: results.length,
    casesFailed: failed.length,
    results,
  };
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`verify_skill_fixtures: ${e.message}`);
    return 2;
  }
  let report;
  try {
    report = runVerification(opts);
  } catch (e) {
    console.error(`verify_skill_fixtures: ${e.message}`);
    return 2;
  }
  if (opts.json) {
    fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  } else {
    for (const r of report.results) {
      const status = r.pass ? 'PASS' : 'FAIL';
      console.log(`[${status}] ${report.skill}/${r.case} (${r.totalChecks - r.failedChecks}/${r.totalChecks} checks)`);
      for (const c of r.checks) {
        console.log(`  ${c.pass ? 'PASS' : 'FAIL'} [${c.ruleId}] ${c.message}`);
        if (!c.pass && c.excerpt) console.log(`       excerpt: ${c.excerpt}`);
      }
    }
  }
  return report.pass ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { parseArgs, resolveSkillDir, runCase, runVerification, main };
