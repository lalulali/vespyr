# Expected — seeded-n-plus-one

Fixture for S06 `performance-audit`: verifies `record_timing.js` records baseline/after numbers cleanly and fails closed on missing baseline files.

## Must contain
- Both `baselineMedianMs` and `afterMedianMs`
- `deltaMs` and `deltaPct`

## Must not contain
- Unmeasured percentage claim without both numbers

## Must label
- `comparison` (separating real speed from perceived speed in the narrative report)
