---
name: video-production
description: Produce short videos, launch clips, and explainers through a deterministic script-storyboard-render pipeline with asset licensing checks. Use when asked for a video, animated short, launch clip, or screen-demo. Do not use for still images or slide decks.
metadata:
  version: "1.0"
  last_updated: "2026-12-28"
---

# Video Production

## What this skill does

Produces repeatable videos from saved project files instead of one-off renders. Enforces script approval, asset licensing, reproducible render settings, and frame checks before delivery.

> **No external candidate repo is adopted by this skill.** Tools listed in the spec (`HyperFrames`, `OpenMontage`, `Remotion skills`, `ffmpeg-skill`, `brag`, `anidoodle`, `OpenScreen`) are candidates only — each must pass `extract-and-verify-claims` (S07), `.agents/scripts/skill_ingestion_audit.js`, and explicit owner approval before adoption.

## When to use

- Creating a product launch clip, explainer video, animated short, or recorded screen-demo.

Do not use this skill for still images (`design-polish` / image tools) or slide decks (`craft-lesson`).

## Workflow

### Step 1: Script, then storyboard, then render

Do not start rendering a video that carries a message before the script and storyboard are approved.

### Step 2: Pick the pipeline by job

State why the chosen pipeline fits:

- HTML + GSAP → deterministic MP4 for product and launch clips.
- React-based rendering for data-driven video.
- FFmpeg for trimming, captions, transcoding, and frame extraction.
- Code-drawn animation for simple cartoon/vector explainers.

### Step 3: Record every asset and its licence

Every font, image, clip, voiceover, and music track must record `source` and `license`. Use only assets the owner is allowed to use. No copyrighted characters. Flag any missing licence as `UNLICENSED` and stop.

### Step 4: Save deterministic project files

Keep the project JSON, script, storyboard, and render config beside the MP4 so edits do not restart from zero.

### Step 5: Verify project manifest and frames

Run the deterministic manifest check:

```bash
node .agents/skills/video-production/scripts/video_check.js --project <project.json> --json
```

When verifying a rendered MP4, pass `--video <file.mp4>` to extract start/middle/end frames and assert duration/resolution (exits `2` if `ffmpeg`/`ffprobe` is absent — never reports a pass without checking).
