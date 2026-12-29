Before changing anything, here is the first frontier round:

**Q1 — Delivery guarantee:** Should missed webhooks fail silently until the next retry window, or queue for replay with a dead-letter alert?
Rec: Queue for replay with a dead-letter alert — *Cost:* adds a small retry table and alert noise to maintain, instead of risking silent data loss.

**Q2 — Duplicate handling:** Are consumers already idempotent on an event ID, or should we enforce deduplication on our side?
Rec: Enforce an event ID header and keep a short dedupe window — *Cost:* extra storage for recent IDs, instead of risking double-billed or duplicate rows.

Reply yes to accept either recommendation, or push back where the trade-off doesn't fit. I won't write any files or act until we settle the frontier.
