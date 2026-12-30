# WS-CYCLING

| Field | Value |
|---|---|
| Task | Kelowna's cycling network made whole: lines name their street where the City does, unpaved paths apart from paved ones, kinds told apart by more than colour, joined with the rail trails, a key on the map and one press to show it all; and Vernon, Penticton and West Kelowna in the backlog |
| Status | active |
| In short | Kelowna's cycling network with names, a key and one press to show it |
| Branch | `claude/practical-davinci-pmyr4x` |
| Owner | the session `session_01VtiR9S6GqeFvScmTrZgJMn` |
| Owns | none |
| Interfaces | `o/meta.json` (SI-03): optional `keys`, more keys to lines like the one `key` there is, which stays as it is; `thick` of a key becomes optional. A new overlay `unpavedpaths`, taken out of `sharedpaths` |
| On main | none |
| Kind | new |
| Queue item | `Q114` |
| Authorisation | the user, 30 December 2026: "Map and add the extensive bike network to Kelowna. Add to the backlog that this needs to be done for Vernon, Penticton and West Kelowna too." Under the standing request of the same day this covers its pull request, as a draft and then ready. The three towns are for the backlog, not to be built. Not: the merge, a map release |
| Session | `session_01VtiR9S6GqeFvScmTrZgJMn` |
| Worktree | the session's own container |
| Agreed shared files | none needed: looked at on 30 December 2026 after a fetch. No other branch changes the cycling files, `overlays.ts` or `keys.ts`. WS-PRESSES and WS-TRAFFIC change other lines of `app.ts` and `main.ts`, and WS-PRESSES other rows of the queue: whoever is second keeps both |
| Modifies | `cities/kelowna/bake/cycling.mjs` `cities/kelowna/static/city/o/` `cities/kelowna/city.json` `cities/kelowna/registry/sources.json` `cities/kelowna/tests/cycling.test.ts` `cities/kelowna/tests/eyes.test.ts` `cities/kelowna/tests/layers.txt` `cities/kelowna/tests/page-layers.json` `web/src/live/overlays.ts` `web/src/ui/keys.ts` `web/src/ui/app.ts` `tests/overlays.test.ts` `docs/PRODUCT-BACKLOG.md` `docs/WORK-QUEUE.md` `docs/PRODUCT-DEPENDENCIES.md` `docs/DISCOVERY-DATA.md` `docs/NEW_CITY.md` |
| Depends on | nothing |
| Tests | not yet |
| Next action | make the layers again with names |
