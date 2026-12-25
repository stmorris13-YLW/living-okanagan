# Living Okanagan: working here

Several Claude Code sessions work on this repository at once. `main` is the live site: Render deploys whatever reaches it.

**One task, one session, one worktree, one branch.** In a cloud session the container is your worktree, and nobody can see what you have not pushed.

## Every session

1. Read the "Worktree check" at the start of the session, and run `git fetch origin`.
2. Find your workstream's file in [docs/workstreams/](docs/workstreams); `npm run workstreams` lists them all. New work: copy `TEMPLATE.md` there to `WS-NAME.md` before you begin, and push it. The roles are in [docs/WORKTREE-REGISTER.md](docs/WORKTREE-REGISTER.md).
3. Work in files that are yours. A file has an owner only if the register says so; having changed it does not make it yours.
4. Before you change a file or interface that another workstream uses, look at their branch, and settle it with the user.
5. When you stop, bring your entry up to date and hand over: what is done, what is not, what you tested, what you did not, and the next step.

## Never without the user's say-so

- Merge to `main`, or merge, pull or pick another workstream's branch. Never push to `main` at all.
- Open a pull request to `main`, take one out of draft, or take off its `hold` label. GitHub merges a ready one by itself once its checks pass, and that puts it live.
- Touch the `tiles` branch or any `tiles.env`, or run `tools/pack-city.sh`: that is the map-release owner's.
- Reset, stash, clean, delete, rename or remake a branch or worktree that has work in it, your own included.
- Take a quiet session or an old branch to be finished.

## Keeping up

Fetch at the start and before anything risky. More than 24 hours without a fetch, or more than 15 commits behind main, and the hooks stop builds and commits. To save work at
any time, start the commit message with `checkpoint:`. Do not merge or rebase for unrelated changes on main.

## Checks

`npm run typecheck`, `CITY=kelowna npm test` and `CITY=kelowna npm run build` before a handoff; also `npm test` and `npm run build` (Boston) when shared code changed. Never two full bakes at once. Look
at what you changed on screen. Report only what you ran.

## Work from before these rules

Entries marked `transition` carry on where they were, with nothing to restart. Only shared files need settling first.

## If a hook blocks you

It says why and what to do. Do not work around it. If it is wrong, tell the user.

The whole of it: [docs/WORKTREE-PROTOCOL.md](docs/WORKTREE-PROTOCOL.md). The project: [README.md](README.md), [ARCHITECTURE.md](ARCHITECTURE.md), [docs/KELOWNA.md](docs/KELOWNA.md), [CONTRIBUTING.md](CONTRIBUTING.md).
