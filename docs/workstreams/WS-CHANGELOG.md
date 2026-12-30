# WS-CHANGELOG

| Field | Value |
|---|---|
| Task | End the merge conflicts in the change log: each change gets a small file of its own, as the register did. And let a yes to the work cover its pull request |
| Status | ready for validation |
| In short | a file for each change in `docs/changes/`, instead of one shared `CHANGELOG.md` |
| Branch | `claude/inspiring-keller-v01a43` |
| Owner | the session `session_01VtiR9Ne1hkzbKJ77JU9foN` |
| Owns | none |
| Interfaces | where a change is written down: `docs/changes/`, for everyone; `CHANGELOG.md` keeps what is in it |
| On main | none |
| Kind | new |
| Queue item | none: a small repair of how work is done, asked for in the conversation |
| Authorisation | the user, 30 December 2026: "Yes" to building the change log fix on this session's branch, without opening a pull request yet. As proposed: each pull request adds its own small file, and whether it can merge is checked again right before it is called ready. Later that day, "Yes" to the rule that a yes to the work covers its pull request (draft, main brought in, conflicts where both sides are kept, out of draft when it is ready), in the files that WS-GOVERNANCE owns and `CONTRIBUTING.md`, and to one draft pull request to main with both. Not: its merge, taking off `hold`, a map release |
| Session | "Recurring corrections in old chats", `session_01VtiR9Ne1hkzbKJ77JU9foN` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/SKILL.md` (WS-GOVERNANCE, agreed by the user on 30 December 2026 for the rule on pull requests) |
| Modifies | `CHANGELOG.md` `CONTRIBUTING.md` `AGENTS.md` `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/SKILL.md` `.github/PULL_REQUEST_TEMPLATE.md` `tests/governance.test.ts` `tests/living-ok-build-skill.test.ts` |
| Depends on | nothing |
| Tests | on `a32063b`, 30 December 2026: types; Kelowna 1326 passed, 56 skipped; Boston 940 passed, 25 skipped; Kelowna's page builds. In a throwaway repository, by `git merge-tree`: two branches that add to the top of `CHANGELOG.md` conflict, two with a file each do not, and a branch with an entry in the old list merges with this one. Not run: Boston's build, as no code of the site changed |
| Next action | the user decides on a pull request |
| Stopped at | `a32063b` |
| Done | `docs/changes/` with how to use it; the old list closed, with a pointer at its top; `tests/changes.test.ts`, which holds names, titles and the closed list; two lines in `CONTRIBUTING.md`: where a change is written down, and to look whether it can merge before calling it ready |
| Not done | the same two lines in `CLAUDE.md`, the protocol and the build skill, which WS-GOVERNANCE owns |
| Reviewed | nobody but its builder |
| Defects | none known. Other shared files, such as the queue and `city.json`, can still conflict |
| Decisions | whether to open a pull request; whether a yes to the work shall also cover its pull request |
| Ready to integrate | no: the user has not yet said yes to a pull request |
