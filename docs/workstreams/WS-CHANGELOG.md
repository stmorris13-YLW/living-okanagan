# WS-CHANGELOG

| Field | Value |
|---|---|
| Task | End the merge conflicts in the change log: each change gets a small file of its own, as the register did. And let a yes to the work cover its pull request |
| Status | ready for validation |
| In short | a file for each change in `docs/changes/`, instead of one shared `CHANGELOG.md`; a yes to the work covers its pull request |
| Branch | `claude/inspiring-keller-v01a43` |
| Owner | the session `session_01VtiR9Ne1hkzbKJ77JU9foN` |
| Owns | none |
| Interfaces | where a change is written down: `docs/changes/`, for everyone; `CHANGELOG.md` keeps what is in it |
| On main | all of it (pull request 86), merged as `4d49362` on 2026-12-30 UTC. Merged is not accepted: the user has not yet said that it does what was asked |
| Kind | new |
| Queue item | none: a small repair of how work is done, asked for in the conversation |
| Authorisation | the user, 30 December 2026: "Yes" to building the change log fix on this session's branch, without opening a pull request yet. As proposed: each pull request adds its own small file, and whether it can merge is checked again right before it is called ready. Later that day, "Yes" to the rule that a yes to the work covers its pull request (draft, main brought in, conflicts where both sides are kept, out of draft when it is ready), in the files that WS-GOVERNANCE owns and `CONTRIBUTING.md`, and to one draft pull request to main with both. Not: its merge, taking off `hold`, a map release |
| Session | "Recurring corrections in old chats", `session_01VtiR9Ne1hkzbKJ77JU9foN` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/SKILL.md` (WS-GOVERNANCE, agreed by the user on 30 December 2026 for the rule on pull requests) |
| Modifies | `CHANGELOG.md` `CONTRIBUTING.md` `AGENTS.md` `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/SKILL.md` `.github/PULL_REQUEST_TEMPLATE.md` `tests/governance.test.ts` `tests/living-ok-build-skill.test.ts` |
| Depends on | nothing |
| Tests | on `195d71d`, 30 December 2026: types; Kelowna 1328 passed, 56 skipped; Boston 942 passed, 25 skipped; Seattle 931 passed, 24 skipped; the page builds of all three. In a throwaway repository, by `git merge-tree`: two branches that add to the top of `CHANGELOG.md` conflict, two with a file each do not, and a branch with an entry in the old list merges with this one |
| Next action | the user accepts it, or says what is to change: `npm run governance -- acceptance`. Before pull request 86 merged, this row read: "the user merges the pull request by hand, as it changes the rules" (brought up to date by WS-ENFORCE on the user's request of 29 December 2026; nothing else in this entry was changed) |
| Stopped at | `195d71d` |
| Done | `docs/changes/` with how to use it; the old list closed, with a pointer at its top, and a test that keeps new titles out of it. The rule that a yes to the work covers its pull request, in `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, the protocol, the build skill and the template, with tests that hold them together |
| Not done | the messages of the hooks and `docs/INTEGRATION.md` still speak of the user's agreement to bring main in. The protocol says that a yes to the work is that agreement |
| Reviewed | a second agent, which was given the difference and what it is for, 30 December 2026: 13 findings on `c8bdeb7`, among them that leaving draft would put a pull request live that already has `merge-approved`. All worked in, and looked at again by it on `d99d362`: settled, nothing new that grants more than meant. Its last two, on wording, are in `195d71d` |
| Defects | none known. Other shared files, such as the queue and `city.json`, can still conflict |
| Decisions | whether work that the user said yes to before 30 December 2026 is covered too. As written it is asked about once, which was the builder's choice |
| Ready to integrate | yes: the user said yes to one draft pull request on 30 December 2026. Its merge is the user's own |
