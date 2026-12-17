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

## 4. Frontend UI Guardrails (When UI Is in Scope)

1. **Static Lint Rules (zero browser needed):**
   - **Full-screen viewport height:** Ban `100vh` / `h-screen` on full-screen containers; require `svh` (`h-svh` / `min-h-svh`) so mobile browser chrome does not shift layout.
   - **Visible focus rings:** Ban `outline-none` / `outline: none` unless paired with an explicit `focus-visible:ring` or `focus-visible:outline`.
   - **Compositor-only motion:** Ban `transition-all` and layout-thrashing animations (`width`, `height`, `top`, `left`); animate `transform`/`opacity` only and respect `prefers-reduced-motion`.
   - **Small-text legibility:** Ban ultra-thin weights (`font-thin` / `font-extralight` / `font-weight: 100–200`) on text smaller than `14px`.
   - **Publishing metadata (public web pages):** Require `<title>`, `og:title`, `og:description`, and `og:image` in the root HTML or layout (routed via `.agents/references/launch-preflight-routing.md`).

2. **Runtime DOM Checks (Playwright / headless browser at desktop + `375px` phone width, part of Behavioral Proof):**
   - **Zero horizontal overflow:** Assert `document.documentElement.scrollWidth <= window.innerWidth` at `375px`.
   - **Single-line buttons:** Verify primary buttons do not wrap awkwardly onto multiple lines at `375px` (shorten labels or constrain container wrapping cleanly).
   - **Non-shifting active states:** Verify toggling active or selected rows/nav items does not shift their `x` position or `width`.
