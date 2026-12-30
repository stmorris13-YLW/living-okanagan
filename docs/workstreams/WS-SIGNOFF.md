# WS-SIGNOFF

| Field | Value |
|---|---|
| Task | Record the user's sign-off of the finished items of the queue |
| Status | ready for validation |
| In short | 41 items accepted by the user, three held back with the reason; documents only |
| Branch | `claude/awesome-cori-rzy7zo` |
| Owner | the session `session_01VtiR9S4QimRQa6u4kSP2QK` |
| Owns | none |
| Interfaces | none: documents only |
| On main | none |
| Kind | new |
| Queue item | none: it closes the records of others |
| Authorisation | the user, 30 December 2026: "Sign off all finished builds". Read as: the items that are on main and wait for their acceptance are complete, where they meet their own "Accepted when". Not read as: a merge, the label `merge-approved`, a map release, closing an issue, or a yes to what an assessment proposes |
| Session | "Sign off all finished builds", `session_01VtiR9S4QimRQa6u4kSP2QK` |
| Worktree | the session's own container |
| Agreed shared files | none owned by another |
| Modifies | `docs/WORK-QUEUE.md`: State, "Waits for" and Result of the 41 items, and nothing else |
| Depends on | nothing. Pull request 90 (WS-ENFORCE) sets Q050 to Q081 and Q083 to `merged` in the same rows; pull request 91 (WS-CLARITY) and `claude/youthful-volta-ir1d8a` (WS-TOOLS) add rows right under Q093. Both pull requests have the user's approval, so this one goes after them |
| Tests | 30 December 2026, documents only, on main at `e5c925b`: types clean; Kelowna's tests 1427 passed, 62 skipped (no map is installed here). Not run: other cities, builds, a look on screen |
| Next action | once pull requests 90 and 91 are merged or put aside: bring main in, keep `complete` for the 41 and both sides elsewhere; then the user decides on the merge |
| Stopped at | `742ac2f`, and the commit after it, which holds this line |
| Done | Q050 to Q059, Q061 to Q082, Q084 to Q087 and Q089 to Q093 are complete, each with a result. Each one's pull request is merged, and the live site runs main at `e5c925b` (Render, 30 December 2026), which holds them all |
| Not done | three items stay in `review`, as they do not meet their own criteria yet. Q060: the trial on a real iPhone and a real Android phone. Q088: the same (MAP-063). Q083: it is in the code of the bake, and no map release shows it; the live map is still `ec19c44a2e`, from before it. Not changed either: the entries of the workstreams that built the items, and the statuses of the backlog |
| Reviewed | nobody but its writer |
| Defects | none known |
| Decisions | whether to try Q060 and Q088 on two phones, and whether to authorise a map release for Q083 |
| Ready to integrate | not before pull requests 90 and 91; then yes |
