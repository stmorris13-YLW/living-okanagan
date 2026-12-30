# WS-SHOREFIXES

| Field | Value |
|---|---|
| Task | three faults in the map itself, for the next map release: no sand at Kinsmen Park; at Tugboat Bay the washrooms lose the name of the concession, and their serving windows |
| Status | active |
| Branch | `claude/shore-map-fixes` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | none |
| On main | none |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: yes to preparing the three fixes on a new branch from main, without baking or publishing a map. To be asked before any pull request. Not: a merge, a map release |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/bake/waterfront.py` `cities/kelowna/bake/beachside.py` `cities/kelowna/bake/test_waterfront.py` `docs/WORK-QUEUE.md` `docs/workstreams/WS-KINSMENCARD.md` (this session's own, closed after its merge) |
| Depends on | a map release, whoever makes it |
| Tests | the 14 files of `cities/kelowna/bake/test_*.py` pass; types clean; Kelowna 1377 passed, 2 skipped; the Kelowna build passes. The two new tests fail on the code before. The building, drawn roughly from its model before and after: three doors, no windows. Not done: a bake, so the shore at Kinsmen has not been seen |
| Next action | an independent check is running; then the user says whether a pull request is to be opened |
| Stopped at | `d7f76a3` |
| Done | the three fixes in the code of the bake, and two tests |
| Not done | the map release. With it, in `cities/kelowna/places/beaches.json`: the card of Kinsmen Beach no longer says that the sand drawn is wrong, nor that of the Waterfront Park washrooms its serving windows; not before, because until then both are true |
| Reviewed | nobody yet |
| Defects | since pull request 83 a test on main fails, `test_every_building_of_ours_has_a_card_of_its_very_name` in `cities/kelowna/bake/test_waterfront.py`: the card of the concession no longer fits the model of that name. GitHub does not run these tests. This branch puts it right |
| Decisions | none |
| Ready to integrate | no: not tested yet |
