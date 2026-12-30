# WS-SHOREFIXES

| Field | Value |
|---|---|
| Task | three faults in the map itself, for the next map release: no sand at Kinsmen Park; at Tugboat Bay the washrooms lose the name of the concession, and their serving windows |
| Status | ready for validation |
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
| Next action | the user merges the draft pull request; then, if the user wants it, a trial bake to look at the shore at Kinsmen |
| Stopped at | `7f520c6` |
| Done | the three fixes in the code of the bake, and two tests |
| Not done | the map release, and with it, in `cities/kelowna/places/beaches.json`: the card of Kinsmen Beach no longer says that the sand drawn is wrong, nor that the slope of the bed is representative (no bed is drawn without a beach), and its name and kind, a beach, are looked at again; the card of the Waterfront Park washrooms no longer speaks of serving windows. Not before: until then these are true |
| Reviewed | an agent that built none of it, 30 December 2026, by the code, the City's park outlines and the tiles of an earlier release: both fixes do what they say; what it found is under Defects and Not done |
| Defects | 1. **Look at this before the release:** without the band the ground at Kinsmen falls back to the grid of 31 m, median 342.4 m. At a full lake (342.48 m) about 1,000 m² of lawn, up to 13 m inland, may lie under water; at 342.0 m none. Measured on tiles two releases old. 2. About 29 m² of the beach that the map data has to the north still reaches into the park. 3. Since pull request 83 a test on main fails, `test_every_building_of_ours_has_a_card_of_its_very_name`; GitHub does not run it; this branch puts it right |
| Decisions | none |
| Ready to integrate | yes, as code: the user said yes to the draft pull request, its merge is the user's own. A release needs a look at the shore first |
