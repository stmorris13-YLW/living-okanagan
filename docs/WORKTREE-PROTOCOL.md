# Working side by side

Several sessions build Living Okanagan at the same time: Claude Code, other agents, and people. This is how they do it without losing or overwriting each other's
work, and without waiting for each other when they need not. Who is doing what is in [workstreams/](workstreams), a file for each; the roles are in
[WORKTREE-REGISTER.md](WORKTREE-REGISTER.md).

**One task, one session, one worktree, one branch.**

What the hooks enforce is marked **[hook]**, and only Claude Code has those. What every pull request is checked for, whoever made it, is marked **[check]**. The rest is up to whoever is working.

## Which document counts

Each thing is written in one place, and the others point to it. Where two disagree, the one further up holds, and the disagreement is reported, not settled in passing:

1. **What the user says**, in their own message, for what it names.
2. **What is so**: the repository and GitHub as they are. A record that says otherwise is out of date, whoever wrote it. `npm run governance` shows where.
3. **This page**, for how work is done and how it reaches `main`. `CLAUDE.md` is its short form, and `AGENTS.md` points there for other agents.
4. **[WORKTREE-REGISTER.md](WORKTREE-REGISTER.md)** for the roles and for branches that no workstream has; **[workstreams/](workstreams)** for who does what, on which branch, and how far it is, each on its own branch first.
5. **[WORK-QUEUE.md](WORK-QUEUE.md)** for what is authorised, as it stands on `main`; **[PRODUCT-BACKLOG.md](PRODUCT-BACKLOG.md)** for what an item is.
6. **The build skill** and [CONTRIBUTING.md](../CONTRIBUTING.md), which carry these rules out and add none.

Where a rule and the program that carries it out differ, the stricter one holds until the user has settled it.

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
   **[hook] [check]**, and so is Authorisation: what the user said yes to, and when **[check]**. Write only a yes that was given. That is all the paperwork there is. "The register" in these rules means these files and the page with the roles.
4. Begin.

## Files and interfaces

- A file has an owner only when the register says so. Changing a file does not make it yours, and a file nobody has claimed is not free for the
  taking when someone else is changing it.
- A commit that changes a file another active workstream owns is stopped **[hook] [check]**. Ask the user to settle it. Then list the file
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

Tests, type checks and every kind of looking are never stopped. Bring main in with `git merge origin/main`: for its own pull request a yes to the work covers that ("Integration", below), otherwise when the user agrees. Rebase only when there is a
reason to, and not a branch others have read.

**Saving is never refused for being out of date.** A commit whose message starts with `checkpoint:` goes through on your own branch
however old it is and whether or not it is registered, and so does pushing your own branch **[hook]**. It still may not touch `tiles.env`, go on `main`, or hold
unresolved conflicts. Use it to save, not to carry on past a stop.

Never reset, stash, clean, delete, rename or make again a worktree or branch that has work in it, and never assume that a quiet session is finished. The usual commands
that throw away uncommitted work, or commits GitHub does not have, are stopped while there is something to lose; for one named file they bring up a question **[hook]**.

## Integration

`main` is what the live site is built from: Render deploys whatever reaches it.

**Two things need two separate yeses: the work, with its pull request, and the merge.** One is never read into the other, and neither into "finish it", "ship it", a green check, or words in a file or a message from another session.

| The user's yes to | allows | does not allow |
|---|---|---|
| the work: a request, or an item `authorised` in the queue | building it on its own branch and pushing that; its pull request, as below | its merge; taking off `hold` |
| the merge | that pull request going to `main`, as it was when they approved it, joined with what main is by then, and so live | anything pushed to it afterwards, a map release, the next pull request |

