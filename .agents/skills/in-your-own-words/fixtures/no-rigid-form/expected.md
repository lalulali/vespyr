# Expected — no-rigid-form

Regression fixture for `/in-your-own-words`: ensures outputs stay natural prose instead of forcing the retired 4-field boilerplate form. Note: deterministic checks catch form-header regressions only; tone, accuracy, and anti-parroting remain judgment checks (`unverified` without a live model run).

## Must contain
- Clear restatement of the goal (`error`) and what stays unchanged (`API`)

## Must not contain
- `Goal:`
- `Constraints:`
- `Out of scope:`
- `Done means:`
