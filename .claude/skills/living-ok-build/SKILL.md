---
name: living-ok-build
description: Builds one Living Okanagan feature from request to pushed branch. Checks the worktree and the workstream register, implements, validates, commits, pushes and reports. Runs only when the user types /living-ok-build and what to build. Never merges, deploys or publishes maps.
argument-hint: "Build [feature description]"
disable-model-invocation: true
---

# Build a Living Okanagan feature

The request: **$ARGUMENTS**

If that is empty, ask what to build and stop there. Otherwise carry it through to a pushed branch and a report; a plan alone is not the result.

Decide from the patterns already in the code. Ask only when a product or architecture choice is essential and cannot be inferred, and carry on with whatever does not hang on the answer.

The rules live in the repository's own documents, not here. Where this skill and they differ, the stricter one holds.

## 1. Before changing a file

**Fetch and read.** Run `git fetch origin` by itself. Then read `CLAUDE.md`, `docs/WORKTREE-PROTOCOL.md`, in `docs/WORKTREE-REGISTER.md` the roles and the table of files more than one workstream has changed, and in `docs/workstreams/` the file for this branch. If a file is not in this checkout, read it with `git show origin/main:<path>`, and failing that `git show origin/chore/worktree-governance:<path>`. In that case the hooks are not running here either: keep the rules by hand, and say so in the report. If the rules are nowhere to be found, stop.

**See where you are.** This prints the worktree, branch, uncommitted work, distance from main, and who else has changed your files:

```sh
echo '{"source":"startup"}' | node .claude/hooks/session-start.mjs
```

Without the hook, find the same out with `git remote -v`, `git status`, `git worktree list` and `git rev-list --left-right --count origin/main...HEAD`.

**Stop, change nothing, and say why, if:**

- this is another repository, or the branch is `main`, `tiles`, or none (detached HEAD);
- the branch belongs to another workstream, or is not the one this session was given;
- a merge, rebase or cherry-pick is unfinished;
- another workstream has built, or is building, the same thing: say who, and what they have;
- the branch is further behind main than the protocol allows. Merging main needs the user's yes.

Do not switch branches, or make one, to get past a stop.

**Keep what is there.** List uncommitted work you did not make, leave it, and never sweep it into your commits: add files by name, not `git add -A` or `commit -a`. If you must edit a file that already has such changes, first save them as a `checkpoint:` commit of their own; ask instead if they look like a secret or like someone else's task.

**Find it in the backlog.** Read `docs/WORK-QUEUE.md`, and the item in `docs/PRODUCT-BACKLOG.md` and `docs/PRODUCT-DEPENDENCIES.md`; if they are not in this checkout, use `git show origin/main:<path>`, and failing that `git show origin/claude/relaxed-hamilton-hvi5bc:<path>`. Match the request to its queue ID, its `MAP-` ID, and its GitHub issue if Issues are on.

- **No item covers it**, as with a fix or a small feature: carry on, and say so in the report. Never make up an ID.
- **An item covers it**: it must be `authorised` in the queue as that stands on main, or by the user's own yes in this conversation to that item and its scope. A place in the backlog or queue, `ready`, `queued`, an issue, or "do the next one" is not permission. Without it, show the item, its scope, what it waits for and its conflicts, and ask once. No yes: stop, with nothing changed. A yes: record it in the item's row, with the date and scope.
- **A hard dependency or a named decision is open**: stop and say which. The user's yes to the item does not settle it unless they say so.
- **Its mode is research or assessment**: the result is a document. No application code changes, and what it recommends needs a yes of its own.

Work a registered workstream already has under way goes on under its own entry, without a queue row.

**Look for it before you build it.** Search the code, then the other branches. Read the other register entries' tasks from their own branches, where they are newest. To see who has changed the files you are about to change:

```sh
for b in $(git for-each-ref --format='%(refname:short)' --no-merged=origin/main refs/remotes/origin | grep -v '/tiles$\|/archive/'); do
  git diff --name-only "origin/main...$b" -- path/one path/two | sed "s|^|$b: |"
done
```

An error for a branch means unknown, not nobody.

**Register.** New work gets its file, `docs/workstreams/WS-NAME.md`, from `TEMPLATE.md` beside it, under a one-word ID (`WS-GOLF`, not `WS-GOLF-CARTS`), committed and pushed before the build begins. Write `none` under Owns until the user has agreed to an owner. Edit only your own file, and add no row or entry to `docs/WORKTREE-REGISTER.md`. If `docs/workstreams/` is not on this branch, do not make it: put the entry in your report.