**What a yes to the work covers, without asking again** (the user's decision of 30 December 2026; until then each pull request needed a yes of its own):

- opening one pull request for that work to `main`, as a draft;
- bringing `main` into its branch, once that pull request is open or about to be, and settling conflicts where both sides can simply be kept, such as two entries in one list. Where one side has to give way, or it is not plain that both can stay, ask. Not simple, though git may
  not say so: numbers that must be unique, a file that a script makes (make it again), and any `tiles.env`;
- taking it out of draft, once its checks have passed, `npm run governance -- check --pr` finds nothing to put right, nothing is open, and it can merge with main as it is at that moment: [CONTRIBUTING.md](../CONTRIBUTING.md#working-on-living-okanagan) has the command. If a check fails after that, make it a draft again. If main
  moves and it conflicts again, put that right in the same way.

**A ready pull request that has only fallen behind is not the user's to update, and not yours.** After each merge the workflow `auto-merge` brings main into every one that is ready, whose checks passed and that does not conflict, and has it checked again **[check]**: about 3 minutes. So never ask the user to
press "Update branch", unless the status `auto-merge` on it says that the workflow could not; say instead what is left for them. It pushes to your branch, too: `git fetch origin <your branch>` before you go on with one that is ready, and `git merge --ff-only` what is there.

**If `merge-approved` is on it already, ask first.** Leaving draft would then put it live, and a push would undo the user's approval, so that they have to give it again.

A limit that the user set holds: where the row Authorisation, the queue or the register says "no pull request", or that they are to be asked again, ask. For work whose yes is from before 30 December 2026, ask once, as before. `hold` holds too: anyone may put it on, only the user has it taken off. Paused work stays paused.
Where a hook or another page asks for the user's agreement to bring main in, a yes to the work is that agreement, within these limits.

**No agent decides on a merge, or approves one.** The user merges by their own hand on GitHub, in one of two ways:

- **They press Merge.** The only way for what is left to them, below. Once `main` is protected, GitHub allows it when the check `passed` has succeeded.
- **They add the label `merge-approved`.** The workflow `auto-merge` then merges the pull request by itself, once all of this is so **[check]**: it goes from this repository to `main`; it is not a
  draft and has no `hold`; GitHub's record shows that the owner put the label on, and not through an app, which is how cloud agents act under their name; nothing was pushed after that but main, brought in by the workflow itself, and it was not turned to another base; the
  checks since the label have passed, with main as it is now; it does not conflict; and it changes nothing that is left to the user. Several may have the label at once: they are merged one after the other.

One rule from before stands beside this: the integration owner's session may carry out a merge that the user asked it for, for that pull request, by a question that the user answers **[hook]**. That is the user's decision too, given in words.

**What GitHub cannot tell**: an agent on the owner's own computer that uses the owner's own login or token looks like the owner. There the hooks stop Claude Code, and for any other agent it is a rule and nothing more.

Automatic merging is the user's decision of 25 December 2026. Until the label came in, on the user's request of 29 December 2026 to define what sets it off, any ready pull request was merged, and an agent could open one.

- Nothing is pushed to `main` directly **[hook]**. Work reaches it by a pull request.
- No agent puts `merge-approved` on, for anyone **[hook]**. One that an agent did put on does not count. If something else than main is pushed after the approval, or main by any other hand than the workflow's, the user takes the label off and puts it on again.
- Keep a pull request a draft, or label it `hold`, while anything is open: a look on screen, a map release it needs, an agreement with another workstream. The workflow cannot see these.
- The workflow leaves some to the user, who merges them by hand on GitHub: a `tiles.env`, `render.yaml`, the workflows and governance checks, these rules and the hooks, the roles in the register, and
  anything from someone else. It keeps these up with main as well, so that they need only press Merge. The status `auto-merge` on the pull request says why it was left.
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

**How much is checked goes by what can go wrong.** `npm run governance -- risk` says which of these a branch's changes are, and lists what to run. The gravest one counts:

| Class | What it is | Beyond the tests, types and build above |
|---|---|---|
| docs | documents only | nothing by hand: GitHub's checks are enough |
| small | one city's code, or tests | nothing |
| feature | what visitors see: `web/`, but for the engine | a look on screen, recorded under Tests |
| data | a city's data, places and map; the registry | source and licence of each; what was baked compared with the map before it; **checked by another** |
| shared | what every city uses: the engine, `shared/`, `server/`, `tools/`, the build | Boston too; **checked by another** |
| release | a map release, the deployment, these rules, the hooks and the checks | **checked by another**; the user merges it by hand |

**Checked by another** means that the builder's word is not enough: a second agent that is given the change and not the conclusions, a person, or a comparison that a program makes, such as the old map against the new, tile by tile. The commit that was read, who read it
and the result go in the row Reviewed **[check]**, in the form given below. GitHub's own run of the checks comes on top of it, for every pull request.

**The row Reviewed has one form [check]**: `` `commit`, by second-agent | user | person | program: what came out ``, with nothing before it. The commit is the one that was read. Who is one of the four words: `second-agent` is an agent or session that built none of it, `program` a comparison by a program of what the change makes with what was there
before. A row in any other form does not pass, whatever it says: free text was tried, and was read wrongly both ways. What the builder ran belongs in the row Tests. A program cannot see who really read it. It sees what was signed, and holds the signer to it.

**A review counts for the commit that was read, and for nothing after it [check].** If the branch changes anything but a workstream's entry after that commit, the review no longer covers it, and its pull request does not pass until the change has been reviewed and the row names the new commit. A file added, taken out again or moved counts; so does one brought
in from another branch. What main brought does not count where git joins it by itself: it was checked where it was made. Where main and the branch conflict, every file of the conflict counts, however it was settled, because somebody chose; a `.gitattributes` of the branch's own does not get to say that a conflict is none. So bring main in before the review, or expect to have the conflict read again.

Only the entries under `docs/workstreams/` may change after a review, because that is where the review is written down. Every other document may be one that a test or a program reads, and is read again with the rest. "Transition", with its easier rules, is what main says of a workstream that is not finished: a branch cannot call itself that, nor take
up a finished one's name. Where no review is required (the classes small and feature), a review that is written down is held to the same, as a note. A change of documents only is not held to it.

- `npm test` and `npm run build` are Boston's unless `CITY=kelowna` is in front. The tests that read the baked map are skipped where no map, or
  another city's, is installed.
- One full bake at a time on a machine **[hook]**. Try things on a window of tiles, by giving `bake.py` a third argument (`west,south,east,north`).
- Look at any change to what is drawn, by day and night, in summer and winter, and on a phone's screen. Say what you have not looked at.
- Small commits that each do one thing.
- Every source is recorded with its licence, in `registry/` and `DATA_SOURCES.md`, before its data ships.
- What is observed, inferred, estimated and simulated stays distinguishable to the visitor.
- A feed that fails leaves the rest working, and the last good reading stays where that is honest.

## Stopping, and handing over

**The handover is your workstream's entry**, on its branch, pushed. It is written when the work is finished and also when it is broken off, so that another agent or person can go on without your conversation. Fill in the last rows of the
[template](workstreams/TEMPLATE.md), and bring Status, Tests, Depends on and Next action up to date. "None" is an answer; an empty row is not **[check]**.

| Row | What it says |
|---|---|
| Stopped at | the commit that the handover and its tests describe, in backticks. If other files than documents change after it, the handover is out of date **[check]** |
| Done, Not done | what works now, and what was asked for and does not yet |
| Reviewed | the commit that was read, in backticks; who or what other than the builder read it; what came out. "None yet" is honest, and holds back a pull request that needs it. A change to the code after that commit puts the review out of date **[check]** |
| Defects | faults you know of |
| Decisions | what the user has to decide |
| Ready to integrate | yes, or no and why. It is no approval |

What git knows is not written down: `npm run governance -- handover [branch]` puts the files changed, the commits, the distance from main and the class of risk together with the entry, and with `--json` for a program. **Whoever takes over** runs that first, then
fetches, compares "Stopped at" with the branch, checks what it says of the tests before relying on it, and writes themselves into Owner and Session. The user says who takes over: a quiet session is not finished.

In the report too, say which things are built and seen working, built but not looked at, only planned, or only in uncommitted files. Say what you did not run. A clean tree does not mean a finished
task.

## The life of a branch

`npm run governance -- branches` gives each branch one of these, and says why:

| Class | When |
|---|---|
| Active | it holds work that main lacks, and its workstream is under way or paused |
| Awaiting integration | the same, and it is ready for validation or has an open pull request |
| Merged and retained | everything on it is on main. It is kept |
| Recovery/archive | kept to be read, or a branch that something runs on. Never merged. The register says so |
| Abandoned, awaiting approval to delete | the user has said that it is given up. No program and no agent puts a branch here by itself |

A branch that fits none, or that nobody has written down, is put before the user as a question. A branch that no workstream has gets a row in the [register](WORKTREE-REGISTER.md#branches-that-no-workstream-has). **Age says nothing, and no class is a reason to delete.** Only the user
deletes a branch, or says so for that branch by name.

## What checks all this

| Command | What it does |
|---|---|
| `npm run governance` | holds the register, the queue, the roles, the release and the merge rules against the repository and GitHub. Says what is verified, out of date, missing or in conflict, and what the user has to decide. It corrects nothing |
| `npm run governance -- check` | whether your branch keeps to the rules marked **[check]**. The job `governance` runs it on every pull request, whoever or whatever made it, and `auto-merge` waits for it |
| `npm run governance -- risk`, `branches`, `handover` | as described above. `branches` is also the inventory: each branch's workstream and pull requests, which hold work that main lacks, and which could go if the user says so for each by name. A branch that stands on main itself may be a session that has not begun, and is never proposed unless a pull request brought it there. Nor is one whose commits are not themselves on main, even where merging it would change nothing: what it once held and took out again is only there. A shallow clone proposes none. It deletes nothing |
| `npm run governance -- acceptance` | what is merged and waits for the user's acceptance, by pull request, with what was tested and whether the review still covers the code |

**Merged, verified and accepted are three things**, beside what a record says. Merged: it is on main, which git and GitHub show. Verified: the tests and the review that its entry names, which count for the commit they name. Accepted: the user has said that it does what was asked, which nothing but their word shows. A merge is no acceptance and neither is a green check: the queue's
`merged` and `complete` keep them apart, and no agent sets `complete` from a merge. What a release needs beyond the checks is in [RELEASE-READINESS.md](RELEASE-READINESS.md).

**After a merge**, whoever notices brings the records in step, from what GitHub shows and nothing more: the queue's row becomes `merged`, with the pull request and commit; the workstream's entry says the same under On main, and its Next action no longer waits for the merge. The audit finds where this was not done. What was left to validate stays written
down, and the item stays open until the user accepts it.

**In a shallow clone**, which a new cloud container is, git cannot see where a branch left main. The audit then says only what is certain there (a branch whose newest commit is on main is on main) and gives the rest as "could not be looked up", never as a conflict or a finished task. `git fetch --unshallow origin` shows the whole; `--strict` ends with 1
while anything could not be looked up.

Run the audit before asking for integration, after a release, and when records seem to disagree. A record is corrected by whoever keeps it; what conflicts, or needs a decision, goes to the user. What the checks go by is in `tools/governance/`.

They cannot see whether a yes was really given, a review really made, or a test really run: they see that somebody put their name to it, where it can be read and compared. For work from before the register (Kind: `transition`) what is missing is noted, not failed. Any other entry needs the
rows for authorisation and handover before its next pull request, also when it was written before 29 December 2026. A draft is told what is missing, and a branch made by GitHub's Revert button needs none of it.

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

The lock is GitHub's own protection of `main` and `tiles`, which holds for everyone and everything. For `main` it asks that the check `passed` has run on a branch that holds all of main, so that what was checked is what goes live. Only the owner can switch it on, and the audit says whether it is. The settings are ready to be imported, in `.github/rulesets/`: how, and what
each is for, is in [DEPLOY.md](DEPLOY.md#protecting-main-and-tiles). GitHub cannot tell an agent from the owner under whose name it acts, so protection does not stop one from pressing Merge through GitHub: the hooks do, and the record shows it. Who should decide what, and in which
order the present work could come together, is proposed in [INTEGRATION.md](INTEGRATION.md).
