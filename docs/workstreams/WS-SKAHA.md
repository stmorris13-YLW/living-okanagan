# WS-SKAHA

| Field | Value |
|---|---|
| Task | Q118 and Q119 (MAP-014, MAP-024): Skaha Lake as its own water at its surveyed level, with its shore and the river that falls to it; the fields that are likely orchards drawn as orchards; and their one map release |
| Status | complete |
| In short | Skaha Lake at its real level, and Kelowna's likely orchards drawn as orchards |
| Branch | `claude/fervent-newton-q6tuib` |
| Owner | the session `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Owns | none |
| Interfaces | SI-04 and SI-09: `sheet` in `lakes` of `cities/kelowna/city.json`; `rivers` in `bake.json`; `orchards.json` in the city's folder. All optional: a city without them stays as it was |
| On main | all of it: pull request 114 (`0e7908a`), live with the map `bf6e420a76` since 30 December 2026 |
| Kind | new |
| Queue item | `Q118` `Q119` |
| Authorisation | the user, 30 December 2026. Asked "Do you approve building items 1 to 4, including one map release for Skaha Lake and the orchard fields?", after a plan of three pull requests of which they approve each merge: "Go for it". Covers step 6 of docs/LAKES-ASSESSMENT.md, step 6 of docs/FARMLAND-ASSESSMENT.md, one map release for the two, and this pull request. Then, the same day, asked "Do you approve option B, lowering the drawn ground along the Penticton reserve's shore on Skaha Lake by up to about 4 m?", and whether MAP-002, MAP-003 and MAP-050 are accepted as complete: "Yes and yes". Last, with the measured figures before them, asked "Do you approve lowering all 140 hectares of the Penticton reserve's low ground, by up to 4.2 m, and publishing map `bf6e420a76` to the `tiles` branch with that change in it?": "Yep". Not: a merge, another release, or any other change to the ground of a reserve |
| Session | `session_01VtiR9Sge4wq4oSoh9LX2xx` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/city.json` `cities/kelowna/bake.json` `cities/kelowna/orchards.json` `cities/kelowna/bake/` `cities/kelowna/tests/` `cities/kelowna/registry/map.json` `tools/bake/` `shared/city.ts` `web/src/engine/` `web/src/live/docks.ts` `web/src/live/fleet.ts` `web/src/main.ts` `web/src/ui/app.ts` `tests/` `cities/kelowna/tiles.env`; `cities/kelowna/audit/` and `cities/kelowna/static/city/coverage.json`, by their own programs; `docs/` |
| Depends on | nothing |
| Tests | with main of pull requests 110, 111 and 112 in it and the new map, 30 December 2026: types clean; Kelowna 1,693 passed and 3 skipped, and `tests/governance.test.ts` 74 of 74 by itself; Boston 2,540 and 36; both builds; the 36 test files of the bake and the audit. The new map against the live one: 315 of 18,764 files differ in what they hold. Heights: none north of 41 km south of the middle; on reserves only downward, 4.24 m at most and 1.1 m in the middle, over 140 ha of Penticton 1: 24 ha within 400 m of the lake, 117 ha farther off on the flat by the river, up to 5.5 km; about 210 buildings stand on it, 151 of them on ground that sank by more than 1 m. Ground and trees north of there: only the tiles that hold one of the 215 fields. 42 tiles of distant buildings hold the same triangles in another order. The laser survey reads 338.1 m at 80 places along the shore; the map has 337.8 m. Looked at in Chromium with software drawing: the beach, the reserve's shore from above and from the water (a low bank of 1 to 2 m, as on any shore of the map without a beach, and no wall), the river, both lakes at once and an orchard with the new map by day in December; with the trial map before it also the marina, summer by day and night, and a phone's size. Not looked at: a real phone, and a graphics card's reflections |
| Next action | none. The user accepted Q118 and Q119 on 30 December 2026 |
| Stopped at | `4203b82`; after it only this entry changed |
| Done | the code of the page and of the bake, the settings, the list of 215 likely orchards and how it is made, the documents; the whole map baked, `bf6e420a76`, compared with the live one file by file, and pinned in `tiles.env`; the coverage audit made again for it; MAP-002, MAP-003 and MAP-050 set to complete on the user's word |
| Not done | Skaha Lake does not follow its gauge, whose zero is not published where we looked |
| Reviewed | `4203b82`, by second-agent: nothing open. It had read the whole at `b564e53` and found that the reserve's ground sinks far beyond the shore, which was put to the user with the figures and accepted (Decisions); here it read the four documents changed since. Outside Skaha's surroundings only tiles with one of the 215 fields differ, the packed file matches the baked map, and the seven findings on `e96c9a6` are settled. Not looked at by it: the screen, the full suites |
| Defects | 215 fields came out, not the 237 of the assessment, by the same rule; where the other 22 went is not known. Some of the 215 may be vineyards all the same: 4 of 19 known vineyards pass the rule. Water can be mirrored about one level only: where both lakes are in view, the one with less of it in view has a fainter reflection, some metres out |
| Decisions | none open. The low ground of Penticton 1, 140 ha: the user first chose B on 30 December 2026, for the shore; when the finished map proved to lower the flat by the river as well, they were asked again with the figures and accepted all of it. What the map had added there for the old level of the lake is taken off, and no survey is laid on it. A, its ground kept exactly as it was, left a wall of about 4 m along 3.3 of the 10.1 km of the shore |
| Ready to integrate | it is on main. Seen on the live site after the merge, in a desktop browser: the beach, the river mouth, the reserve's shore and an orchard under snow. Not seen on a real phone |
