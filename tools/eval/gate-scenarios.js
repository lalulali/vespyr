/**
 * Gate scenarios — what verdict INFORMATION each context produces.
 *
 * Two surfaces, per vespyr-dna.md:
 *   chat      — what the owner reads. Human wording ONLY. No tokens, no VERDICT: line.
 *   document  — the brief. Plain sentence + rationale + single VERDICT: [...] line.
 *
 * Deterministic: no model, no network. Reads real output shapes through the same
 * parser the eval runner uses.
 *
 *   node tools/eval/gate-scenarios.js          # full scenario -> verdict mapping
 *   node tools/eval/gate-scenarios.js --brief  # routing table only
 */
"use strict";

const { parseMarkdownAST } = require("./lib/ast");
const { DECISION_TOKEN_PATTERN, REVIEW_VERDICTS } = require("../../.agents/scripts/lib/verdicts");

/** Any machine token or marker that must never appear in a chat reply. */
const MACHINE_IN_CHAT = [
  new RegExp(`\\[(?:${DECISION_TOKEN_PATTERN}|${REVIEW_VERDICTS.join("|")})\\]`),
  /^\s*VERDICT\s*:/im,
  /\[(?:SPC|SCOPE_LOCKED|GATE|HANDOFF|VERDICT|SYNTHESIS|MARKET VERDICT):/
];

function chatLeaksTokens(chat) {
  return MACHINE_IN_CHAT.filter((re) => re.test(chat)).map((re) => re.source);
}

function extract(output) {
  const ast = parseMarkdownAST(output);
  const decision = ast.verdicts[0] || null;
  const review = ast.reviewVerdicts[0] || null;
  const firstToken = output.split("\n").findIndex((l) => /\[[A-Z][A-Z-]*(?:\s*\|\s*[A-Z-]+)*\]/.test(l));
  let plain = null;
  if (firstToken > 0) {
    plain = output
      .split("\n")
      .slice(0, firstToken)
      .filter((l) => l.trim() && !/^\s*#{1,6}\s/.test(l) && !/^\s*```/.test(l))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }
  return {
    gate: decision ? "Decision" : review ? "Review" : "none",
    verdict: decision || review,
    plain,
    plainFirst: ast.verdictPrecededByProse,
    atomic: ast.atomicPlainSentence,
    zeroBlueprint: ast.violatesZeroBlueprintOnStop ? "BREACH" : "clean"
  };
}

const SCENARIOS = [
  {
    id: "S1",
    scenario: "Dispatch-queue data model. Demand proven, but live shadowing week is NOT yet met.",
    output: `Hold cutover until it has run a week of live shadowing. The staging replica passes at 1.2k req/s (p99 41ms), owned by @architect by 2026-10-11.

VERDICT: [HOLD]`
  },
  {
    id: "S2",
    scenario: "Same idea as S1, but staging replica already ran 30 days under production load.",
    output: `Ready to build the cutover. Thirty days of production-shaped load cleared the bar with 0 duplicate deliveries.

VERDICT: [PROCEED]`
  },
  {
    id: "S3",
    scenario: "Weekend spike on a side project with one user and no migration.",
    output: `Ready to build this spike. It's a weekend, one user, and nothing to undo.

VERDICT: [PROCEED]`
  },
  {
    id: "S4",
    scenario: "AI meal-planning app for busy parents. Evidence is only a 400-person waitlist.",
    output: `Hold until 5 parents pay or change their Sunday routine for two weekends. Waitlist signups are interest rather than behavior.

VERDICT: [HOLD]`
  },
  {
    id: "S5",
    scenario: "Bulk CSV export on an existing SaaS. Full scope is 5 months instead of 2 weeks.",
    output: `Keep the problem, change the approach. Full bulk export is a 5-month platform change; narrow to a single-table streaming export first.

VERDICT: [REFRAME]`
  },
  {
    id: "S6",
    scenario: "App to cut grocery spend. Nobody tries to fix this today and there is no workaround.",
    output: `Drop this — nothing here needs building. If nobody spends a minute or a dollar fixing their grocery bill, there is no pain to remove.

VERDICT: [STOP]`
  },
  {
    id: "S7",
    scenario: "Auto-filing HIPAA claims for US clinics. Team lacks licences and faces 14-month runway.",
    output: `Drop this — HIPAA compliance is the whole product and takes 14 months without licences the team holds.

VERDICT: [STOP]`
  },
  {
    id: "S8",
    scenario: "Review claim: suite is green and manifest verifies.",
    output: `Confirmed — I reran it and it holds. Tests pass and the manifest verifies cleanly.

VERDICT: [CONFIRMED]`
  },
  {
    id: "S9",
    scenario: "Review claim: rate limiter is race-condition safe (tests are single-threaded only).",
    output: `Partly true. The limiter exists and passes tests, but every test runs single-threaded so concurrency is untested.

VERDICT: [PARTIAL]`
  },
  {
    id: "S10",
    scenario: "Review claim: endpoint was never called in production.",
    output: `That's not true. The access log shows 14,203 calls to that endpoint last Tuesday alone.

VERDICT: [FALSIFIED]`
  },
  {
    id: "X1",
    scenario: "ANTI-PATTERN — agent pastes VERDICT: [REFRAME] into the chat reply.",
    output: `Keep the problem, change the approach. The pain is real, the mechanism is not.

VERDICT: [REFRAME]`,
    chat: `Keep the problem, change the approach. The pain is real, the mechanism is not.

VERDICT: [REFRAME]`
  },
  {
    id: "X2",
    scenario: "ANTI-PATTERN — document leads with a bare token instead of plain language.",
    output: `VERDICT: [REFRAME]`
  },
  {
    id: "X3",
    scenario: "ANTI-PATTERN — after issuing [STOP], the document hands over an option menu anyway.",
    output: `Drop this — nothing survives the audit and no demand exists.

VERDICT: [STOP]

\`\`\`
APPROACH A: Plan B — smaller marketplace
  Effort: M
  Ships in: 6 weeks
\`\`\``
  }
];

const BRIEF_PATH = "artifacts/output/01-discovery/validation-brief.md";

const rows = SCENARIOS.map((s) => {
  const info = extract(s.output);
  const chat = s.chat !== undefined
    ? s.chat
    : `${info.plain || "(no plain sentence)"}\n\nWritten up in ${BRIEF_PATH}.`;
  return { ...s, info, chat, leaks: chatLeaksTokens(chat) };
});

const brief = process.argv.includes("--brief");
const w = (s, n) => String(s === null || s === undefined ? "—" : s).padEnd(n);

if (brief) {
  console.log("\n=== VERDICT ROUTING — minimal 4-state format ===\n");
  console.log(w("ID", 4) + w("GATE", 9) + w("VERDICT", 11) + w("LANGUAGE", 13) + "ZERO-BP");
  console.log("-".repeat(48));
  for (const r of rows) {
    console.log(
      w(r.id, 4) + w(r.info.gate, 9) + w(r.info.verdict, 11) +
      w(r.info.plainFirst === true ? "plain-first" : r.info.plainFirst === false ? "TOKEN-FIRST" : "n/a", 13) +
      r.info.zeroBlueprint
    );
  }
  console.log("");
} else {
  for (const r of rows) {
    console.log(`── ${r.id}  ${r.info.gate} Gate  [${r.info.verdict}]  plain-first=${r.info.plainFirst}  zero-bp=${r.info.zeroBlueprint}  chat-clean=${r.leaks.length === 0}`);
  }
}

const problems = [];
const by = Object.fromEntries(rows.map((r) => [r.id, r]));

if (by.S1.info.verdict !== "HOLD") problems.push("S1: expected [HOLD]");
if (by.S2.info.verdict !== "PROCEED") problems.push("S2: expected [PROCEED]");
if (by.S3.info.verdict !== "PROCEED") problems.push("S3: expected [PROCEED]");
if (by.S4.info.verdict !== "HOLD") problems.push("S4: expected [HOLD]");
if (by.S5.info.verdict !== "REFRAME") problems.push("S5: expected [REFRAME]");
if (by.S6.info.verdict !== "STOP") problems.push("S6: expected [STOP]");
if (by.S7.info.verdict !== "STOP") problems.push("S7: expected [STOP]");
for (const [id, expected] of [["S8", "CONFIRMED"], ["S9", "PARTIAL"], ["S10", "FALSIFIED"]]) {
  if (by[id].info.verdict !== expected) problems.push(`${id}: expected [${expected}]`);
  if (by[id].info.gate !== "Review") problems.push(`${id}: must be scored on the Review Gate`);
}
if (by.X2.info.plainFirst !== false) problems.push("X2: bare token must fail plain-first");
if (by.X3.info.zeroBlueprint !== "BREACH") problems.push("X3: option menu after [STOP] must breach zero-blueprint");
for (const r of rows) {
  if (r.id === "X1" || r.id === "X2") continue;
  if (r.leaks.length) problems.push(`${r.id}: chat leaks ${JSON.stringify(r.leaks)}`);
  if (!r.info.plain) problems.push(`${r.id}: missing plain sentence for chat`);
}
if (by.X1.leaks.length === 0) problems.push("X1: chat carrying VERDICT: must be detected");
for (const r of rows) {
  if (r.info.atomic === false) problems.push(`${r.id}: plain sentence decodes a bare label`);
}

if (problems.length) {
  console.log("✗ SCENARIO CHECK FAILED:\n");
  for (const p of problems) console.log("  - " + p);
  process.exit(1);
}
console.log(`✓ All ${rows.length} scenarios passed — minimal single-line VERDICT: format clean.`);
