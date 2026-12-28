#!/usr/bin/env node
/**
 * level_seed_check.js — Deterministic seeded level & dependency-gate check for S13.
 *
 * Checks:
 *   1. Same seed yields identical SHA-256 level layout hash across runs.
 *   2. Prototype spec declares coreMechanic and targetFps.
 *   3. Refuses unverified external dependencies (fails closed with finding).
 *
 * Exit codes: 0 pass, 1 findings, 2 check could not run.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateLevel(seed, width, height, obstacleCount) {
  const rng = mulberry32(seed);
  const used = new Set(['0,0']); // Spawn tile always stays free.
  const obstacles = [];
  for (let i = 0; i < obstacleCount; i++) {
    for (let tries = 0; tries < width * height * 2; tries++) {
      const x = Math.floor(rng() * width);
      const y = Math.floor(rng() * height);
      const key = `${x},${y}`;
      if (used.has(key)) continue;
      used.add(key);
      obstacles.push({ x, y });
      break;
    }
  }
  obstacles.sort((a, b) => a.y - b.y || a.x - b.x);
  const hash = crypto.createHash('sha256').update(JSON.stringify({ width, height, obstacles })).digest('hex');
  return { hash, obstaclesCount: obstacles.length };
}

function parseArgs(argv) {
  const opts = { spec: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--spec' && argv[i + 1]) opts.spec = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.spec) throw new Error('Explicit spec required: --spec <prototype-spec.json> [--json]');
  return opts;
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`level_seed_check: ${e.message}`);
    return 2;
  }

  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(path.resolve(opts.spec), 'utf8'));
  } catch (e) {
    console.error(`level_seed_check: cannot read spec "${opts.spec}": ${e.message}`);
    return 2;
  }

  const findings = [];
  if (!spec.coreMechanic || !String(spec.coreMechanic).trim()) {
    findings.push({ ruleId: 'MISSING_CORE_MECHANIC', message: 'Spec must name one coreMechanic.' });
  }
  if (typeof spec.targetFps !== 'number' || spec.targetFps < 24) {
    findings.push({ ruleId: 'INVALID_TARGET_FPS', message: 'Spec targetFps must be a number >= 24.' });
  }
  const deps = Array.isArray(spec.dependencies) ? spec.dependencies : [];
  for (const d of deps) {
    if (d.verified !== true) {
      findings.push({ ruleId: 'UNVERIFIED_DEPENDENCY', message: `Dependency "${d.name || 'unnamed'}" has not passed S07 verification.` });
    }
  }

  const width = Number(spec.level?.width || 16);
  const height = Number(spec.level?.height || 16);
  const obstacles = Number(spec.level?.obstacles || 12);
  const seed = Number(spec.seed);
  if (!Number.isFinite(seed)) {
    console.error(`level_seed_check: invalid seed "${spec.seed}"`);
    return 2;
  }

  const run1 = generateLevel(seed, width, height, obstacles);
  const run2 = generateLevel(seed, width, height, obstacles);
  const deterministic = run1.hash === run2.hash;
  if (!deterministic) findings.push({ ruleId: 'NON_DETERMINISTIC_LEVEL', message: 'Level hash differed between identical seeds.' });

  const report = {
    coreMechanic: spec.coreMechanic || null,
    targetFps: spec.targetFps || null,
    seed,
    levelHash: run1.hash,
    obstaclesCount: run1.obstaclesCount,
    deterministic,
    measuredFps: typeof spec.measuredFps === 'number' ? spec.measuredFps : null,
    findings,
    pass: findings.length === 0,
  };

  if (opts.json) {
    fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  } else {
    for (const f of findings) console.log(`[${f.ruleId}] ${f.message}`);
    console.log(`level_seed_check: ${report.pass ? 'PASS' : 'FAIL'} hash=${report.levelHash.slice(0, 12)} deterministic=${deterministic} measuredFps=${report.measuredFps ?? 'unverified'}`);
  }
  return report.pass ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { generateLevel, parseArgs, main };
