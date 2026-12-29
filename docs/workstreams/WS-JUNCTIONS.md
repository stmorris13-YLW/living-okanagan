# WS-JUNCTIONS

| Field | Value |
|---|---|
| Task | Streets look wrong where they meet: (1) pavement drawn over the road at the edges of map tiles, (2) centre lines that run into a junction outside the detailed neighbourhoods, (3) lamp light that breaks off at hard edges in a junction at night |
| Status | active |
| Branch | `claude/determined-allen-svvcz4` |
| Owner | the session `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Owns | none |
| Interfaces | how the page draws a tile's streets; the street bits of docs/SHARED-NUMBERS.md (bit 128 used in more places, no new bit; the document itself is owned by WS-GOVERNANCE and not changed). For every city |
| On main | none |
| Kind | new |
| Queue item | none: a fault the user saw downtown at night |
| Authorisation | the user, 29 December 2026: "Begin on 1 2 and 3". Work on this branch only: no pull request, no merge, no map release |
| Session | "Road junctions", `session_01VtiR9PH7sCyCzsGznpF7rG` |
| Worktree | the session's own container |
| Agreed shared files | none: `web/src/engine/ground.ts`, `web/src/engine/tiles.ts` and `tools/bake/bake.py` have no owner |
| Modifies | `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/streets.ts` `tests/streets.test.ts` `tools/bake/bake.py` `tools/bake/detail.py` `tools/bake/test_detail.py` `CHANGELOG.md` |
| Depends on | a map release, for (2) only |
| Tests | none yet |
| Next action | (3) in the page |
| Stopped at | `8fbeb71` |
| Done | nothing yet |
| Not done | all three |
| Reviewed | nobody yet |
| Defects | pale triangles over the road in Glenmore, probably the ground showing through; not part of this task |
| Decisions | none |
| Ready to integrate | no: not built |
