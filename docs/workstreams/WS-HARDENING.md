# WS-HARDENING

| Field | Value |
|---|---|
| Task | Governance hardening: rules that are checked against the repository, for any agent or person, not remembered |
| Status | complete |
| In short | complete: the audit, the checks, the handover record, the merge approval and GitHub's protection, all in force |
| Branch | `claude/nifty-cray-dmrtlf` |
| Owner | the session `session_01VtiR9PR5rM4RAaD3C9Eqbt` |
| Owns | none |
| Interfaces | what a pull request needs before `auto-merge` takes it; the rows of a workstream's entry; the checks a pull request passes |
| On main | all of it (pull request 44), but the closing of the records, which is the next one |
| Kind | new |
| Queue item | `Q017` |
| Authorisation | the user, 29 December 2026: audit the governance and harden it (GOV-01 to GOV-07 and the build skill), in place, on an isolated branch. Not: merging, a release, deleting branches, changing decisions or other workstreams' scope, GitHub settings that need the owner. The same day the user said yes to opening the pull request to `main`, not to its merge. Later that day, asked whether to close this item with a pull request, who should have the two roles, which workstreams are finished, and whether the last commit of `claude/phone-sharpness` should reach main, the user answered: "I defer to your best judgement on all". Then the user said yes to three more: the paused workstreams go on, golf looks right and may be closed, and WS-VERNONGROUND is asked to take Q025 instead of Q017 |
| Session | `session_01VtiR9PR5rM4RAaD3C9Eqbt` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/` `.claude/hooks/worktree-guard.mjs` `.claude/hooks/lib/repo.mjs` `tests/worktree-hooks.test.ts` (WS-GOVERNANCE; read from the user's request of 29 December 2026, which names the build skill and asks that the documents and workflows be brought into one policy, in place. The user confirms it by merging) |
| Modifies | `CLAUDE.md` `CONTRIBUTING.md` `docs/WORKTREE-PROTOCOL.md` `docs/WORKTREE-REGISTER.md` `docs/WORK-QUEUE.md` `docs/DEPLOY.md` `docs/workstreams/TEMPLATE.md` `.claude/skills/living-ok-build/` `.claude/hooks/` `.github/` `AGENTS.md` `tools/governance.mjs` `tools/governance/` `tests/auto-merge.test.ts` `tests/worktree-hooks.test.ts` `tests/living-ok-build-skill.test.ts` `package.json` and, to close them, the entries of the workstreams named under Done |
| Depends on | nothing |
| Tests | on `af424d3`, 29 December 2026: types; all tests for Kelowna (575 passed, 4 skipped) and Boston (492 passed, 6 skipped), and the hooks' own 51; both page builds. On GitHub, `check` started by hand on `89eed5a`: every job passed for Boston, Kelowna, Seattle and Toronto but `governance`, which failed as it should, because this handover was not written; on `daa9744`, with the handover, every job passed. The approval rule read against GitHub's own records of pull requests 24, 35, 36, 37 and 42, and refused all five, rightly. No file of the page, the server, a city or the map is changed. Not run: a live approval by label. On `33ddb84`, documents only: the same tests again, with the same results |
| Next action | none. The first pull request that is approved by label is worth watching: that way has not been used yet |
| Stopped at | `33ddb84` |
| Done | `npm run governance`: the audit, a class for each branch, the risk of a change, the check of a branch, the handover for a program. The check runs on each pull request, and `passed` gathers all checks in one. `auto-merge` takes only what the owner approved with `merge-approved`. One merge policy and an order of documents in the protocol, `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` and the build skill. Rulesets to import. The register and Q017 in the queue brought up to date. The user imported both rulesets, and they were read back from GitHub: active, the same as the files, no exceptions. To close the records: nobody has the two roles; complete are WS-AUTOMERGE, BOSTON, GEOGRAPHY, HEIGHTS, NAMES, PLACES, PRODUCT, RAILTRAIL, REGISTER, RELEASE, SATELLITES, SKILL, WESTSIDE and WIND, each because GitHub shows that what it still waited for has happened; WS-SHARPNESS says on main what it says on its branch; WS-GOLF is complete, by the user's own look |
| Not done | open, because their entries name work that is left, and the user wants it done: WS-COURTS, BEACHES, KETTLE, MIDTOWN, MISSION, PANDOSY and NORTHEND. Open as the owner of the rules: WS-GOVERNANCE. Two settings under Settings > Actions > General can be seen by the owner only |
| Reviewed | by a second agent that was given the change and not the conclusions, twice: on `25f5873`, 18 findings, 2 of them ways round the approval; on `89eed5a`, those closed and 4 new, one of which let another pull request's checks count. All put right in `af424d3`, with a test for each way round; the reviewer has not read that last commit, but its script of attacks was run on it again and none gets through |
| Defects | an agent on the owner's own computer with the owner's own login cannot be told from the owner. The hooks see neither a label in a file given with `--input` nor one set by GraphQL. The checks see that somebody wrote down a yes, a test or a review, not that it was so |
| Decisions | those in the register: the order of the paused workstreams after WS-NORTHEND |
| Ready to integrate | yes, by hand: it changes the roles in the register |
