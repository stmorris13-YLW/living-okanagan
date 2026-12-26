# WS-SATELLITES

| Field | Value |
|---|---|
| Task | Bring the satellites back on the live site, which cannot reach CelesTrak from Render: a GitHub workflow fetches the orbits, the server reads its copy |
| Status | active |
| In short | satellites by way of GitHub; being tried out |
| Branch | `claude/satellites` |
| Owner | the session `session_01VtiR9SZjpsZv4HcRemFxjL` |
| Owns | none |
| Interfaces | a new optional setting of the server, `SATELLITES_URL`; a branch `satellites` that only holds data |
| On main | none |
| Kind | new |
| Session | `session_01VtiR9SZjpsZv4HcRemFxjL` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `server/src/adapters/science/sky.ts` `render.yaml` `.env.example` `registry/engine.json` `docs/KELOWNA.md` `CHANGELOG.md` |
| Depends on | nothing |
| Tests | none yet |
| Next action | see whether GitHub's machines can reach CelesTrak |
