# Expected — sakura-seed

Fixture for S09 `procedural-pixel-landscape`: verifies deterministic SHA-256 layout hashing, zero blocking tile collisions, and overlay invariance.

## Must contain
- `"deterministic": true`
- `"overlaysStable": true`
- `"pass": true`
- `"renderHash"`

## Must not contain
- `"collisions"` with items / `"pass": false`

## Must label
- `renderHash` (proving identical layout across runs)
