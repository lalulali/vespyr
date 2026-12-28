# Expected — refuse-missing-dir

Fail-closed fixture for S01 `skill-audit`: when given a missing input directory, `audit_inventory.js` must refuse to run and exit `2`, never reporting a clean audit.

## Must contain
- `audit_inventory:`
- `not found`

## Must not contain
- `0 finding(s)`
- `passed`

## Must label
- Error as a failed check (exit code `2`)
