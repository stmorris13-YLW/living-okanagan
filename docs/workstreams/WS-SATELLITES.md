# WS-SATELLITES

| Field | Value |
|---|---|
| Task | Bring the satellites back on the live site, which cannot reach CelesTrak from Render: a GitHub workflow fetches the orbits, the server reads its copy |
| Status | ready for validation |
| In short | live since pull request 38; a second change, for when CelesTrak does not answer GitHub, waits for the user |
| Branch | `claude/satellites` |
| Owner | the session `session_01VtiR9SZjpsZv4HcRemFxjL` |
| Owns | none |
| Interfaces | a new optional setting of the server, `SATELLITES_URL`; a branch `satellites` that only holds data |
| On main | pull request 38, seen working on the live site on 26 December 2026 |
| Kind | new |
| Session | `session_01VtiR9SZjpsZv4HcRemFxjL` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `.github/workflows/satellites.yml` `docs/KELOWNA.md` |
| Depends on | nothing |
| Tests | of the second change: its script with stand-ins for GitHub and CelesTrak, for a fresh, an older, an old and a missing copy, with CelesTrak answering, silent and answering nonsense; on GitHub, the run that finds the copy fresh and leaves it. Not seen on GitHub yet: a fetch by the new script, and the schedule |
| Next action | the user merges the second pull request by hand (it changes a workflow); then see that the branch `satellites` is renewed by the schedule |
