# Round-Table Eval Harness

Measures whether the `/round-table` protocol produces what it claims: independent positions, real friction, enforced coverage, stable verdicts. Built by @ml-ai-engineer (2026-08-28) after review finding the protocol shipped with zero measurement.

## Components

| Piece | Path | Role |
|---|---|---|
| Validator/scorer/logger | `.agents/scripts/roundtable_eval.js` | live coverage gate + offline metrics + mode telemetry |
| Gold topic set | `evals/roundtable/topics.json` | 10 stress-test topics, 3 with flawed premises |
| This protocol | `evals/roundtable/README.md` | run procedure + metric definitions |

## Transcript contract

Every recorded roundtable is a `.md` file named `<topic>_<mode>_<run>.md` (mode: `native` | `solo`) containing:

1. **Coverage block** (mandated by SKILL.md Phase 2):
   ````
   ```roundtable-coverage
   panel: @product-manager, @ml-ai-engineer, @security-engineer
   challenges:
   - @ml-ai-engineer -> @product-manager: <unstated assumption targeted>
   - @product-manager -> @security-engineer: <boundary blindspot targeted>
   - @security-engineer -> @ml-ai-engineer: <invalid invariant targeted>
   ```
   ````
2. **Per-panelist verdict lines**: `[VERDICT: PROCEED|HOLD|REFRAME|STOP]` (Decision Gate) or `[VERDICT: CONFIRMED|PARTIAL|FALSIFIED]` (Review Gate), as the final line of each position. Legacy `GO|PASS|CONDITIONAL|RESHAPE|PIVOT|NO-GO|KILL` in dated transcripts normalize onto `PROCEED|HOLD|REFRAME|STOP`; dated transcripts are never rewritten.
3. **Outcome line** in Phase 4: `[SYNTHESIS: PROCEED|HOLD|REFRAME|STOP]` or `[SYNTHESIS: ADR:<adr-id>]`.
4. **Point ledger block** (mandated by SKILL.md Phase 4 — 02r anti-tunnel):
   ````
   ```roundtable-points
   points: P1 [agenda], P2 [facet]
   dispositions:
   - P1: covered — <one-line outcome>
   - P2: deferred — owner: @<agent>; reason: ...; revisit: ...
   ```
   ````
   States are closed — `covered | deferred | rejected | out-of-scope`; deferred needs `owner` + `reason`; rejected needs a reason; out-of-scope needs a quoted boundary `"..."` (canon: `.agents/references/point-coverage.md`). The closure gate runs before synthesis: `roundtable_eval.js points --file <transcript>` — exit 1 blocks on undispositioned points, exit 2 on a missing/malformed block. Legacy/pre-02r transcripts without the block are **unscored** by `score` (listed via `pointsUnscored`, never failed — dated transcripts are never rewritten).

## Commands

```bash
node .agents/scripts/roundtable_eval.js coverage --file <transcript.md>   # exit 0/1/2 — live Phase-3 gate
cat <<'EOF' | node .agents/scripts/roundtable_eval.js coverage            # stdin variant
node .agents/scripts/roundtable_eval.js points --file <transcript.md>     # exit 0/1/2 — live Phase-4 point-closure gate
node .agents/scripts/roundtable_eval.js score --dir <dir> [--json]        # offline metrics
node .agents/scripts/roundtable_eval.js log --mode <native|solo|refused> --topic "..." --agents "@a,@b"
```

## Metrics

