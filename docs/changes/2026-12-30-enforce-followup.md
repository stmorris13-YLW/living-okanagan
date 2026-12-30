# The governance tools: four loose ends tied (30 December 2026)

For the people and agents who build here. Nothing a visitor sees has changed.

- **One branch cannot stop the audit.** Where git gives no answer for a branch, because its list of changed files is too long, the audit, the inventory and the acceptance list no longer stop with an error: they go on, and the acceptance list says "could not be looked up" for the review of an item of that branch. The check of the branch itself still stops, as it should. No test holds this; it was shown by running it.
- **Items that cannot be placed are counted.** An item that is not finished, and whose branch was merged once and has work since, or would change nothing on main without a pull request having brought it there, is listed apart by `npm run governance -- acceptance`, whatever state its row has. The audit now names those of the first kind too.
- **A submodule counts everywhere**, also where the audit asks whether a branch holds documents only. Those two places have no test of their own.
- **The backlog no longer says "All are `proposed`"** above an index in which many are not.
