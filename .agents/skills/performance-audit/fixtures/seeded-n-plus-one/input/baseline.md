# Seeded N+1 Baseline Fixture

// Dataset: 200 orders, 1 lookup per order (N+1) vs 1 batched Map lookup.
const report = {
  baselineMedianMs: 42.5,
  afterMedianMs: 4.1,
  runs: 5,
  realSpeed: "Batched lookup reduced median query time from 42.5ms to 4.1ms (5 runs, 200 orders).",
  perceivedSpeed: "Skeleton loader added for initial render (perceived speed only, not counted as server speedup)."
};
