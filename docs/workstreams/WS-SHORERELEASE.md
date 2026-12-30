# WS-SHORERELEASE

| Field | Value |
|---|---|
| Task | the map release with the shore at Kinsmen Park and along Knox Mountain: build the whole map, compare it with the live one, correct two cards, and show the user the result before anything is published |
| Status | active |
| Branch | `claude/shorerelease-role`, for the role; the release itself is on `claude/kinsmen-knox-release` |
| Owner | the session `session_01VtiR9S6BsxU6hh634NPs27` |
| Owns | none |
| Interfaces | none |
| On main | none |
| Kind | new |
| Queue item | `Q083` |
| Authorisation | the user, 30 December 2026: "Yes" to preparing the map release, with nothing published before they approve it; then, after the comparison and the pictures, "Do it" to this release: a pull request that names this workstream as map-release owner for this one map and, once they have merged it, publishing the map file and opening the release pull request, with the two cards. Q083 is the item it finishes. Not: a merge, which is the user's, or any other release |
| Session | `session_01VtiR9S6BsxU6hh634NPs27` |
| Worktree | the session's own container |
| Agreed shared files | none |
| Modifies | `docs/WORKTREE-REGISTER.md` (the role), `tests/governance.test.ts` (the one line that says who has it) |
| Depends on | the role of map-release owner, which counts once it stands on main |
| Tests | on `b93d12a`: types, Kelowna 1591 passed and 3 skipped, Boston 1076 passed and 36 skipped, the Kelowna build |
| Next action | the user merges the pull request that gives the role; then package, publish, check the download, and open the release |
| Stopped at | `b93d12a` |
| Done | the role, for one release |
| Not done | the release: the map is built, compared and looked at, on `claude/kinsmen-knox-release`, whose record says how; it is not packed or published |
| Reviewed | none yet |
| Defects | none known of the role; those of the map are told on its branch |
| Decisions | none: the user said yes to the release |
| Ready to integrate | the role: yes. The rest: no, the cards go live only together with the map |
