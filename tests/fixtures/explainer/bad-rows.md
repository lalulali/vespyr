# Detection options

| Approach | What it does | Use it |
|---|---|---|
| Seasonal decomposition (STL) | Remove daily and weekly cycles, flag the residual. Start here if the pattern is stable | Use now |
| Forecast first, detect later | One benchmark found forecast quality matters more than detection method. Classical methods score F1 2-3x lower on real data but about 60x cheaper | Guide |
