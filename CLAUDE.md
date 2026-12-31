# Living Okanagan: working here

Several sessions work on this repository at once: Claude Code, other agents, and people. These rules are for all of them. `main` is the live site: Render deploys whatever reaches it.

**One task, one session, one worktree, one branch.** In a cloud session the container is your worktree, and nobody can see what you have not pushed.

## Every session

1. Read the "Worktree check" at the start of the session, and run `git fetch origin`.
2. Find your workstream's file in [docs/workstreams/](docs/workstreams); `npm run workstreams` lists them all. New work: copy `TEMPLATE.md` there to `WS-NAME.md` before you begin, with what the user authorised, and push it. The roles are in [docs/WORKTREE-REGISTER.md](docs/WORKTREE-REGISTER.md).
3. Work in files that are yours. A file has an owner only if the register says so; having changed it does not make it yours.
4. Before you change a file or interface that another workstream uses, look at their branch, and settle it with the user.
5. When you stop, finished or not, hand over: bring your entry and its last rows up to date, so that anyone can go on from it. `npm run governance -- check` says what is missing. To take work over, start with `npm run governance -- handover <branch>`.

## Never without the user's say-so

- Merge to `main`, or merge, pull or pick another workstream's branch. Never push to `main` at all.
- Take the `hold` label off a pull request, or open one for work whose authorisation says not to, or to ask first.
- Put `merge-approved` on a pull request, ever. That label is the user's own approval, by their own hand: GitHub then merges it once its checks pass, and that puts it live.
- Touch the `tiles` branch or any `tiles.env`, or run `tools/pack-city.sh`: that is the map-release owner's.
- Reset, stash, clean, delete, rename or remake a branch or worktree that has work in it, your own included.
- Take a quiet session or an old branch to be finished.

## A yes to the work covers its pull request

This is the user's standing request, of 30 December 2026. Without asking again: open it to `main` as a draft, bring `main` into its branch, settle conflicts where both sides can simply be kept, and take it out of draft once the checks and `npm run governance -- check --pr` pass, it can merge and nothing is open. It is
no yes to the merge. Ask when a conflict needs a choice, when `merge-approved` is on it already (leaving draft would put it live), and when the yes is from before that day.

One that is ready and only falls behind `main` is brought up by the workflow `auto-merge`: do not ask the user to press "Update branch", unless its status `auto-merge` says so. A conflict is still yours.

Right before you call it ready, look again whether it can merge: `git fetch origin main && git merge-tree --write-tree --name-only origin/main HEAD`. What changed goes in a file of its own in [docs/changes/](docs/changes), not in `CHANGELOG.md`.

## Keeping up

Fetch at the start and before anything risky. More than 24 hours without a fetch, or more than 15 commits behind main, and the hooks stop builds and commits. To save work at
any time, start the commit message with `checkpoint:`. Do not merge or rebase for unrelated changes on main.

## Checks

`npm run typecheck`, `CITY=kelowna npm test` and `CITY=kelowna npm run build` before a handoff; also `npm test` and `npm run build` (Boston) when shared code changed. `npm run governance -- risk` says what your changes call for, and whether someone else has to check them. Never two full bakes at once. Look
at what you changed on screen, on a build of your own: the live site only once, after a release, for its host counts the traffic. Report only what you ran.

## Work from before these rules

Entries marked `transition` carry on where they were, with nothing to restart. Only shared files need settling first.

## If a hook blocks you

It says why and what to do. Do not work around it. If it is wrong, tell the user.

The whole of it, and which document counts when two disagree: [docs/WORKTREE-PROTOCOL.md](docs/WORKTREE-PROTOCOL.md). Whether the records still hold: `npm run governance`. The project: [README.md](README.md), [ARCHITECTURE.md](ARCHITECTURE.md), [docs/KELOWNA.md](docs/KELOWNA.md), [CONTRIBUTING.md](CONTRIBUTING.md).
