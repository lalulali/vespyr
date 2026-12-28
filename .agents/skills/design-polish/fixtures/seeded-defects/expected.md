# Expected — seeded-defects

Fixture for S05 `design-polish`: a small HTML page seeded with static defects.

## Must contain
- `FIXED_WIDE_WIDTH` (horizontal overflow risk > 375px)
- `GREY_SHADOW` (neutral black/grey shadow)
- `COLORED_LEFT_BORDER` (thick coloured left border)
- `NESTED_MODAL` (nested `<dialog>`)
- `MISSING_META_IMAGE` (missing `og:image`)
- `EMOJI_ICON` (emoji inside button)
- `UNRESERVED_IMAGE` (image without width/height/aspect)

## Must not contain
- Claim that visual/rendered checks passed from source alone

## Must label
- `source` scope (rendered checks require browser verification / S10)
