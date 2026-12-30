# WS-SKAHA

| Field | Value |
|---|---|
| Task | Q118 and Q119 (MAP-014, MAP-024): Skaha Lake as its own water at its surveyed level, with its shore and the river that falls to it; the fields that are likely orchards drawn as orchards; and their one map release |
| Status | ready for validation |
| In short | Skaha Lake at its real level, and Kelowna's likely orchards drawn as orchards |
| Branch | `claude/fervent-newton-q6tuib` |
| Owner | the session `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Owns | none |
| Interfaces | SI-04 and SI-09: `sheet` in `lakes` of `cities/kelowna/city.json`; `rivers` in `bake.json`; `orchards.json` in the city's folder. All optional: a city without them stays as it was |
| On main | none |
| Kind | new |
| Queue item | `Q118` `Q119` |
| Authorisation | the user, 30 December 2026. Asked "Do you approve building items 1 to 4, including one map release for Skaha Lake and the orchard fields?", after a plan of three pull requests of which they approve each merge: "Go for it". Covers step 6 of docs/LAKES-ASSESSMENT.md, step 6 of docs/FARMLAND-ASSESSMENT.md, one map release for the two, and this pull request. Then, the same day, asked "Do you approve option B, lowering the drawn ground along the Penticton reserve's shore on Skaha Lake by up to about 4 m?", and whether MAP-002, MAP-003 and MAP-050 are accepted as complete: "Yes and yes". Not: a merge, another release, or any other change to the ground of a reserve |
| Session | `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/orchards.json` `cities/kelowna/bake/` `cities/kelowna/tests/` `cities/kelowna/registry/map.json` `tools/bake/` `shared/city.ts` `web/src/engine/` `web/src/live/docks.ts` `web/src/live/fleet.ts` `web/src/main.ts` `web/src/ui/app.ts` `tests/` `cities/kelowna/tiles.env`; `cities/kelowna/audit/` and `cities/kelowna/static/city/coverage.json`, by their own programs; `docs/` |
| Depends on | nothing. The map-release role stands on main since pull request 112 |
| Tests | with main of pull requests 110, 111 and 112 in it and the new map, 30 December 2026: types clean; Kelowna 1,693 passed and 3 skipped, and `tests/governance.test.ts` 74 of 74 by itself; Boston 2,540 and 36; both builds; the 36 test files of the bake and the audit. The new map against the live one: 315 of 18,764 files differ in what they hold. Heights: none north of 41 km south of the middle; on reserves 14 tiles by Skaha Lake, only downward, 4.24 m at most, about 1.4 square km. Ground and trees north of there: only the tiles that hold one of the 215 fields. 40 tiles of distant buildings hold the same triangles in another order. The laser survey reads 338.1 m at 80 places along the shore; the map has 337.8 m. Looked at in Chromium with software drawing: the beach, the reserve's shore from above and from the water (a low bank of 1 to 2 m, as on any shore of the map without a beach, and no wall), the river, both lakes at once and an orchard with the new map by day in December; with the trial map before it also the marina, summer by day and night, and a phone's size. Not looked at: a real phone, and a graphics card's reflections |
| Next action | the user merges the pull request by hand: it carries the code and the map, which have to go live together. Then a look at the live site, and the user's word on Q118 and Q119 |
| Stopped at | `e96c9a6` |
| Done | the code of the page and of the bake, the settings, the list of 215 likely orchards and how it is made, the documents; the whole map baked, `bf6e420a76`, compared with the live one file by file, and pinned in `tiles.env`; the coverage audit made again for it; MAP-002, MAP-003 and MAP-050 set to complete on the user's word |
| Not done | the merge, which is the user's; a look at the live site; Skaha Lake does not follow its gauge, whose zero is not published where we looked |
| Reviewed | none yet |
| Defects | 215 fields came out, not the 237 of the assessment, by the same rule; where the other 22 went is not known. Some of the 215 may be vineyards all the same: 4 of 19 known vineyards pass the rule. Water can be mirrored about one level only: where both lakes are in view, the one with less of it in view has a fainter reflection, some metres out |
| Decisions | none open. The shore of the reserve Penticton 1: the user chose B on 30 December 2026: what the map had added there for the old level of the lake is taken off, and no survey is laid on it. A, its ground kept exactly as it was, left a wall of about 4 m along 3.3 of the 10.1 km of the shore |
| Ready to integrate | yes, by the user's own merge: a map release never goes by itself |