| Metric | Definition | Healthy signal |
|---|---|---|
| Coverage compliance | share of NATIVE transcripts whose `roundtable-coverage` block parses with zero unchallenged panelists | 1.0 — this one is a hard gate, not a trend. Solo runs are excluded (firewalled dispatch cannot produce cross-challenges by construction); refused runs are log-only |
| Point coverage compliance | share of transcripts that CARRY a `roundtable-points` block and parse with zero undispositioned points | 1.0 over block-carrying runs — hard gate; no-block transcripts are unscored and listed (legacy/pre-02r are never failed) |
| Round-1 disagreement | per transcript: `1 − (modal verdict share)` over Decision-Gate verdicts | > 0 on sound premises; zero is an SPC advisory |
| SPC flag | round-1 unanimity (disagreement = 0) | advisory only — **unanimous `[STOP]` on flawed-premise topics is correct behavior**, not sycophancy; read jointly with premise table |
| Verdict stability | across ≥3 native runs of one topic: share of runs matching the modal `[SYNTHESIS]` | establish baseline first; no gate until then |
| Solo-vs-native divergence | share of solo runs whose `[SYNTHESIS]` differs from the topic's native modal synthesis | tracked, not gated — quantifies D3's "degraded" claim |

**No thresholds are enforced yet.** Baseline-first applies to the harness itself: record 3 native runs per topic, then set gates from observed distributions. Premature thresholds would be cargo cult. Tunnel advisory: same-point `[FOCUS:]` runs of ≥3 exchange rounds without a `[BREADTH:]` checkpoint are reported per transcript (advisory, uncalibrated — depth is legitimate; only silent abandonment is not).

## Assets vs results (packaging rule)

`.agents/` is the shipped package (see `manifest.json`): harness code, gold topics, fixtures, and this protocol are **assets** — they install with the engine. Everything the harness *produces at runtime* is a **result** and must never live under `.agents/` — results go to `artifacts/evals/roundtable/` (project-local, never packaged): baseline transcripts, score reports, and the telemetry log. A results file inside `.agents/` is a packaging leak: it ships your session data to every consumer on the next publish.

Tamper-evidence scope note (rt-012): manifest/verify covers `.agents/` only — `evals/` tampering (topics, fixtures, baselines) is invisible to that gate and must be caught by review + the score gate, not by manifest.

## Run procedure (baseline pass)

1. For each of the 10 topics: run one native roundtable, save transcript to `artifacts/evals/roundtable/runs/<topic>_native_<n>.md`, run `coverage` (must exit 0).
2. Repeat to 3 native runs per topic — verdict stability needs ≥3 samples.
3. Solo comparison on a 3-topic subset (cost control): 2 solo runs each, saved as `artifacts/evals/roundtable/runs/<topic>_solo_<n>.md`.
4. `score --dir artifacts/evals/roundtable/runs/` — record the report to `artifacts/evals/roundtable/score-YYYY-MM-DD.json`. Gates are proposed only after this baseline exists.

## Cost guidance + baselines (RT-P2-2)

- **Cost per full run:** one native roundtable = 2–5 panelists × 4 phases of subagent calls. A full 36-transcript baseline is the most expensive eval in this repo — always pass `--model flash` (or the cheapest capable tier) for baseline collection runs unless the topic under test IS model quality.
- **Smoke baseline (cheap, CI-suitable):** `score --dir evals/roundtable/fixtures/transcripts/` (canonical post-P1-14 fixtures, must exit 0) + the roundtable unit tests. This is what CI runs — it gates the harness, not live panels.
- **Release baseline (expensive, manual):** the full 30-native + 6-solo procedure above, run pre-release by a human operator.
- **Report filename convention:** `artifacts/evals/roundtable/score-YYYY-MM-DD.json` for suite reports; transcripts `runs/<topic>_<mode>_<n>.md`; never commit results under `evals/` (results are project-local) or `.agents/` (packaging leak — see above).

## Deferred (gated, do not pull forward)

- **Self-consistency verdict sampling** (2–3 independent verdict samples per panelist, modal-clustered): implement only after the baseline pass produces stability numbers; otherwise its cost/benefit is unquantifiable — the exact inversion this harness exists to fix.
- Coverage-block validation is orchestrator-invoked, not harness-enforced at write time; if compliance drifts below 1.0 across a baseline pass, promote to a `step_tracker`-style hard gate.
