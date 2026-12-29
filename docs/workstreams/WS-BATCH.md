# WS-BATCH

| Field | Value |
|---|---|
| Task | ten items of the backlog side by side: Q002, Q003, Q006, Q008 and Q019 to Q024 |
| Status | active |
| In short | search, feeds that fail, the age of the weather, 44 park cards, the phone, the loading line, speed measuring and a check of the site built; seven assessments written |
| Branch | `claude/sharp-fermat-eyaz83` |
| Owner | the session `session_01VtiR9Qs4pJAKzZmtEp6FcU`, with an agent for each item |
| Owns | `web/src/main.ts` `web/src/ui/app.ts` `web/src/style.css` `web/src/ui/place.ts` `web/src/live/layers.ts` (while Q006 is in progress: the user's rule of 25 December 2026, "Who holds the shared files" in the work queue) |
| Interfaces | search in the page and what it lists (SI-01); a feed's behaviour when it fails, where the review finds it wrong |
| On main | all of it but Q031, by pull request 50, live since 29 December 2026, 05:32 UTC |
| Kind | new |
| Queue item | `Q006` `Q019` `Q020` `Q025` `Q027` `Q028` `Q029` `Q030` (built), `Q031` (being built) and `Q002` `Q003` `Q008` `Q021` `Q022` `Q023` `Q024` (documents) |
| Authorisation | the user, 29 December 2026: these ten items with the scopes in the queue, all on this one branch although the rule is one task to a branch. Q006, Q019 and Q020 are built, the other seven are documents only. Later the same day: the bus lines of Q023, the credits and licence notes of Q002, Q025, parks of Lake Country and Coldstream, Q028, two faults of the layers, Q027, the age of the weather and warnings out of reach, the sentence about outlines (Q024), short names in search, the name the live server gives to data services (set on Render), bringing main into this branch, Q029, the phone, Q030, the first visit, the limits of the speed check, and a workflow that checks the site twice a day. Pull request 50, which the user merged. After it, Q031, coarse heights shown first, on the branch, with nothing live. Not: another pull request, a merge, a map release, anything about reserves in Q024 |
| Session | LO · BATCH · Ten backlog items, `session_01VtiR9Qs4pJAKzZmtEp6FcU` |
| Worktree | the session's own container, with a local worktree for each item beside it. Nothing is pushed from those: finished work is brought together here |
| Agreed shared files | none owned by another |
| Modifies | `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/KELOWNA.md` `docs/ADAPTERS.md` `CHANGELOG.md` `shared/city.ts` `shared/model.ts` `server/src/core/` (adapter, http, runtime, store, stream) `server/src/main.ts` `server/src/intel/engine.ts` `server/src/adapters/` (aircraft, earth, sky, gtfs-rt) `web/src/live/field.ts` `web/src/ui/search.ts` and `web/src/ui/age.ts` (new) `web/src/engine/camera.ts` `web/src/engine/tiles.ts` `web/src/engine/download.ts` (new) `web/src/ui/dom.ts` `tools/bake/shapes.py` `tools/bake/cut.py` (new) `tools/dev/` (browser, perf, perf-judge, site) `.github/workflows/site.yml` (new) `cities/kelowna/city.json` `cities/kelowna/registry/sources.json` `cities/kelowna/places/lakecountry.json` `cities/kelowna/places/coldstream.json` |
| Depends on | nothing |
| Tests | with main at `5a6204a` and its map `c71a60c715` in: types; Kelowna 945 passed, 2 skipped; Boston 693 passed, 6 skipped; Seattle 682 passed, 5 skipped; Toronto 697 passed, 3 skipped; the builds of Kelowna, Boston and Seattle, on `8887c37`: after it only a test changed, which needed what Node 20 has not, and passes there now; all 24 test files of the bake with `CITY=kelowna`. Seen on screen, without live feeds, in Chromium only: small and large iPhone and Android, imitated, both ways up, a tablet, and a computer. The ten views on the new map: no counted number more than 3 % from the first results; kept. **Not tried: a real phone, Safari**, live buses on a phone, other cities on screen. `cities/kelowna/audit/test_audit.py` fails, as it did before this work |
| Next action | build Q031: coarse heights first, the full ones after |
| Stopped at | `a82d1dd`; after it, only this record. The pull request to main, 50, was opened on the user's yes of 29 December 2026, and is watched on their yes until it is merged |
| Done | all ten items, and Q025, Q027, Q028, Q029 and Q030; main is in, as the user agreed |
| Not done | what the documents propose and the user has not said yes to |
| Reviewed | by agents that did not build it, 29 December 2026: the shared code up to `ba8b22f` (five findings, one of them against the rule on First Nations reserves, put right in `0497848`); what came after, up to `c7e10e3` (seven findings, put right in `69ab9eb`); the phone and the loading line, up to `366e498` (twelve findings, put right in `efad97e` and `26dd194`). `26dd194` (seven findings, put right in the commit after the merge of main; the checker's trials were run again by the builder) |
| Defects | the bus lines are whole only from the next map release; [the phone's faults](../PHONE-FAULTS.md); `tools/bake/pipes.mjs` writes over `o/meta.json`; W.A.C. Bennett's clock tower is in the search twice |
| Decisions | the merge; coarse heights shown first ([questions](../PHONE-FAULTS.md#what-you-have-to-decide)); the layers ([steps](../LAYER-ARCHITECTURE.md#the-steps)) |
| Ready to integrate | what pull request 50 brought is on main. Q031 not yet |
