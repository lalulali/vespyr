---
name: procedural-pixel-landscape
description: Generate deterministic browser isometric pixel landscapes from a small JSON scene spec with live time, weather, and season controls. Use when asked for a pixel landscape, isometric scene, or ambient animated backdrop. Do not use for general illustration or 3D scenes.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Procedural Pixel Landscape

## What this skill does

Builds deterministic, reproducible isometric pixel scenes where **code renders from a JSON scene spec** instead of asking an image model to redraw every frame. Same spec plus same seed renders identically every time.

## When to use

- Asked for an isometric pixel landscape, ambient backdrop, or tile-based shrine/garden scene.
- Scenes that need live time-of-day, weather, and season controls without regenerating layout geometry.

Do not use this skill for general illustration, photorealistic assets, or 3D scenes.

## Workflow

### Step 1: Write the JSON scene spec only

Define biome, `seed`, `gridSize`, `objects` (types and counts), `palette`, and `overlays` (`time`, `weather`, `season`). Start from `references/scene-spec-template.json`. **Do not ask the model to draw pixels directly.**

### Step 2: Render deterministically from the spec

Use a seeded generator, isometric projection, depth sorting, and strict occupancy rules so no two blocking objects share a tile. Implement sprites as code drawing recipes with palette variants — not raster image files.

### Step 3: Keep controls strictly as overlays

- `time` (`dawn | noon | dusk | night`) swaps palette and light only.
- `weather` (`clear | petals | rain | snow`) adds particles only.
- `season` (`spring | summer | autumn | winter`) swaps palette and sprite variants only.

Controls **never** move objects or regenerate the layout.

### Step 4: MVP scope (`sakura-shrine`)

Start with one biome (`sakura-shrine`), `32x32` tiles, 8 object types (`torii`, `shrine`, `cherry_tree`, `pine`, `river`, `path`, `lantern`, `rock`), and three overlay controls. Add new biomes as new spec values plus sprite recipes, not new engine code.

### Step 5: Verify deterministically and visually

Run the seed-hash and occupancy check before delivery:

```bash
node .agents/skills/procedural-pixel-landscape/scripts/render_check.js --spec <scene-spec.json> --json
```

Also capture browser screenshots at `dawn`, `noon`, `dusk`, `night`, and one weather state via `verification-harness` (S10). Save the scene spec JSON beside the page so edits do not require regenerating the scene.
