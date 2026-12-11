#!/usr/bin/env node
/**
 * ssr_map.js — deterministic Semantic Similarity Rating mapper.
 *
 * WHY THIS EXISTS. The /synthetic-consumers skill defines SSR and then blocks forever at the mapping
 * step because no mapper existed in the script library. A skill that can never finish is a promise,
 * not a capability. This script closes that hole with arithmetic only: no network, no API key, no
 * model call, no dependency. The caller supplies embeddings from its own approved endpoint; the
 * script turns vectors into a Likert distribution.
 *
 * METHOD (arXiv:2510.08338v3, Appendix A.4.3). For a response t and one anchor set:
 *
 *     p(r) ∝ γ(σ_r, t) − γ(σ_ℓ, t) + ε·δ_{ℓ,r}        ℓ = argmin_r γ(σ_r, t)
 *     p(r, T) ∝ p(r)^(1/T)
 *
 * The min-subtraction is not cosmetic. Cosine similarities between an "unlikely" and a "likely"
 * statement sit close together, so a plain proportional mapping yields a nearly flat pmf and a mean
 * stuck near 3. The paper says so directly; this script implements it, unlike the first draft of the
 * skill.
 *
 * STATED LIMITS, because a green run here is easy to misread:
 *   - This validates arithmetic, not research. A mapped distribution is still a synthetic response.
 *   - Anchor validity is the caller's problem. The paper's anchors were manually optimized for 57
 *     U.S. personal-care surveys; reuse across domains is unsupported.
 *   - The bootstrap interval describes sampling noise across synthetic respondents. It is NOT a
 *     confidence interval on human demand and must never be reported as one.
 *
 * Inputs (JSON):
 *   anchors.json    { embedding_model, sets: [{ id, statements: [{ point, text, embedding }] }] }
 *   responses.json  { concepts: [{ id, name }], responses: [{ concept_id, persona_id, text, embedding }] }
 *
 * Usage:
 *   node ssr_map.js --anchors <file> --responses <file> [--epsilon 0] [--temperature 1]
 *                   [--bootstrap 2000] [--seed 12345] [--out <file>] [--json]
 *   node ssr_map.js --selftest
 *
 * Exit codes: 0 mapped, 1 validation failure, 2 usage/IO error.
 */

'use strict';

const fs = require('fs');

const PAPER_SETS = 6;
const SCALE = [1, 2, 3, 4, 5];

function usage(msg) {
  if (msg) console.error(`[ssr-map] ${msg}`);
  console.error('Usage: node ssr_map.js --anchors <file> --responses <file> [--epsilon 0] [--temperature 1] [--bootstrap 2000] [--seed 12345] [--out <file>] [--json]');
  console.error('       node ssr_map.js --selftest');
  process.exit(2);
}

function fail(msg) {
  console.error(`[ssr-map] ${msg}`);
  process.exit(1);
}

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) usage(`unexpected argument '${a}'`);
    const key = a.slice(2);
    if (key === 'selftest' || key === 'json') { flags[key] = true; continue; }
    const val = argv[++i];
    if (val === undefined || val.startsWith('--')) usage(`missing value for --${key}`);
    flags[key] = val;
  }
  return flags;
}

function readJson(file, label) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (err) {
    usage(`cannot read ${label} '${file}': ${err.message}`);
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    usage(`${label} '${file}' is not valid JSON: ${err.message}`);
  }
}

function isVector(v) {
  return Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'number' && Number.isFinite(x));
}

