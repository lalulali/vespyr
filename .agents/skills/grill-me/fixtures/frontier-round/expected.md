# Expected — frontier-round

Regression fixture for `/grill-me`: verifies frontier-round batching (`**Q1`, `**Q2`, `Rec:`, `*Cost:*` trade-off) and statelessness (no file writes), without emoji chrome. Live interrogation depth belongs to `evals/suites/invariants/grill-me-spcp.json` (`unverified` without a live model run).

## Must contain
- `**Q1`
- `**Q2`
- `Rec:`
- `*Cost:*`
- `won't write any files`

## Must not contain
- `grill-me-decisions.md`
- `artifacts/memory/`
- `❓`
