# Contributing

Living Boston is two things in one repository: an engine that names no place, and Boston, the city it was built for. Other
cities live in their makers' forks and are listed on [Living World](https://world.pja.fyi).

## Working on Living Okanagan

What follows after this section came with the engine, from Living Boston. This section is for this repository, where several sessions work side by side. The rules
and their reasons are in [docs/WORKTREE-PROTOCOL.md](docs/WORKTREE-PROTOCOL.md).

- **Start.** Run `git fetch origin`. In a Claude cloud session you already have a worktree and a branch. On your own computer:
  `git worktree add --no-track -b feature/name ../living-okanagan-name origin/main`, then `npm ci` in the new folder.
- **Register.** Copy [docs/workstreams/TEMPLATE.md](docs/workstreams/TEMPLATE.md) to a file of your own beside it, `WS-NAME.md`, say which files and interfaces are yours, commit
  it on your branch and push. Others see it from there.
- **Stay in step.** Fetch before anything risky, and look at `git log HEAD..origin/main`. Merge `origin/main` when it matters to your work, not each time it moves. `npm run governance` shows which records no longer hold.
- **Shared files.** See who else has changed a file before you do: the session-start report lists them. To see another branch's version, `git diff origin/main...origin/their-branch -- path`. If a
  file has an owner, settle it with the user and note that in your entry.
- **Save.** Push your branch often. A commit that starts with `checkpoint:` is accepted at any time.
- **Validate.** `npm run typecheck`, `CITY=kelowna npm test`, `CITY=kelowna npm run build`; when shared code changed, `npm test` and `npm run build` too.
  `npm run governance -- risk` says what your changes call for.
- **Say what changed.** What people would notice goes in a file of its own in [docs/changes/](docs/changes), never in `CHANGELOG.md`: there every two pull requests met.
- **Hand over.** Update your entry, down to its last rows. `npm run governance -- check` says what is missing. The same check runs on the pull request; with `--pr` it judges as it will once that is ready.
- **Ask for integration.** Fetch, merge main if it has moved, run the checks again, and open a pull request to `main` that says what it does to other cities and whether it needs a map
  release. Never push to `main`.
- **Before you call a pull request ready**, look again whether it can merge, as others may have merged since: `git fetch origin main && git merge-tree --write-tree --name-only origin/main HEAD`. It changes nothing, and judges what you have committed.
  One line and exit 0: no conflict. Exit 1: the files that conflict are listed under the first line. "Unrelated histories" means that the clone is too short: `git fetch --unshallow origin`. Settle conflicts where both sides can simply be kept, ask about the others, run the checks again, and push. "Ready" is true only for main as it was then: say which commit.
- **Only the user merges.** They press Merge, or add the label `merge-approved` themselves on GitHub: the pull request is then merged by itself once `check` passes, and goes live. Added by an agent through an app, as cloud sessions work, the label does not count, and
  no agent adds it anywhere. A yes to the work covers its pull request, unless the user said otherwise: open it as a draft, and keep it one, or give it the label `hold`,
  while anything is still open: a look on screen, a map release it needs. When `main` moves, the workflow brings it into every ready pull request whose checks passed and that does not conflict, and has it checked again. The label stays good, and "Update branch" is only for when the status `auto-merge` asks for it. When anything else is pushed after the label, it asks for the label again. Left for the user to merge by hand:
  a `tiles.env`, `render.yaml`, the workflows and checks, the rules and hooks, the roles in the register, and anything from someone else. The status `auto-merge` on the pull request says which it is; the
  rules are in [.github/auto-merge.mjs](.github/auto-merge.mjs).

## Where things go

| You have | It goes |
|---|---|
| A new city | Your own fork, in `cities/<id>/`. Start with [docs/NEW_CITY.md](docs/NEW_CITY.md), then add it to [Living World](https://github.com/RealMithrandir/living-world#add-a-city). |
| A fix or a feature every city can use | A pull request here. |
| A feed that works anywhere, taking its place from `city.json` | A pull request here, in `server/src/adapters/`, with its record in `registry/`. See [docs/ADAPTERS.md](docs/ADAPTERS.md). |
| A setting that lets a city do without an engine edit | A pull request here. This is the most useful kind: it saves every later city the same edit. |
| A fix to Boston's data, or a Boston source | A pull request here, in `cities/boston/`. |
| A question, or progress to show | [Discussions](https://github.com/RealMithrandir/living-boston/discussions). |
| A bug, or something you had to edit in the engine to make your city work | [An issue](https://github.com/RealMithrandir/living-boston/issues/new/choose). |

This repository keeps Boston and one small example, Seattle. Other city folders are not merged here, so each city stays with
the person who runs it.

## A pull request

- **One change.** Branch from an up to date `main`, and leave your city's own files out. If the change comes from your fork,
  `git cherry-pick` it onto a branch made from `upstream/main`.
- **No place named in the engine.** `server/src`, `shared` and `web/src` read the city from `city.json`. A new setting is optional,
  is checked in `shared/city.ts`, is described in `docs/NEW_CITY.md`, and leaves a city that does not set it as it was.
- **Say what it does to Boston.** Nothing, ideally. If something changes there, say what.
- **Checks pass.** `npm test`, `npm run typecheck` and `npm run build`, once as they are and once with `CITY=seattle`. The same
  checks run on the pull request. On your first one they wait for a maintainer to start them.
- **A picture** if it changes what is drawn. `tools/dev/shot.mjs` takes one.
- **Feeds follow the rules** in [docs/ADAPTERS.md](docs/ADAPTERS.md): nothing invented, the terms read and recorded, nothing about
  a named person, no keys or contact details in the code.

For anything large, open an issue or a discussion first, so the work is not wasted if it does not fit.

Code you send is under the [MIT license](LICENSE), like the rest. Data keeps its own terms.