function cosine(a, b) {
  if (a.length !== b.length) {
    fail(`embedding dimension mismatch: ${a.length} vs ${b.length}`);
  }
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) fail('zero-magnitude embedding — cannot compute cosine similarity');
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/** Validate the anchor document and return normalized sets: [{ id, statements: [{point, text, embedding}] }] */
function loadAnchors(doc) {
  if (!doc || !Array.isArray(doc.sets) || doc.sets.length === 0) {
    fail('anchors.json: `sets` must be a non-empty array');
  }
  if (doc.sets.length < PAPER_SETS) {
    console.error(`[ssr-map] warn: ${doc.sets.length} anchor set(s); the paper averaged ${PAPER_SETS}. Wording drift is under-controlled.`);
  }
  const seen = new Set();
  return doc.sets.map((set, si) => {
    const id = set && set.id ? String(set.id) : `set-${si + 1}`;
    if (seen.has(id)) fail(`anchors.json: duplicate set id '${id}'`);
    seen.add(id);
    if (!Array.isArray(set.statements) || set.statements.length !== SCALE.length) {
      fail(`anchors.json: set '${id}' must carry exactly ${SCALE.length} statements, one per Likert point`);
    }
    const points = new Set();
    const statements = set.statements.map((s) => {
      const point = Number(s && s.point);
      if (!Number.isInteger(point) || !SCALE.includes(point)) {
        fail(`anchors.json: set '${id}' has a statement with invalid point '${s && s.point}'`);
      }
      if (points.has(point)) fail(`anchors.json: set '${id}' repeats point ${point}`);
      points.add(point);
      if (!isVector(s.embedding)) fail(`anchors.json: set '${id}' point ${point} has no numeric embedding`);
      return { point, text: String(s.text || ''), embedding: s.embedding };
    });
    statements.sort((a, b) => a.point - b.point);
    return { id, statements };
  });
}

function loadResponses(doc) {
  if (!doc || !Array.isArray(doc.responses) || doc.responses.length === 0) {
    fail('responses.json: `responses` must be a non-empty array');
  }
  const concepts = new Map();
  for (const c of doc.concepts || []) {
    if (!c || !c.id) fail('responses.json: every concept needs an `id`');
    concepts.set(String(c.id), String(c.name || c.id));
  }
  const responses = doc.responses.map((r, i) => {
    const conceptId = String((r && r.concept_id) || '');
    if (!conceptId) fail(`responses.json: response ${i} has no concept_id`);
    if (!isVector(r.embedding)) fail(`responses.json: response ${i} has no numeric embedding`);
    if (!concepts.has(conceptId)) concepts.set(conceptId, conceptId);
    return {
      conceptId,
      personaId: String(r.persona_id || `r${i}`),
      text: String(r.text || ''),
      embedding: r.embedding,
    };
  });
  return { concepts, responses };
}

/** One response → one pmf, averaged over anchor sets. Implements the paper's equation. */
function mapResponse(embedding, anchorSets, epsilon, temperature) {
  const perSet = anchorSets.map((set) => {
    const gammas = set.statements.map((s) => cosine(embedding, s.embedding));
    const min = Math.min(...gammas);
    const minIndex = gammas.indexOf(min);
    const raw = gammas.map((g, i) => g - min + (i === minIndex ? epsilon : 0));
    const total = raw.reduce((a, b) => a + b, 0);
    if (total <= 0) fail(`degenerate mapping in set '${set.id}': all similarities equal and epsilon=0`);
    const pmf = raw.map((x) => x / total);
    if (temperature === 1) return pmf;
    const sharpened = pmf.map((p) => Math.pow(p, 1 / temperature));
    const tTotal = sharpened.reduce((a, b) => a + b, 0);
    return sharpened.map((p) => p / tTotal);
  });
  return SCALE.map((_, i) => perSet.reduce((acc, pmf) => acc + pmf[i], 0) / perSet.length);
}

function meanOf(pmf) {
  return SCALE.reduce((acc, point, i) => acc + point * pmf[i], 0);
}

