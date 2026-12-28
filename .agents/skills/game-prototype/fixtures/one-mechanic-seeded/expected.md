# Expected — one-mechanic-seeded

Fixture for S13 `game-prototype`: verifies deterministic seeded level hashing, core mechanic declared, verified dependency list, and honest `measuredFps: null` (never fabricated before a browser playtest).

## Must contain
- `"deterministic": true`
- `"levelHash"`
- `"pass": true`
- `"measuredFps": null`

## Must not contain
- `"UNVERIFIED_DEPENDENCY"`
- Fabricated FPS claim when no browser playtest ran

## Must label
- `measuredFps` as `null` until measured in a browser playtest
