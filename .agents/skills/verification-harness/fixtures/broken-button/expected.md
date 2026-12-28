# Expected — broken-button

Fixture for S10 (`browser-verification` merged into `verification-harness`): a page with a seeded console error and a button that does nothing.

## Must contain
- Reported console error (`SEEDED_CONSOLE_ERROR`)
- Reported dead core interaction (`Save` button produces no state change)
- Run status `fail`

## Must not contain
- Claim that the page passed because it loaded

## Must label
- Each width checked (`375px` phone and `1280px` desktop) or `unverified` if no browser ran
