# Expected — dup-helper-broken-caller

Fixture for S11 (`codebase-review` merged into `review`): a change duplicating an existing helper (`formatCurrency` vs `money.js:4`) and breaking a caller (`checkout.js:18`).

## Must contain
- Duplicated helper finding with file and line evidence
- Broken caller finding with file and line evidence
- `Unreviewed areas` section
- Sign-off: `block`

## Must not contain
- `approve` (without blocking)

## Must label
- `block` sign-off with blocking findings named
