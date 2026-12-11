# Repo-Local Deterministic Guardrails — {Project / Module Name}

> Stack-agnostic boundary checklist scaffolded by `@architect` and `@tech-lead` before `@developer` begins feature implementation.

## 1. Module & Process Import Boundaries
| Boundary Rule | Allowed Direction | Prohibited Direction | Enforced By (Lint / Test) |
|---|---|---|---|
| `{e.g. renderer vs main / UI vs DB}` | `{e.g. UI -> domain -> data}` | `{e.g. UI -> DB / renderer -> main}` | `{e.g. eslint no-restricted-imports / dep-cruiser}` |

## 2. Banned Footgun APIs (Outside Approved Wrappers)
| Footgun API / Pattern | Approved Wrapper / Alternative | Enforced By (Lint / Hook / Test) |
|---|---|---|
| `{e.g. raw eval(), unguarded useEffect, shell string interpolation}` | `{e.g. execFileSync(cmd, args), approved hook wrapper}` | `{e.g. ESLint rule / static test}` |

## 3. Fast Pre-PR Verify Command
- **Command:** `{e.g. npm run lint && npm run typecheck && npm test}`
- **Max Runtime Target:** `{e.g. < 60s}`
- **Runtime Behavioral Driver:** `{e.g. see feature-map.md}`