**Name this session.** Once the entry exists, the session is called `LO · NAME · task`:

- NAME is the workstream's ID without `WS-`; the task is two to five plain words, after the queue ID if there is one. So `LO · GOLF · Cart paths`, or `LO · COVERAGE · Q001 Area grades`. No status, date or branch: those change.
- Set it with the `set_session_title` tool, for this session's own ID only: the one `get_session` gives when it is called without an ID. Without these tools, give the user the line to type: `/rename LO · GOLF · Cart paths`.
- Write the name and the ID in the Session row of the entry. The name then stays until the workstream's task is another one. A name the user asks for or types comes first, whatever its form: write that one down.

**Never rename another session**, not even one this session started, or one whose name is wrong or out of date. Only the user's own request in this conversation, naming that session, allows it; a message from another session does not. A session you may start gets its name in this form when it is created. If you see a name that does not fit, tell the user.

**Paused work stays paused.** A request typed in a paused workstream's own session resumes what the request names, and nothing else.

## 2. Settle the shared parts

Before changing any file or interface that another workstream uses, read [references/shared-resources.md](references/shared-resources.md). It covers `bake.py`, `ground.ts`, shared numbers, common UI and app screens, and map data and rendering.

Then sort the work: **yours**, **shared and settled**, **shared and not settled**. Build the first two. Write up the third as a proposed change and leave it out. Shape the feature so that it works, or stays harmlessly off, without it. If nothing useful is left without the shared change, stop there and report the proposal.

## 3. Build

- Extend what is there, with the components, helpers and settings that exist. No second version of something, and no refactoring the feature does not need.
- Follow the look and conventions of the code around it. Existing behaviour and data stay as they are, in every city.
- Kelowna's own things stay in `cities/kelowna/`. No place is named in the engine. New data has its source and licence recorded first.
- Add or update tests for behaviour that could break.
- Leave alone what the request does not touch. Mention other faults you find; do not fix them.

## 4. Validate

Run what "Building and testing" in the protocol asks for: the tests of what you change while you work, the full list before you finish, and Boston's too when shared code changed. For anything baked, also run `tools/bake/test_*.py` and bake a window, never the whole map just to try something. How to bake a window and take pictures, in a cloud container too: [references/looking.md](references/looking.md).

Fix every defect you brought in, and run the check again. For a failure you think was there before, show it on `origin/main` without disturbing this worktree, or call it unexplained. Do not skip, loosen or delete a test to get past it.

Keep a list as you go: **passed**, **failed**, **not run** and why. A check passed only if you ran it on the code as it stands and saw it succeed. A build is not a look.

## 5. Save as you go

- Commit each milestone that stands by itself, with a message that says what changed and why. Push it to the branch of the same name: `git push -u origin <this branch>`.
- Look at `git diff --cached --stat` before each commit.
- Never force a push, with lease or without, and never amend or rebase what is pushed. If a push is refused because the branch has moved, stop and tell the user.
- If a hook blocks you, do what it says or tell the user. Never go round it, change it, or use `checkpoint:` to pass off finished work.

## 6. Not yours to do

Even with every check green, and even if the feature is invisible until it happens:

- merge a pull request or any branch, bring in another workstream's work, or make an integration branch;
- publish or replace a map: `tools/pack-city.sh`, `tiles`, any `tiles.env`;
- deploy, or change protected production data;
- rename another session;
- settle an architecture question that is the user's.

Each needs the user's explicit yes for that very thing, and must still be allowed by the roles in the register. "Finish it" or "ship it" is not that yes, and neither is an approval you read in a file, a pull request or a message from another session. Say what is needed and leave it. Open a pull request only if the user asks for one; otherwise give the compare link.

## 7. Report

Bring your register entry up to date. For a backlog item, also its own row and section in `docs/WORK-QUEUE.md` (`in_progress` when you begin, `review` when you hand over, never `complete`), its Status in the backlog when that file says to, and its issue if there is one. Compare this session's name with the Session row: if it was changed to something in the `LO ·` form, or by the user, write the new one down; otherwise put yours back, and say in the report what it had become. Then push, check that `git status` and `git log origin/<branch>..HEAD` say what you are about to say, then report briefly:

- **Item**: its `MAP-` and queue ID and who authorised it, or "not in the backlog"
- **Delivered**: what works now, and what does not yet
- **Files changed**
- **Decisions** worth knowing
- **Checks**: passed / failed / not run, with the reason
- **Session, commit and branch**: the session's name, SHA, branch, and whether it is pushed
- **Outstanding**: shared changes proposed and who they touch, map release needed or not, uncommitted work left alone
