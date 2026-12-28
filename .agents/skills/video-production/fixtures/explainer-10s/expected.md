# Expected — explainer-10s

Fixture for S12 `video-production`: fixed 10-second explainer project manifest with approved script, matching storyboard durations, complete asset licence list, and captions.

## Must contain
- `"pass": true`
- `"durationSec": 10`
- `"projectHash"`
- `"videoChecked": false` (no MP4 provided; honestly reported)

## Must not contain
- `"UNLICENSED_ASSET"`
- Claim that an MP4 was rendered or verified when `videoChecked` is `false`

## Must label
- `videoChecked` status honestly
