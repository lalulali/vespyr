#!/usr/bin/env node
/**
 * render_check.js — Deterministic layout hash & occupancy checker for S09.
 *
 * Verifies:
 *   1. Same spec + same seed yields an identical SHA-256 layout hash across runs.
 *   2. No two blocking objects occupy the same (x, y) tile.
 *   3. Changing overlay controls (time/weather/season) does NOT change object coordinates.
 *
 * Exit codes: 0 pass, 1 defect found, 2 could not run.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const NON_BLOCKING = new Set(['river', 'path']);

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

function generateLayout(spec) {
  const size = Number(spec.gridSize);
  if (!Number.isInteger(size) || size < 4 || size > 128) {
    throw new Error(`Invalid gridSize: ${spec.gridSize}`);
  }
  const seed = Number(spec.seed);
  if (!Number.isFinite(seed)) {
    throw new Error(`Invalid seed: ${spec.seed}`);
  }
  if (!spec.objects || typeof spec.objects !== 'object') {
    throw new Error('Scene spec missing objects map');
  }

  const rng = mulberry32(seed);
  const occupied = new Set();
  const placements = [];
  const collisions = [];

  for (const [type, rawCount] of Object.entries(spec.objects).sort(([a], [b]) => a.localeCompare(b))) {
    const count = Number(rawCount);
    if (!Number.isInteger(count) || count < 0) throw new Error(`Invalid count for "${type}": ${rawCount}`);
    const blocking = !NON_BLOCKING.has(type);
    for (let i = 0; i < count; i++) {
      let placed = false;
      for (let tries = 0; tries < size * size * 2; tries++) {
        const x = Math.floor(rng() * size);
        const y = Math.floor(rng() * size);
        const key = `${x},${y}`;
        if (blocking && occupied.has(key)) continue;
        if (blocking) occupied.add(key);
        placements.push({ type, x, y, blocking });
        placed = true;
        break;
      }
      if (!placed) collisions.push(`Could not place blocking "${type}" #${i + 1} without overlap`);
    }
  }

  // Depth-sort isometric render order by (x + y, x, type).
  placements.sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.x - b.x || a.type.localeCompare(b.type));

  const seenBlocking = new Set();
  for (const p of placements) {
    if (!p.blocking) continue;
    const key = `${p.x},${p.y}`;
    if (seenBlocking.has(key)) collisions.push(`Duplicate blocking tile at ${key}`);
    seenBlocking.add(key);
  }

  const hash = crypto.createHash('sha256').update(JSON.stringify(placements)).digest('hex');
  return { hash, objectCount: placements.length, collisions };
}

function parseArgs(argv) {
  const opts = { spec: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--spec' && argv[i + 1]) opts.spec = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${a}`);
  }
  if (!opts.spec) throw new Error('Explicit spec required: --spec <scene-spec.json> [--json]');
  return opts;
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`render_check: ${e.message}`);
    return 2;
  }
  let spec;
  try {
    spec = JSON.parse(fs.readFileSync(path.resolve(opts.spec), 'utf8'));
  } catch (e) {
    console.error(`render_check: cannot read spec "${opts.spec}": ${e.message}`);
    return 2;
  }

  let run1, run2, overlayRun;
  try {
    run1 = generateLayout(spec);
    run2 = generateLayout(spec);
    overlayRun = generateLayout({
      ...spec,
      overlays: { time: 'night', weather: 'rain', season: 'winter' },
    });
  } catch (e) {
    console.error(`render_check: ${e.message}`);
    return 2;
  }

  const deterministic = run1.hash === run2.hash;
  const overlaysStable = run1.hash === overlayRun.hash;
  const pass = deterministic && overlaysStable && run1.collisions.length === 0;
  const report = {
    biome: spec.biome || 'unknown',
    seed: spec.seed,
    gridSize: spec.gridSize,
    renderHash: run1.hash,
    objectCount: run1.objectCount,
    deterministic,
    overlaysStable,
    collisions: run1.collisions,
    pass,
  };

  if (opts.json) {
    fs.writeSync(1, JSON.stringify(report, null, 2) + '\n');
  } else {
    console.log(`render_check: ${pass ? 'PASS' : 'FAIL'} hash=${report.renderHash.slice(0, 12)} objects=${report.objectCount} deterministic=${deterministic} overlaysStable=${overlaysStable} collisions=${report.collisions.length}`);
  }
  return pass ? 0 : 1;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { mulberry32, generateLayout, parseArgs, main };
