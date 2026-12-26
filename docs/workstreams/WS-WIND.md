# WS-WIND

| Field | Value |
|---|---|
| Task | Turn the wind overlay ("Wind over the ground") off by default |
| Status | ready for validation |
| In short | the wind overlay starts off; waits for the user to put it live |
| Branch | `claude/wind-off` |
| Owner | the session `session_01VtiR9Sm8SkhqG3ZDH1d6aM` |
| Owns | none |
| Interfaces | the `wind` layer starts off, for every city; `lb.windOff` in the browser's storage marks that an older saved "on" was forgotten |
| On main | none |
| Kind | new |
| Session | "Wind overlay default setting", `session_01VtiR9Sm8SkhqG3ZDH1d6aM` |
| Worktree | the session's own container |
| Agreed shared files | none: `web/src/main.ts` and `web/src/live/layers.ts` have no owner |
| Modifies | `web/src/main.ts` `web/src/live/layers.ts` `docs/IOT.md` `CHANGELOG.md` |
| Depends on | nothing |
| Tests | types; all tests and the build for Kelowna and Boston. The Kelowna build in Chromium with the published map: the switch is off for a new visitor and for one with an older saved "on", other choices are kept, and it stays on after a reload once switched on. Not tried on a phone |
| Next action | the user decides on a pull request to main |
