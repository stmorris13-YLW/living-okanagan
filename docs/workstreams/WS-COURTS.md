# WS-COURTS

| Field | Value |
|---|---|
| Task | Courts, trails, docks, wineries, breweries, cideries and lake level |
| Kind | transition |
| Status | complete |
| In short | new work: main first |
| On main | all of it |
| Session | "Courts, trails, docks and wineries details", `session_01VtiR9Sw7DbVfU769J7td4T`. Verified session: idle, nothing unpushed |
| Branch | `claude/confident-darwin-qfntw6` |
| Worktree | the session's own container (reported clean) |
| Owner | that session |
| Owns | not agreed |
| Modifies | `cities/kelowna/outdoors.json` `cities/kelowna/static/city/outdoors.json` `tools/bake/outdoors.py` `tools/bake/test_outdoors.py` `web/src/live/courts.ts` `web/src/live/docks.ts` `web/src/live/trails.ts` `web/src/live/outdoors.ts` `web/src/engine/tiles.ts` `web/src/engine/props.ts` `web/src/live/world.ts` `web/src/main.ts` `web/src/ui/app.ts` `web/src/style.css` |
| Interfaces | `tiles.ts`: new `water()` and `moored()`; `world.ts`: a new kind of mark; `app.ts`: longer place cards and search entries; `props.ts`: boat height, in every city |
| Depends on | WS-GOLF, for the three files that conflict; a map release, for Skaha Lake's level |
| Against main | verified on GitHub: `eba64be`, 2 ahead, 0 behind |
| Tests | reported: types pass, `test_outdoors.py` 13 of 13, 310 passed and 2 skipped (Kelowna), 2 failed (Boston, on a machine that holds Kelowna's map). None yet for the new drawing code |
| Risks | lake level is not started. Trails, cards, search, winter, night and phones have not been looked at |
| Can resume | with limited coordination: its own files freely, but not `main.ts`, `style.css` or `app.ts` before GOLF is settled, nor Mission Recreation Park |
| Next action | none here: closed by the user on 30 December 2026; what was left is Q137 (brought up to date by WS-AUDIT on the user's yes of 30 December 2026; the rest of this entry is as its session left it) |
