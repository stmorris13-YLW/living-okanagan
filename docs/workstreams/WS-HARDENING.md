# WS-HARDENING

| Field | Value |
|---|---|
| Task | Governance hardening: rules that are checked against the repository, for any agent or person, not remembered |
| Status | active |
| In short | the audit, the checks, the handover record and the merge approval, on a branch |
| Branch | `claude/nifty-cray-dmrtlf` |
| Owner | the session `session_01VtiR9PR5rM4RAaD3C9Eqbt` |
| Owns | none |
| Interfaces | what a pull request needs before `auto-merge` takes it; the rows of a workstream's entry; the checks a pull request passes |
| On main | none |
| Kind | new |
| Queue item | `Q017` |
| Authorisation | the user, 29 December 2026: audit the governance and harden it (GOV-01 to GOV-07 and the build skill), in place, on an isolated branch. Not: merging, a release, deleting branches, changing decisions or other workstreams' scope, GitHub settings that need the owner |
| Session | `session_01VtiR9PR5rM4RAaD3C9Eqbt` |
| Worktree | the session's own container |
| Agreed shared files | `CLAUDE.md` `docs/WORKTREE-PROTOCOL.md` `.claude/skills/living-ok-build/` `.claude/hooks/worktree-guard.mjs` `.claude/hooks/lib/repo.mjs` `tests/worktree-hooks.test.ts` (WS-GOVERNANCE; the user's request of 29 December 2026 names the build skill, and asks that the documents and workflows be brought into one policy, in place) |
| Modifies | `CLAUDE.md` `CONTRIBUTING.md` `docs/WORKTREE-PROTOCOL.md` `docs/WORKTREE-REGISTER.md` `docs/WORK-QUEUE.md` `docs/DEPLOY.md` `docs/workstreams/TEMPLATE.md` `.claude/skills/living-ok-build/` `.claude/hooks/` `.github/` `AGENTS.md` `tools/governance.mjs` `tools/governance/` `tests/auto-merge.test.ts` `tests/worktree-hooks.test.ts` `tests/living-ok-build-skill.test.ts` `package.json` |
| Depends on | nothing |
| Tests | none yet |
| Next action | build it |
