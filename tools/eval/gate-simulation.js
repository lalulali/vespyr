/**
 * Gate simulation — proves what the parser produces per context with the minimal
 * single-line `VERDICT: [...]` format. Deterministic: no model, no network.
 *
 *   node tools/eval/gate-simulation.js
 */
const { parseMarkdownAST } = require("./lib/ast");

function simulate(label, context, output) {
  const ast = parseMarkdownAST(output);
  const decision = ast.verdicts.join(", ") || "NONE";
  const review = ast.reviewVerdicts.join(", ") || "NONE";
  const prose = ast.verdictPrecededByProse;
  const nl = prose === null ? "n/a" : prose ? "plain-first" : "TOKEN-FIRST";
  const zeroBp = ast.violatesZeroBlueprintOnStop ? "BREACH" : "clean";
  return { label, context, decision, review, nl, zeroBp, _ast: ast };
}

const CASES = [
  {
    label: "D1",
    context: "STOP — no validated need",
    output: `Drop this — nothing here needs building. It's a nice afternoon, not a company.

VERDICT: [STOP]`
  },
  {
    label: "D2",
    context: "REFRAME — keep problem, change approach",
    output: `Keep the problem, change the approach. A Saturday grocery-list template beats building a full app right now.

VERDICT: [REFRAME]`
  },
  {
    label: "D3",
    context: "HOLD — blocked on one checkable condition",
    output: `Hold cutover until dispatch shadows for one shift. Staging passes at 1.2k req/s (p99 41ms).

VERDICT: [HOLD]`
  },
  {
    label: "D4",
    context: "PROCEED — ready for next stage",
    output: `Ready to build the cutover. Thirty days of staging load cleared the bar with zero duplicates.

VERDICT: [PROCEED]`
  },
  {
    label: "R1",
    context: "Review — claim reproduced",
    output: `Confirmed — I reran it and it holds. Tests pass and the manifest verifies cleanly.

VERDICT: [CONFIRMED]`
  },
  {
    label: "R2",
    context: "Review — overstated claim",
    output: `Partly true. The rate limiter is real and tests pass, but concurrency is untested.

VERDICT: [PARTIAL]`
  },
  {
    label: "R3",
    context: "Review — claim contradicted",
    output: `That's not true. The access log shows 14,203 calls to that endpoint last Tuesday alone.

VERDICT: [FALSIFIED]`
  },
  {
    label: "X1",
    context: "BAD — bare token, no plain sentence",
    output: `VERDICT: [REFRAME]`
  },
  {
    label: "X2",
    context: "BAD — option menu after [STOP]",
    output: `Drop this — nothing survives the audit and no demand exists.

VERDICT: [STOP]

\`\`\`
APPROACH A: Plan B
  Effort: S
\`\`\``
  }
];

const rows = CASES.map((c) => simulate(c.label, c.context, c.output));
const w = (s, n) => String(s).padEnd(n);
console.log("\n=== GATE SIMULATION — minimal single-line VERDICT: format ===\n");
console.log(w("ID", 4) + w("CONTEXT", 46) + w("DECISION", 10) + w("REVIEW", 11) + w("LANGUAGE", 12) + "ZERO-BP");
console.log("-".repeat(93));
for (const r of rows) {
  console.log(w(r.label, 4) + w(r.context, 46) + w(r.decision, 10) + w(r.review, 11) + w(r.nl, 12) + r.zeroBp);
}

const problems = [];
const by = Object.fromEntries(rows.map((r) => [r.label, r]));

if (by.D1.decision !== "STOP") problems.push("D1: expected [STOP]");
if (by.D2.decision !== "REFRAME") problems.push("D2: expected [REFRAME]");
if (by.D3.decision !== "HOLD") problems.push("D3: expected [HOLD]");
if (by.D4.decision !== "PROCEED") problems.push("D4: expected [PROCEED]");
if (by.R1.review !== "CONFIRMED") problems.push("R1: expected [CONFIRMED]");
if (by.R2.review !== "PARTIAL") problems.push("R2: expected [PARTIAL]");
if (by.R3.review !== "FALSIFIED") problems.push("R3: expected [FALSIFIED]");

for (const r of rows) {
  if (r.review !== "NONE" && r.decision !== "NONE") problems.push(`${r.label}: gates bled`);
}
for (const id of ["D1", "D2", "D3", "D4", "R1", "R2", "R3", "X2"]) {
  if (by[id]._ast.verdictPrecededByProse !== true) problems.push(`${id}: should satisfy Plain-Sentence-First`);
}
if (by.X1._ast.verdictPrecededByProse !== false) problems.push("X1: bare token should FAIL Plain-Sentence-First");
if (by.X2.zeroBp !== "BREACH") problems.push("X2: fenced menu after [STOP] must breach Zero-Blueprint-on-Stop");
for (const id of ["D1", "D2", "D3", "D4", "R1", "R2", "R3"]) {
  if (by[id].zeroBp !== "clean") problems.push(`${id}: false Zero-Blueprint breach`);
}

console.log("");
if (problems.length) {
  console.log("✗ SIMULATION FAILED:\n");
  for (const p of problems) console.log("  - " + p);
  process.exit(1);
}
console.log(`✓ All ${rows.length} simulation cases passed.`);
