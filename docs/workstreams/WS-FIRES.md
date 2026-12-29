# WS-FIRES

| Field | Value |
|---|---|
| Task | the live wildfire feed fails now and then with HTTP 400 from the Province's map server; find out why and make it hold |
| Status | active |
| Branch | `claude/youthful-gauss-q5j28f` |
| Owner | the session `session_01VtiR9Q3y8a5VH7xU1Dhqyq` |
| Owns | none |
| Interfaces | the words of an HTTP error in `server/src/core/adapter.ts`, which every feed's health shows |
| On main | none |
| Kind | new |
| Queue item | none: the user asked for the repair directly |
| Authorisation | the user, 29 December 2026: "fix the live wildfires feed". Not: a pull request, a merge |
| Session | `session_01VtiR9Q3y8a5VH7xU1Dhqyq` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `cities/kelowna/adapters/env/wildfires.ts` `server/src/core/adapter.ts` `docs/FEED-FAILURES.md` `CHANGELOG.md` |
| Depends on | nothing. WS-DISCOVERY adds other lines to `docs/FEED-FAILURES.md` |
