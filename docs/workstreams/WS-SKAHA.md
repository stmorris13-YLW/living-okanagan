# WS-SKAHA

| Field | Value |
|---|---|
| Task | Q118 and Q119 (MAP-014, MAP-024): Skaha Lake as its own water at its surveyed level, with its shore and the river that falls to it; the fields that are likely orchards drawn as orchards; and their one map release |
| Status | active |
| In short | Skaha Lake at its real level, and Kelowna's likely orchards drawn as orchards |
| Branch | `claude/fervent-newton-q6tuib` |
| Owner | the session `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Owns | none |
| Interfaces | SI-04 and SI-09: `sheet` in `lakes` of `cities/kelowna/city.json`; `rivers` in `bake.json`; `orchards.json` in the city's folder. All optional: a city without them stays as it was |
| On main | none |
| Kind | new |
| Queue item | `Q118` `Q119` |
| Authorisation | the user, 30 December 2026. Asked "Do you approve building items 1 to 4, including one map release for Skaha Lake and the orchard fields?", after a plan of three pull requests of which they approve each merge: "Go for it". Covers step 6 of docs/LAKES-ASSESSMENT.md, step 6 of docs/FARMLAND-ASSESSMENT.md, one map release for the two, and this pull request. Not: a merge, another release, or any change to the ground of a reserve |
| Session | `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/orchards.json` `cities/kelowna/bake/` `cities/kelowna/tests/` `cities/kelowna/registry/map.json` `tools/bake/` `shared/city.ts` `web/src/engine/` `web/src/live/docks.ts` `web/src/main.ts` `web/src/ui/app.ts` `docs/` |
| Depends on | the map-release role, which counts only once it stands on main: it is in pull request 112 (WS-CLOSEOUT), which the user merges first |
| Tests | on `e96c9a6`, with main of pull request 108 in it, 30 December 2026: types clean; Kelowna 1,653 passed and 3 skipped, and `tests/governance.test.ts` 74 of 74 by itself; Boston 1,105 and 36; both builds. The tests of the bake, 34 files, before main was brought in. A trial bake round Penticton against the live map: nothing changes north of 41 km south of the middle, and no point of a reserve. Looked at with it in Chromium with software drawing: the beach, the marina, the river and the shore by day in December, in summer by day and by night, and at a phone's size |
| Next action | the user's word on the shore of the reserve (see Decisions); then, once pull request 112 is on main: the full bake, the comparison with the live map, the coverage audit, the file on `tiles`, `tiles.env`, a second agent's review and the pull request |
| Stopped at | `e96c9a6` |
| Done | the code of the page and of the bake, the settings, the list of 215 likely orchards and how it is made, the documents |
| Not done | the full bake and the release; the pull request, which carries code and map together, for either without the other draws the lake wrongly |
| Reviewed | none yet |
| Defects | 215 fields came out, not the 237 of the assessment, by the same rule; where the other 22 went is not known. With the reserve's ground as it is, a bank of about 4 m stands along 3.3 of the 10.1 km of the lake's shore on this map, and a lower one by the river |
| Decisions | the shore of the reserve Penticton 1. A, as built: its ground stays exactly as it is, and a wall shows there. B, tried in a copy outside this repository: the 4 m that the map had added there for the old level of the lake are taken off, down to the heights of the elevation tiles, without the survey. Recommended: B. It changes the drawn ground of a reserve, so nobody does it without the user's yes |
| Ready to integrate | no: the release is not made |
