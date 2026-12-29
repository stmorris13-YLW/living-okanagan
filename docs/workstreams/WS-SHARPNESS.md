# WS-SHARPNESS

| Field | Value |
|---|---|
| Task | The map is fuzzy on phones: draw it at two pixels a point, and keep the resolution on a display held at 30 frames a second |
| Status | complete |
| In short | complete: phones drawn sharper and kept smooth, both live |
| Branch | `claude/phone-sharpness` |
| Owner | the session `session_01VtiR9SdaX5rNCZWQCRKiTf` |
| Owns | none |
| Interfaces | `SETTINGS.low.dpr` is 2, was 1.5; the automatic quality times the display before it gives way at 30 frames a second, never takes a phone past `low`, and gives way sooner on phones. For every city |
| On main | pull requests 32 (sharper) and 34 (smoother) |
| Kind | new |
| Session | "Map fuzziness", `session_01VtiR9SdaX5rNCZWQCRKiTf` |
| Worktree | the session's own container |
| Agreed shared files | none: `web/src/engine/device.ts` and `web/src/engine/engine.ts` have no owner |
| Modifies | `web/src/engine/device.ts` `web/src/engine/engine.ts` `tests/pace.test.ts` `CHANGELOG.md` |
| Depends on | nothing |
| Tests | types; all tests and the page build for Kelowna, Boston and Seattle. The Kelowna build in Chromium as an emulated iPhone: with the drawing stubbed, a phone that misses one frame in seven settles at 80% resolution within 9 s. On an iPhone 16 the user saw "a little" stutter with what pull request 32 put live; with pull request 34 live the user calls it "much better". Low Power Mode and heat: not reported on |
| Next action | none |
