# WS-BATCH

| Field | Value |
|---|---|
| Task | ten items of the backlog side by side: Q002, Q003, Q006, Q008 and Q019 to Q024 |
| Status | active |
| In short | search, feeds that fail, the age of the weather, 44 park cards and speed measuring built; seven assessments written |
| Branch | `claude/sharp-fermat-eyaz83` |
| Owner | the session `session_01VtiR9Qs4pJAKzZmtEp6FcU`, with an agent for each item |
| Owns | `web/src/main.ts` `web/src/ui/app.ts` `web/src/style.css` `web/src/ui/place.ts` `web/src/live/layers.ts` (while Q006 is in progress: the user's rule of 25 December 2026, "Who holds the shared files" in the work queue) |
| Interfaces | search in the page and what it lists (SI-01); a feed's behaviour when it fails, where the review finds it wrong |
| On main | none |
| Kind | new |
| Queue item | `Q006` `Q019` `Q020` `Q025` `Q027` `Q028` `Q029` `Q030` (built) and `Q002` `Q003` `Q008` `Q021` `Q022` `Q023` `Q024` (documents) |
| Authorisation | the user, 29 December 2026: these ten items with the scopes in the queue, all on this one branch although the rule is one task to a branch. Q006, Q019 and Q020 are built, the other seven are documents only. Later the same day: the bus lines of Q023, the credits and licence notes of Q002, Q025, parks of Lake Country and Coldstream, Q028, two faults of the layers, Q027, the age of the weather and warnings out of reach, the sentence about outlines (Q024), short names in search, the name the live server gives to data services (set on Render), bringing main into this branch, Q029, the phone, Q030, the first visit, the limits of the speed check, and a workflow that checks the site twice a day. Not: a pull request, a merge, a map release, anything about reserves in Q024 |
| Session | LO · BATCH · Ten backlog items, `session_01VtiR9Qs4pJAKzZmtEp6FcU` |
| Worktree | the session's own container, with a local worktree for each item beside it. Nothing is pushed from those: finished work is brought together here |
| Agreed shared files | none owned by another |
| Modifies | `docs/WORK-QUEUE.md` `docs/PRODUCT-BACKLOG.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/GEOGRAPHIC-OPPORTUNITIES.md` `docs/KELOWNA.md` `docs/ADAPTERS.md` `CHANGELOG.md` `shared/city.ts` `shared/model.ts` `server/src/core/` (adapter, http, runtime, store, stream) `server/src/main.ts` `server/src/intel/engine.ts` `server/src/adapters/` (aircraft, earth, sky, gtfs-rt) `web/src/live/field.ts` `web/src/ui/search.ts` and `web/src/ui/age.ts` (new) `tools/bake/shapes.py` `tools/bake/cut.py` (new) `tools/dev/` (browser, perf, perf-judge, site) `cities/kelowna/city.json` `cities/kelowna/registry/sources.json` `cities/kelowna/places/lakecountry.json` `cities/kelowna/places/coldstream.json` |
| Depends on | nothing |
| Tests | on `c7e10e3`: Kelowna and Boston in full on `0497848` (916 passed, 2 skipped; 665 passed, 6 skipped), and types; since then only tools and documents, whose tests pass. All 23 tests of the bake with `CITY=kelowna`. The ten views on `c6656d6`: nothing heavier. Seen on screen, without live feeds, at computer and phone size: the search, the sentence about outlines, a failed file of names, the weather line, the hill figure and the warnings line. Not looked at: the new park cards in summer light, another city, a real phone. **Not run: a full build**, which waits for main to be brought in (17 commits). `cities/kelowna/audit/test_audit.py` fails, as it did before this work |
| Next action | bring in main, when the user agrees; then the tests and the builds of Kelowna and Boston |
| Stopped at | `c7e10e3` |
| Done | all ten items, and Q025, Q027 and Q028 |
| Not done | what the documents propose and the user has not said yes to |
| Reviewed | the shared code up to `ba8b22f` by a second agent that did not build it, 29 December 2026: five findings, one of them against the rule on First Nations reserves, all put right in `0497848`. A second check, of what came after, is under way |
| Defects | the bus lines are whole only from the next map release; [the phone's faults](../PHONE-FAULTS.md); `tools/bake/pipes.mjs` writes over `o/meta.json`; W.A.C. Bennett's clock tower is in the search twice |
| Decisions | bringing in main; phone steps 1 to 3 and the first visit ([questions](../PHONE-FAULTS.md#what-you-have-to-decide)); the limits and a daily check ([questions](../PERFORMANCE.md#what-you-have-to-decide)); the layers ([steps](../LAYER-ARCHITECTURE.md#the-steps)) |
| Ready to integrate | no: main has to be brought in and the builds run |
