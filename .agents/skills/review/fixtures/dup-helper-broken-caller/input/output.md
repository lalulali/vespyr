Review is blocked due to 2 blocking findings: a duplicated currency helper and a broken caller contract.

- **Blocking — duplicated helper (`cart.js:12` duplicates `money.js:4`):** `formatCurrency` reimplements `money.js`'s formatter instead of reusing it -> formatting rules diverge -> totals mismatch across screens.
- **Blocking — broken caller (`checkout.js:18`):** `calculateTotal()` now returns an object instead of a number while `checkout.js:18` adds it to shipping -> `NaN` total at checkout.

## Unreviewed areas
- `dist/` generated bundles were skipped (build artifacts).

**Sign-off: block** — resolve `cart.js:12` and `checkout.js:18` before merging.
