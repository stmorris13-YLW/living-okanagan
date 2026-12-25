# Working side by side

Several Claude Code sessions build Living Okanagan at the same time. This is how they do it without losing or overwriting each other's
work, and without waiting for each other when they need not. Who is doing what is in [workstreams/](workstreams), a file for each; the roles are in
[WORKTREE-REGISTER.md](WORKTREE-REGISTER.md).

**One task, one session, one worktree, one branch.**

What the hooks enforce is marked **[hook]**. The rest is up to whoever is working.

## What a worktree is here

- **In a Claude cloud session** the container is the worktree. It is a machine of its own with one checkout, on a branch made for it. There
  is nothing to create. Other sessions' worktrees cannot be seen from it: **GitHub is the only place they meet**, so work that is not pushed is
  invisible to everyone else, and is lost when the container is deleted.
- **On your own computer**, give each task its own folder:

  ```sh
  git fetch origin
  git worktree add --no-track -b feature/name ../living-okanagan-name origin/main
  ```

Two tasks never share a folder, and nothing is developed on `main` **[hook]**.

## Starting

1. `git fetch origin`. A new cloud container may know only `main`.
2. Read the session-start report, and `npm run workstreams`: who else is working, and on which files.
3. New work: copy `docs/workstreams/TEMPLATE.md` to `docs/workstreams/WS-NAME.md`, on your own branch, fill it in and push it. The first six rows are required
   **[hook]**. That is all the paperwork there is. "The register" in these rules means these files and the page with the roles.
4. Begin.

## Files and interfaces

- A file has an owner only when the register says so. Changing a file does not make it yours, and a file nobody has claimed is not free for the
  taking when someone else is changing it.
- A commit that changes a file another active workstream owns is stopped **[hook]**. Ask the user to settle it. Then list the file
  under "Agreed shared files" in your entry, with who agreed and when. **On 24 December 2026 none of the eight feature workstreams owns a file**: their entries say "not agreed". So this
  stop protects only the governance files so far, and where the eight overlap there is only the note below.
- A commit that changes a file another unfinished workstream has also changed goes through, with a note **[hook]**. Take the note seriously:
  agree who goes first, or keep the two changes apart.
- **A shared interface** is anything another workstream or city relies on: a setting in `bake.json` or `city.json`, a file format, a hook in
  `bake.py`, a numbered ground type or prop kind, a function in `web/src/engine/` or `shared/`. Before changing one, fetch, look at how it stands on main and
  on the branches that touch it, and write the change in your entry. If it would break what others have built, settle it before they build more.
- **Numbers that must be unique** (ground types, prop kinds) are given out in [SHARED-NUMBERS.md](SHARED-NUMBERS.md) before use. Git does not notice when two
  branches give one number two meanings. `tests/shared-numbers.test.ts` notices only in part: it compares the lists of names, not the bare numbers in the shaders. Search those by hand.
- **New files** can clash too. If the register shows another workstream with a file of the same name, it is one file and needs one owner.
- What concerns one city stays in `cities/<id>/`, unless other cities really can use it.

## Keeping up with main

Fetch at the start, before changing a shared interface, before changing dependencies, before starting on files another branch touches,
and before asking for integration.

| | What happens |
|---|---|
| Main not fetched for more than 24 hours | Builds, full bakes, dependency changes, commits and merges stop until you run `git fetch origin` **[hook]** |
| More than 15 commits behind main | Builds, full bakes, dependency changes and commits stop until you have reviewed and merged main **[hook]** |
| Fewer than that | Your judgement. Do not merge or rebase for every unrelated commit on main |

Tests, type checks and every kind of looking are never stopped. Bring main in with `git merge origin/main`, when the user agrees. Rebase only when there is a
reason to, and not a branch others have read.

