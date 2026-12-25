# WS-SHARPNESS

| Field | Value |
|---|---|
| Task | The map is fuzzy on phones: draw it at two pixels a point, and keep the resolution on a display held at 30 frames a second |
| Status | ready for validation |
| In short | ready for validation: not yet tried on a real phone |
| Branch | `claude/phone-sharpness` |
| Owner | the session `session_01VtiR9SdaX5rNCZWQCRKiTf` |
| Owns | none |
| Interfaces | `SETTINGS.low.dpr` is 2, was 1.5; the automatic quality times the display before it gives way at 30 frames a second. For every city |
| On main | none |
| Kind | new |
| Session | "Map fuzziness", `session_01VtiR9SdaX5rNCZWQCRKiTf` |
| Worktree | the session's own container |
| Agreed shared files | none: `web/src/engine/device.ts` and `web/src/engine/engine.ts` have no owner |
| Modifies | `web/src/engine/device.ts` `web/src/engine/engine.ts` `tests/pace.test.ts` `CHANGELOG.md` |
| Depends on | nothing |
| Tests | types; all tests and the page build for Kelowna and Boston. The Kelowna build in Chromium as an emulated iPhone (software drawing), with the live map: 786x1704 drawn, was 590x1278; fine detail kept at two places 28%, was 13%; frame loop held at 30, let go to 60, and with a machine that is slow. Not tried on a real phone: smoothness, heat and Low Power Mode are unknown |
| Next action | the user tries "Medium" under Rendering on a phone, which draws as many pixels, then decides on a pull request to main |
