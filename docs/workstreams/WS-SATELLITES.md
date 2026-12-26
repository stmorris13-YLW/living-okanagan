# WS-SATELLITES

| Field | Value |
|---|---|
| Task | Bring the satellites back on the live site, which cannot reach CelesTrak from Render: a GitHub workflow fetches the orbits, the server reads its copy |
| Status | ready for validation |
| In short | satellites by way of GitHub; waits for the user to put it live |
| Branch | `claude/satellites` |
| Owner | the session `session_01VtiR9SZjpsZv4HcRemFxjL` |
| Owns | none |
| Interfaces | a new optional setting of the server, `SATELLITES_URL`; a branch `satellites` that only holds data |
| On main | none |
| Kind | new |
| Session | `session_01VtiR9SZjpsZv4HcRemFxjL` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `.github/workflows/satellites.yml` `tests/satellites.test.ts` `server/src/adapters/science/sky.ts` `render.yaml` `.env.example` `registry/engine.json` `docs/KELOWNA.md` `CHANGELOG.md` |
| Depends on | nothing |
| Tests | types; all tests and the build for Kelowna, Boston and Seattle. The workflow ran on GitHub from this branch and made the branch `satellites` (17 and 155 objects). The server, on a machine that cannot reach CelesTrak: "fetch failed" without the setting, 6 satellites and 8 passes with it. The Kelowna build in Chromium with the published map: the passes come up in the search, and one in City activity when the clock is set to it. Not looked at: the marks of the satellites themselves (layer "Internet & radio", off at first), a phone, the schedule, Render |
| Next action | the user merges the pull request by hand (it changes a workflow and `render.yaml`), then `/api/sources` on the site should say `ok` for `celestrak` |
