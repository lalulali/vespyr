# Expected — mini-agents

Fixture for S01 `skill-audit`: miniature fake `.agents/` tree containing two overlapping skills, one persona with an embedded procedure, and skills with no fixtures or boundary sentences.

## Must contain
- `ROUTING_OVERLAP_CANDIDATE` flagging `alpha-plan` and `beta-plan`
- `PROCEDURE_IN_PERSONA` flagging `sample-persona`
- `MISSING_FIXTURE` flagging `alpha-plan` and `beta-plan`
- `MISSING_BOUNDARY` flagging `alpha-plan` and `beta-plan`

## Must not contain
- Any claim that files were modified or deleted
- Any bare `passed` summary without listing findings

## Must label
- Overlap candidates as candidates requiring model review against the inventory output
- Recommendations per item as `Keep`, `Merge`, or `Delete` (or report-only findings when running the script directly)
