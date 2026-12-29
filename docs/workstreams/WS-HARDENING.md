# WS-HARDENING

| Field | Value |
|---|---|
| Task | Governance hardening: rules that are checked against the repository, for any agent or person, not remembered |
| Status | ready for validation |
| In short | the audit, the checks, the handover record and the merge approval: done on a branch, for the user to merge by hand |
| Branch | `claude/nifty-cray-dmrtlf` |
| Owner | the session `session_01VtiR9PR5rM4RAaD3C9Eqbt` |
| Owns | none |
| Interfaces | what a pull request needs before `auto-merge` takes it; the rows of a workstream's entry; the checks a pull request passes |
| On main | none |
| Kind | new |
| Queue item | `Q017` |
| Authorisation | the user, 29 December 2026: audit the governance and harden it (GOV-01 to GOV-07 and the build skill), in place, on an isolated branch. Not: merging, a release, deleting branches, changing decisions or other workstreams' scope, GitHub settings that need the owner. The same day the user said yes to opening the pull request to `main`, not to its merge |
| Session | `session_01VtiR9PR5rM4RAaD3C9Eqbt` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/` `.claude/hooks/worktree-guard.mjs` `.claude/hooks/lib/repo.mjs` `tests/worktree-hooks.test.ts` (WS-GOVERNANCE; read from the user's request of 29 December 2026, which names the build skill and asks that the documents and workflows be brought into one policy, in place. The user confirms it by merging) |
| Modifies | `CLAUDE.md` `CONTRIBUTING.md` `docs/WORKTREE-PROTOCOL.md` `docs/WORKTREE-REGISTER.md` `docs/WORK-QUEUE.md` `docs/DEPLOY.md` `docs/workstreams/TEMPLATE.md` `.claude/skills/living-ok-build/` `.claude/hooks/` `.github/` `AGENTS.md` `tools/governance.mjs` `tools/governance/` `tests/auto-merge.test.ts` `tests/worktree-hooks.test.ts` `tests/living-ok-build-skill.test.ts` `package.json` |
| Depends on | nothing |
| Tests | on `af424d3`, 29 December 2026: types; all tests for Kelowna (575 passed, 4 skipped) and Boston (492 passed, 6 skipped), and the hooks' own 51; both page builds. On GitHub, `check` started by hand on `89eed5a`: every job passed for Boston, Kelowna, Seattle and Toronto but `governance`, which failed as it should, because this handover was not written; on `daa9744`, with the handover, every job passed. The approval rule read against GitHub's own records of pull requests 24, 35, 36, 37 and 42, and refused all five, rightly. No file of the page, the server, a city or the map is changed. Not run: a live approval by label, and the import of the rulesets, which are the user's |
| Next action | the user reads the pull request and merges it by hand. Then the owner makes the label `merge-approved` and imports `.github/rulesets/main.json` and `tiles.json` (docs/DEPLOY.md) |
| Stopped at | `af424d3` |
| Done | `npm run governance`: the audit, a class for each branch, the risk of a change, the check of a branch, the handover for a program. The check runs on each pull request, and `passed` gathers all checks in one. `auto-merge` takes only what the owner approved with `merge-approved`. One merge policy and an order of documents in the protocol, `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` and the build skill. Rulesets to import. The register and Q017 in the queue brought up to date |
| Not done | protection of `main` and `tiles`, which only the owner can switch on. The records of other workstreams that the audit calls out of date: theirs, or the user's, to correct |
| Reviewed | by a second agent that was given the change and not the conclusions, twice: on `25f5873`, 18 findings, 2 of them ways round the approval; on `89eed5a`, those closed and 4 new, one of which let another pull request's checks count. All put right in `af424d3`, with a test for each way round; the reviewer has not read that last commit, but its script of attacks was run on it again and none gets through |
| Defects | an agent on the owner's own computer with the owner's own login cannot be told from the owner. The hooks see neither a label in a file given with `--input` nor one set by GraphQL. The checks see that somebody wrote down a yes, a test or a review, not that it was so |
| Decisions | whether the label replaces the rule of 25 December, that a ready pull request merges by itself; importing the two rulesets; who has the two roles, still with WS-SILVERSTAR; which of the workstreams with everything on main are complete; the one commit on `claude/phone-sharpness` |
| Ready to integrate | yes, by hand: it changes the rules and the checks |
