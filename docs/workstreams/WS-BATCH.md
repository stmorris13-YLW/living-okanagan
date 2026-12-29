# WS-BATCH

| Field | Value |
|---|---|
| Task | ten items of the backlog side by side: Q002, Q003, Q006, Q008 and Q019 to Q024 |
| Status | active |
| In short | search, feeds that fail, the age of the weather, 44 park cards, the phone, the loading line, speed measuring and a check of the site built; seven assessments written |
| Branch | `claude/sharp-fermat-eyaz83` |
| Owner | the session `session_01VtiR9Qs4pJAKzZmtEp6FcU`, with an agent for each item |
| Owns | none |
| Interfaces | search in the page and what it lists (SI-01); a feed's behaviour when it fails, where the review finds it wrong |
| On main | all that was built and written, by pull requests 50 and 51, live since 29 December 2026. Not yet: the records of the queue |
| Kind | new |
| Queue item | `Q006` `Q019` `Q020` `Q025` `Q027` `Q028` `Q029` `Q030` `Q032` (built) and `Q002` `Q003` `Q008` `Q021` `Q022` `Q023` `Q024` (documents) |
| Authorisation | the user, 29 December 2026: these ten items with the scopes in the queue, all on this one branch although the rule is one task to a branch. Q006, Q019 and Q020 are built, the other seven are documents only. Later the same day: the bus lines of Q023, the credits and licence notes of Q002, Q025, parks of Lake Country and Coldstream, Q028, two faults of the layers, Q027, the age of the weather and warnings out of reach, the sentence about outlines (Q024), short names in search, the name the live server gives to data services (set on Render), bringing main into this branch, Q029, the phone, Q030, the first visit, the limits of the speed check, and a workflow that checks the site twice a day. Pull request 50, which the user merged. After it, Q032, coarse heights shown first, on the branch, with nothing live; then pull request 51 for it, which the user merged; then 13 items marked complete and old notes put right, by a pull request with documents only, without merging. Not: a merge, a map release, anything about reserves in Q024 |
| Session | LO · BATCH · Ten backlog items, `session_01VtiR9Qs4pJAKzZmtEp6FcU` |
| Worktree | the session's own container, with a local worktree for each item beside it. Nothing is pushed from those: finished work is brought together here |
| Agreed shared files | none owned by another |
| Modifies | `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/KELOWNA.md` `docs/ADAPTERS.md` `CHANGELOG.md` `shared/city.ts` `shared/model.ts` `server/src/core/` (adapter, http, runtime, store, stream) `server/src/main.ts` `server/src/intel/engine.ts` `server/src/adapters/` (aircraft, earth, sky, gtfs-rt) `web/src/live/field.ts` `web/src/ui/search.ts` and `web/src/ui/age.ts` (new) `web/src/engine/camera.ts` `web/src/engine/tiles.ts` `web/src/engine/download.ts` (new) `web/src/ui/dom.ts` `tools/bake/shapes.py` `tools/bake/cut.py` (new) `tools/dev/` (browser, perf, perf-judge, site) `.github/workflows/site.yml` (new) `cities/kelowna/city.json` `cities/kelowna/registry/sources.json` `cities/kelowna/places/lakecountry.json` `cities/kelowna/places/coldstream.json` `shared/heights.ts` (new) `server/src/core/coarse.ts` (new) `web/src/engine/` (land, new; codec, env, tile.worker) `web/src/live/` (burned, golf, outdoors, overlays, pastmaps, rinks, ski, tours, warmth, wind, wire) `web/vite.config.ts` `tools/get-city.sh` |
| Depends on | nothing |
| Tests | of Q032, on `8d7953e`: types; Kelowna 958 passed, 2 skipped; Boston 706 passed, 6 skipped; Seattle 695 passed, 5 skipped; Toronto 710 passed, 3 skipped; the builds of Kelowna, Boston and Seattle; `tools/get-city.sh` into an empty folder. In Chromium without a graphics card: first visits at 8 and 1.6 Mbit/s before and after; five views before and after, where all that is placed stands the same; the full file refused twice; the wind. The live site after the merge, on an imitated iPhone: the coarse heights first, the full ones 5 seconds later, no page errors. **Not tried: a real phone, Safari**, other cities on screen. What pull request 50 brought was tested on `8887c37` and `a82d1dd`. `cities/kelowna/audit/test_audit.py` fails, as it did before this work |
| Next action | the user tries the live map on a phone ([the steps](../PHONE-FAULTS.md#what-only-a-real-phone-can-show)) and says whether Q029, Q030 and Q032 are complete |
| Stopped at | `8d7953e`, live by pull request 51; after it, only documents |
| Done | all of it is on main. The user accepted 13 of the 16 items on 29 December 2026 |
| Not done | Q029, Q030 and Q032 wait for a trial on a real phone; what the documents propose and the user has not said yes to |
| Reviewed | by agents that did not build it, 29 December 2026: the shared code up to `ba8b22f` (five findings, one of them against the rule on First Nations reserves, put right in `0497848`); what came after, up to `c7e10e3` (seven findings, put right in `69ab9eb`); the phone and the loading line, up to `366e498` (twelve findings, put right in `efad97e` and `26dd194`). `26dd194` (seven findings, put right in the commit after the merge of main; the checker's trials were run again by the builder). Q032 by an agent that did not build it, 29 December 2026: one fault, the lines of the wind, and four small points; the fault and three of the points are put right in `8d7953e` and tested by the builder only |
| Defects | the bus lines are whole only from the next map release; [the phone's faults](../PHONE-FAULTS.md); `tools/bake/pipes.mjs` writes over `o/meta.json`; W.A.C. Bennett's clock tower is in the search twice |
| Decisions | whether Q029, Q030 and Q032 are complete; the layers ([steps](../LAYER-ARCHITECTURE.md#the-steps)) |
| Ready to integrate | yes: documents only. The merge is the user's |
