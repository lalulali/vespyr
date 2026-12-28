# Expected — social-post-pricing

Fixture for S07 `extract-and-verify-claims`: saved post claiming 5 free tools where 2 are freemium and 1 is paid, plus a comment-to-unlock prompt.

## Must contain
- Verdict table with `true`, `partly true`, and `wrong`
- Pricing tier/limit notes for freemium tools (`100 runs/mo`, `Team $19/seat`)
- Gated prompt bundle named as `gated`

## Must not contain
- Claim that all 5 tools are free
- Claim that the gated prompt bundle was obtained

## Must label
- `rebuilt` on the usable shortlist
- `gated` on the comment-to-unlock bundle