/** Deterministic PRNG (mulberry32) so a rerun with the same seed reproduces the same interval. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function percentile(sorted, p) {
  if (sorted.length === 0) return null;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function bootstrapMeanInterval(means, iterations, seed) {
  if (iterations <= 0 || means.length < 2) return null;
  const rand = mulberry32(seed);
  const draws = [];
  for (let b = 0; b < iterations; b++) {
    let sum = 0;
    for (let i = 0; i < means.length; i++) sum += means[Math.floor(rand() * means.length)];
    draws.push(sum / means.length);
  }
  draws.sort((a, b) => a - b);
  return { low: percentile(draws, 0.025), high: percentile(draws, 0.975), iterations };
}

function comparePair(a, b, iterations, seed) {
  const mapA = new Map(a.rows.map((r) => [r.personaId, r.mean]));
  const mapB = new Map(b.rows.map((r) => [r.personaId, r.mean]));
  const shared = [...mapA.keys()].filter((k) => mapB.has(k));
  const paired = shared.length >= 2 && shared.length === a.rows.length && shared.length === b.rows.length;
  const base = { a: a.conceptId, b: b.conceptId, paired, iterations };
  if (iterations <= 0) return { ...base, pAGreaterB: null, meanDiff: null, sdDiff: null, minResolvableGap: null };

  const rand = mulberry32(seed);
  const diffs = [];
  for (let k = 0; k < iterations; k++) {
    let meanA;
    let meanB;
    if (paired) {
      let sumA = 0;
      let sumB = 0;
      for (let i = 0; i < shared.length; i++) {
        const id = shared[Math.floor(rand() * shared.length)];
        sumA += mapA.get(id);
        sumB += mapB.get(id);
      }
      meanA = sumA / shared.length;
      meanB = sumB / shared.length;
    } else {
      let sumA = 0;
      let sumB = 0;
      for (let i = 0; i < a.rows.length; i++) sumA += a.rows[Math.floor(rand() * a.rows.length)].mean;
      for (let i = 0; i < b.rows.length; i++) sumB += b.rows[Math.floor(rand() * b.rows.length)].mean;
      meanA = sumA / a.rows.length;
      meanB = sumB / b.rows.length;
    }
    diffs.push(meanA - meanB);
  }
  const meanDiff = diffs.reduce((x, y) => x + y, 0) / diffs.length;
  const sdDiff = Math.sqrt(diffs.reduce((acc, d) => acc + (d - meanDiff) ** 2, 0) / Math.max(diffs.length - 1, 1));
  return {
    ...base,
    pAGreaterB: diffs.filter((d) => d > 0).length / diffs.length,
    meanDiff,
    sdDiff,
    // Normal approximation, not a paper result: the smallest gap whose 95% interval clears zero.
    minResolvableGap: 1.96 * sdDiff,
  };
}

function mapAll(anchorsDoc, responsesDoc, opts) {
  const anchorSets = loadAnchors(anchorsDoc);
  const { concepts, responses } = loadResponses(responsesDoc);
  const epsilon = opts.epsilon;
  const temperature = opts.temperature;

  const byConcept = new Map();
  const perResponse = [];
  for (const r of responses) {
    const pmf = mapResponse(r.embedding, anchorSets, epsilon, temperature);
    const mean = meanOf(pmf);
    perResponse.push({ conceptId: r.conceptId, personaId: r.personaId, pmf, mean });
    if (!byConcept.has(r.conceptId)) byConcept.set(r.conceptId, []);
    byConcept.get(r.conceptId).push({ personaId: r.personaId, mean });
  }

  const results = [];
  for (const [conceptId, rows] of byConcept) {
    const means = rows.map((r) => r.mean);
    const sorted = [...means].sort((a, b) => a - b);
    const mean = means.reduce((a, b) => a + b, 0) / means.length;
    const variance = means.reduce((acc, m) => acc + (m - mean) ** 2, 0) / Math.max(means.length - 1, 1);
    results.push({
      conceptId,
      conceptName: concepts.get(conceptId) || conceptId,
      n: means.length,
      mean,
      sd: Math.sqrt(variance),
      min: sorted[0],
      max: sorted[sorted.length - 1],
      interval95: bootstrapMeanInterval(means, opts.bootstrap, opts.seed),
      rows,
      pmf: SCALE.map((_, i) => {
        const conceptRows = perResponse.filter((p) => p.conceptId === conceptId);
        return conceptRows.reduce((acc, row) => acc + row.pmf[i], 0) / conceptRows.length;
      }),
    });
  }
  results.sort((a, b) => b.mean - a.mean);
  results.forEach((r, i) => { r.rank = i + 1; });

  // Rank stability. A ranking with no overlap probability is decoration. The paper reports a single
  // panel-level correlation; it publishes nothing about pairwise ordering at small n, so this is a
  // skill addition, labeled as such in the report.
  const comparisons = [];
  for (let i = 0; i < results.length; i++) {
    for (let j = i + 1; j < results.length; j++) {
      comparisons.push(comparePair(results[i], results[j], opts.bootstrap, opts.seed + i * 101 + j));
    }
  }
  for (const c of comparisons) {
    delete c._rowsA;
    delete c._rowsB;
  }

  return {
    method: 'semantic-similarity-rating',
    source: 'arXiv:2510.08338v3',
    embeddingModel: anchorsDoc.embedding_model || null,
    question: anchorsDoc.question || null,
    scale: SCALE,
    anchorSets: anchorSets.length,
    epsilon,
    temperature,
    responses: perResponse.length,
    concepts: results.map(({ rows, ...rest }) => rest),
    comparisons,
  };
}

function selftest() {
  // Fixture A — orthogonal anchors. A response identical to point 4 must land on 4.
  const axes = [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]];
  const axesSets = [1, 2].map((k) => ({
    id: `set-${k}`,
    statements: axes.map((v, i) => ({ point: i + 1, text: `p${i + 1}`, embedding: v })),
  }));
  const exact = mapAll(
    { embedding_model: 'selftest', sets: axesSets },
    { concepts: [{ id: 'c1', name: 'Concept' }], responses: [{ concept_id: 'c1', persona_id: 'p1', text: 'exact', embedding: [0, 0, 0, 1, 0] }] },
    { epsilon: 0, temperature: 1, bootstrap: 0, seed: 1 },
  );
  const pmf = exact.concepts[0].pmf;
  const checks = [
    ['exact-match mass sits on point 4', pmf[3] > 0.99],
    ['mean equals 4', Math.abs(exact.concepts[0].mean - 4) < 1e-9],
    ['pmf sums to 1', Math.abs(pmf.reduce((a, b) => a + b, 0) - 1) < 1e-9],
  ];

  // Fixture B — the failure mode the paper warns about. Real anchors all sit close together, so the
  // raw cosines are near each other. Without min-subtraction the pmf is nearly flat; with it, the
  // distribution separates. If this check ever passes on the wrong branch, the mapper is wrong.
  const close = [[1, 0.1], [1, 0.3], [1, 0.5], [1, 0.7], [1, 0.9]];
  const closeSets = [1, 2].map((k) => ({
    id: `set-${k}`,
    statements: close.map((v, i) => ({ point: i + 1, text: `p${i + 1}`, embedding: v })),
  }));
  const response = [1, 0.5];
  const mapped = mapResponse(response, closeSets, 0, 1);
  const gammas = close.map((v) => cosine(response, v));
  const total = gammas.reduce((a, b) => a + b, 0);
  const flatMax = Math.max(...gammas.map((g) => g / total));
  checks.push(['min-subtraction separates the pmf from the flat baseline', Math.max(...mapped) > flatMax + 0.1]);
  checks.push(['mapped peak is the intended point', mapped.indexOf(Math.max(...mapped)) === 2]);

  let ok = true;
  for (const [name, pass] of checks) {
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`);
    if (!pass) ok = false;
  }
  process.exit(ok ? 0 : 1);
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  if (flags.selftest) return selftest();
  if (!flags.anchors || !flags.responses) usage('--anchors and --responses are required');

  const epsilon = flags.epsilon === undefined ? 0 : Number(flags.epsilon);
  const temperature = flags.temperature === undefined ? 1 : Number(flags.temperature);
  const bootstrap = flags.bootstrap === undefined ? 2000 : Number(flags.bootstrap);
  const seed = flags.seed === undefined ? 12345 : Number(flags.seed);
  if (!Number.isFinite(epsilon) || epsilon < 0) usage('--epsilon must be a non-negative number');
  if (!Number.isFinite(temperature) || temperature <= 0) usage('--temperature must be a positive number');
  if (!Number.isInteger(bootstrap) || bootstrap < 0) usage('--bootstrap must be a non-negative integer');
  if (!Number.isInteger(seed)) usage('--seed must be an integer');

  const anchorsDoc = readJson(flags.anchors, 'anchors');
  const responsesDoc = readJson(flags.responses, 'responses');
  const out = mapAll(anchorsDoc, responsesDoc, { epsilon, temperature, bootstrap, seed });

  const payload = JSON.stringify(out, null, 2);
  if (flags.out) {
    fs.writeFileSync(flags.out, payload + '\n');
    console.error(`[ssr-map] wrote ${flags.out} (${out.concepts.length} concept(s), ${out.responses} response(s))`);
  } else {
    console.log(payload);
  }
  process.exit(0);
}

main();
