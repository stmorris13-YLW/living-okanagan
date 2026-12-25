# Shared resources

Read before changing anything another workstream uses. The facts are in the documents named here, and on the branches; this says what to do with them.

| Resource | Where | Read first |
|---|---|---|
| The bake | `tools/bake/bake.py`, `detail.py`, `solids.py`, and the hooks it calls in `cities/*/bake/` | `docs/INTEGRATION.md`, "Where they meet" |
| Ground drawing | `web/src/engine/ground.ts` | the same, and "Ground types" in `docs/SHARED-NUMBERS.md` |
| Numbers | ground types, prop kinds, wall colours, street bits | all of `docs/SHARED-NUMBERS.md` |
| Common UI and app screens | `web/src/ui/`, `web/src/main.ts`, `web/src/style.css`, place cards | `docs/INTEGRATION.md`, "Cards for places" |
| Map data and rendering | `web/src/engine/`, `shared/`, `bake.json`, `city.json`, tile formats, `registry/` | "Files and interfaces" in `docs/WORKTREE-PROTOCOL.md` |

`docs/INTEGRATION.md` is a proposal, and numbers marked *proposed* are not given out. Neither is permission. If they have changed since, what they say now holds.

## Write the change down first

Before editing, write these four lines. They go in the report, and under Interfaces in your register entry:

1. **Change**: the file, the function or setting, and what it would do differently
2. **Why** the feature needs it, and why it cannot live in a file of your own
3. **Conflicts**: who has changed the same place (the loop in SKILL.md, then `git diff origin/main...origin/<branch> -- <file>`), and what would clash in text, in behaviour or in meaning
4. **Affected**: which workstreams, and which cities

## Then decide

**Go ahead** when no unfinished workstream has changed the file or relies on the interface, nobody owns it, no number is needed, and what exists behaves as before. Also when it is settled: the user said yes to this change, in this conversation or as your register entry records under "Agreed shared files" with a date.

**Otherwise leave it out**: propose it, and carry on with the parts that do not need it. A merge that would be clean does not settle it, and neither does being first.

Prefer a way that needs no shared change: a file of your own, a hook or setting that exists, a name already on main.

## Numbers and conventions

Never pick a number, not even a free one or the next one, and not "for now". Use a name that is on main, or propose the new name in the report without a number in code. The same goes for a new hook, file format, setting or card type that others would have to follow.

## On hold

This stays untouched until the user lifts the hold by name. A feature that would need it is not that.

- **WS-KETTLE's ground change**: its `height()` and `drape()` in `bake.py` cut through streets. They are not finished, copied or merged. The release of 25 December 2026 left them out.

Lifted: WS-MISSION's ground numbers, by the user on 25 December 2026. They are on main as 48 to 50, may be used under those names, and like every number there are never moved.

For everyone else's holds see "Can resume" and "Risks" in the register, and "What can go on meanwhile" in `docs/INTEGRATION.md`.
