# WS-NORTHEND

| Field | Value |
|---|---|
| Task | The North End and Knox Mountain: landmarks and close detail |
| Kind | transition |
| Status | checkpointed, paused |
| In short | under way; must coordinate shared files |
| On main | all but its newest commits |
| Session | "North end and Knox mountain development", `session_01VtiR9QKajLqiqJSjkiikDn`. Verified session: idle |
| Branch | `claude/magical-brahmagupta-rc30dv` |
| Worktree | the session's own container (not checked since the push) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `tools/bake/bake.py` `tools/bake/codec.py` `tools/bake/finer.py` `tools/bake/test_finer.py` `web/src/engine/env.ts` `web/src/engine/ground.ts` `web/src/engine/tiles.ts` `web/src/engine/finer.ts` `cities/kelowna/bake/opendata.py` `cities/kelowna/bake/ground.py` `cities/kelowna/bake/cover.py` `cities/kelowna/bake/crowns.py` |
| Interfaces | no new numbers; the `ground` (heights, not cover), `cover` and `crowns` bake hooks; `height()` in the bake and the page; `fine` in `meta.json`; new `fine_*.bin` and `cover_*.bin` files |
| Depends on | nothing |
| Against main | verified on GitHub: `14072cf`, one commit, 1 ahead, 0 behind; exactly the 12 files listed above |
| Tests | run on `14072cf`: types, Kelowna's tests (308 passed, 4 skipped) and the bake's own tests pass. No bake or build. The session's report: types pass, 310 passed and 2 skipped (Kelowna), 70 bake tests, 2 failed (Boston, the same two on a clean main). The new shader has never been run |
| Risks | The canopy data is CC BY 4.0 and needs its credit before release |
| Can resume | when the user says so; must coordinate shared files |
| Next action | wait for the user. Then look at the second test bake |