**Saving is never refused for being out of date.** A commit whose message starts with `checkpoint:` goes through on your own branch
however old it is and whether or not it is registered, and so does pushing your own branch **[hook]**. It still may not touch `tiles.env`, go on `main`, or hold
unresolved conflicts. Use it to save, not to carry on past a stop.

Never reset, stash, clean, delete, rename or make again a worktree or branch that has work in it, and never assume that a quiet session is finished. The usual commands
that throw away uncommitted work, or commits GitHub does not have, are stopped while there is something to lose; for one named file they bring up a question **[hook]**.

## Integration

`main` is what the live site is built from: Render deploys whatever reaches it.

- Nothing is pushed to `main` directly **[hook]**. Work reaches it by a pull request.
- **A pull request that is ready is merged by itself** once `check` passes, by the workflow `auto-merge` on GitHub (the user's decision, 25 December 2026). So opening
  one, taking it out of draft or taking off its `hold` label is asking for it to go live, and needs the user's say-so for that pull request.
- Keep it a draft, or label it `hold`, while anything is open: a look on screen, a map release it needs, an agreement with another workstream. The workflow cannot see these.
- The workflow leaves some to the user, who merges them by hand on GitHub: a `tiles.env`, `render.yaml`, the workflows, these rules and the hooks, the roles in the register, and
  anything from someone else. If main has moved since the checks ran, it waits for "Update branch". The status `auto-merge` on the pull request says why it was left.
- No session merges to main itself, unless it is the integration owner and the user says so for that pull request. Everyone else is stopped **[hook]**; the integration owner's
  merge brings up a question to the user **[hook]**.
- One branch's unfinished work is not merged, pulled or picked into another's **[hook]**.
- Before asking: fetch, merge main if it has moved, run the full checks, and write the handoff.
- Merge commits stay. Main's history is never rewritten.

The owners are named under "Roles" in the register, and count only as they stand on `main`.

## Map release

The baked map is not in `main`. It is one file on the `tiles` branch, and `cities/kelowna/tiles.env` names it with its checksum. The site's build
downloads that file and **fails if it is not there**, so the order matters:

1. **Bake and package.** `CITY=kelowna npm run bake`, then `CITY=kelowna sh tools/pack-city.sh`. This makes the file in `release/` and rewrites `tiles.env`. Do not push
   `tiles.env` yet.
2. **Publish** the file to the `tiles` branch: add it, and never rewrite or delete what is there. Sites that are live use the older files.
3. **Check that it can be downloaded**, and is the right file:

   ```sh
   . cities/kelowna/tiles.env && curl -fL "$CITY_URL/$CITY_FILE" | sha256sum && echo "$CITY_SHA256"
   ```

4. **Commit `tiles.env`**, naming the file you checked.
5. **Validate the build**: `CITY=kelowna npm run build`, with the new map installed by `CITY=kelowna sh tools/get-city.sh`.
6. **Ask for the merge to main.** The user does it by hand: `auto-merge` leaves every change to a `tiles.env` alone.

Only the map-release owner does steps 1 (packaging) to 4: `pack-city.sh`, anything pushed to `tiles`, and any commit that changes a `tiles.env` are stopped for everyone
else, and bring up a question to the user for the owner **[hook]**. Everyone else says in their handoff that a map release is needed.

When several branches need new tiles, merge them first and bake once. Tiles from one branch lack the others' work.

## Building and testing

| When | Run |
|---|---|
| While working | the tests that concern what you change, e.g. `CITY=kelowna npx vitest run tests/golf.test.ts`, or `python3 tools/bake/test_detail.py` |
| Before a handoff | `npm run typecheck`, `CITY=kelowna npm test`, `CITY=kelowna npm run build` |
| Before a handoff, when `web/`, `server/`, `shared/`, `tools/` or the build changed | also `npm test` and `npm run build`, which are Boston's |

- `npm test` and `npm run build` are Boston's unless `CITY=kelowna` is in front. Some of Boston's tests read the baked map, and fail on a machine that holds
  Kelowna's: check them where no map, or Boston's, is installed before calling them broken.
- One full bake at a time on a machine **[hook]**. Try things on a window of tiles, by giving `bake.py` a third argument (`west,south,east,north`).
- Look at any change to what is drawn, by day and night, in summer and winter, and on a phone's screen. Say what you have not looked at.
- Small commits that each do one thing.
- Every source is recorded with its licence, in `registry/` and `DATA_SOURCES.md`, before its data ships.
- What is observed, inferred, estimated and simulated stays distinguishable to the visitor.
- A feed that fails leaves the rest working, and the last good reading stays where that is honest.

## Stopping, and handing over

Bring your register entry up to date, and report:

task · branch · worktree · current and base SHA · files changed · files owned · commits · what is complete · what is not · tests and their results · dependencies ·
conflicts · ahead of and behind main · risks and blockers · the next step

Say which things are built and seen working, built but not looked at, only planned, or only in uncommitted files. Say what you did not run. A clean tree does not mean a finished
task.

## Work that began before this

The eight workstreams marked `transition` in the register were under way before there were rules. They do not restart, change branch or make a new worktree.

| At once | Before going further on a shared file | Not required |
|---|---|---|
| Keep uncommitted work, all of it | Agree who owns it | Filling in what is unknown |
| Fetch before anything risky | Look at the interface as it is on the other branches | Rebasing |
| No integration, and nothing on `main` | Decide which goes first, if both cannot | Waiting for these rules to reach main |

Work on files nobody else touches goes on as before. The hooks reach a branch when it next merges main; until then the rules hold, but nothing enforces them there.

## What the hooks do

Two programs in `.claude/hooks/`, set up in `.claude/settings.json`. They need Node and git, only read, and never fetch, merge or tidy up by themselves.

- **`session-start.mjs`** tells Claude, whenever a session starts, resumes, is cleared, compacted or forked, where it is, how that stands against main, what is
  uncommitted, and who else has changed the same files.
- **`worktree-guard.mjs`** reads each shell command before it runs. It splits it as a shell would, so quoted words, file names and commit messages do not set it off, and `cd x && …`, `bash -c "…"`
  and `$(…)` do not hide anything. It blocks with exit code 2, or asks the user. When a guarded operation is written so that it cannot tell what it would do, it blocks and asks for it to be written out.

If a rule stops something it should not, tell the user, and fix the rule in a pull request.

### What they cannot do

They are a seat belt, not a lock.

- They see only shell commands that Claude Code runs. Not a terminal you type in, GitHub's website or app, Render, or GitHub tools from an MCP server.
- They work only on a branch that has them. Until these files are on `main` and a branch has merged it, **nothing is enforced on that branch**: that is so for all eight feature branches (24 December 2026).
- When a hook's file is missing, its command passes without a word. If a session starts without a "Worktree check", take it that no hook is working there.
- They do not look inside a script file or follow a command built up out of sight: `bash x.sh`, `ssh`, text decoded into a shell. Whoever wants to get round them can.
- They follow git's aliases as saved before the command. One saved and used in the same command is not seen: `git config alias.x "push origin HEAD:main" && git x` goes through.
- They can be switched off by changing `.claude/` itself. That shows in the diff, and is for the pull request to catch.
- They do not stop edits, only the commit that would take them in. Overwriting a file, or deleting a single one, is not stopped either.
- They do not judge a checkpoint. `checkpoint:` in front of ordinary work passes, on one's own branch; it opens nothing else.
- What they know of other branches is as old as the last fetch, and what others have not pushed they know only from the register.
- They cannot check that an agreement written in the register was really made.
- The owner's question to the user needs someone there to answer it.

The lock would be GitHub's own protection of `main` and `tiles`, which holds for everyone and everything. It is off (24 December 2026). Who should decide what, and in which
order the present work could come together, is proposed in [INTEGRATION.md](INTEGRATION.md).
