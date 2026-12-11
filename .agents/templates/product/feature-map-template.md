# Feature Map — {Product / Feature Name}

> Maps user-facing features to entry points, observable state transitions, invariants, and the reusable driver command used for runtime verification.

| Feature ID | Feature Name | Entry Point / Route | Key States & Transitions | Expected Invariants | Reusable Driver Command |
|---|---|---|---|---|---|
| `FEAT-001` | {Name} | `{URL / CLI command / screen}` | `{Idle -> Action -> Next State}` | `{Non-negotiable rule or UI invariant}` | `{e.g. npm run verify:feat-001 / playwright / curl}` |

## State Transition Summary (Human Review)

For each changed feature, summarize what a user can trigger and reach:

```text
[Initial State] --(User Action)--> [Next State] (Expected Proof: screenshot / trace / CLI exit 0)
```
