# Workstream register

Who is working on what. Each workstream has a file of its own in [workstreams/](workstreams), so that no two sessions write in the same place. This page
holds what they share: the roles, and what is to be settled between them. The rules are in [WORKTREE-PROTOCOL.md](WORKTREE-PROTOCOL.md).

**The overview** is put together when you ask for it, and never saved:

```sh
git fetch origin && npm run workstreams
```

**Whether all this still holds** is looked up too: `npm run governance` compares it with the branches, the pull requests, the queue and the release, and `npm run governance -- branches` gives every branch its class. What is written below with a date is as it was then.

**New work.** Copy [workstreams/TEMPLATE.md](workstreams/TEMPLATE.md) to `workstreams/WS-NAME.md`, under a one-word name, and fill it in. The first six rows are required, and the
hooks block commits, builds and bakes until they are filled in. A pull request also needs what the user authorised and, once the work stops, the handover: the last rows of the template. "Interfaces: none" is an answer. "Unknown" is not, for new work.

**Who keeps it.** Each workstream edits its own file, on its own branch, and pushes it: at the start, when its files or status change, and when it stops. Nobody edits another's. The
hooks read each file from that workstream's own branch on GitHub, so others see it after their next `git fetch origin`, without waiting for a merge. They go by the layout: `# ID`, then
a table of `Field` and `Value`, with names, branches and paths in `backticks`.

**Status** is one of: active, interrupted, checkpointed, blocked, ready for validation, complete, unknown. A workstream that is complete, merged or abandoned no longer holds its files.
"In short" and "On main" are what the overview shows. Without "In short" it shows the status.

**No entry goes on this page.** Until 25 December 2026 they were all here, with a table over them, and any two branches clashed in it. A branch from before that keeps its entry here until it
merges main. Git then reports a conflict: put what the branch says into the workstream's own file, and leave the entry off this page.

Where the workstreams meet, and an order for bringing them together, is in [INTEGRATION.md](INTEGRATION.md); numbers are in [SHARED-NUMBERS.md](SHARED-NUMBERS.md).

**What it does not say.** Having changed a file does not make a workstream its owner. Where nobody has agreed an owner, it says so.

## Roles

These count only as they stand on `main`. A branch cannot give itself a role.

| Role | Who |
|---|---|
| Integration owner | nobody, since 29 December 2026. WS-SILVERSTAR had it last, for the release of 26 December, which is done. The user names the next one when there is something to join. Merging to main stays with the user, on GitHub |
| Map-release owner | `WS-SHORERELEASE`, for one release: the shore at Kinsmen Park and along Knox Mountain, and the washrooms at Tugboat Bay, by the user's yes of 30 December 2026; nobody again once it is live. The user names the next one for one release at a time. Each release still needs the user's yes, and only the user merges it to main |

To give a role to a workstream, begin the row with its ID in backticks. With nobody in it, begin with the word: the hooks then let no session join branches or change the released map. Only what the row begins with counts; a map or a workstream named later in it, as above, holds nothing.

Where a role says that the user merges to main, they press Merge, or add the label `merge-approved` themselves: the workflow `auto-merge` then does it once the checks pass, except what it leaves to be merged by hand (the
user's decision, 25 December 2026; the label since their request of 29 December). See "Integration" in the protocol.

## Where things stand

Looked up on GitHub on 29 December 2026, about 01:00 UTC, with main at `fc84e87`. Where this and a workstream's own entry differ, this is the newer; `npm run governance` is newer still. The entries themselves are left for their workstreams to bring up to date, as the rule above says.

These are the branches of the first releases, by pull requests 3, 8, 16 and 19. That their commits are on main does not say that their task is finished: only the workstream or the user can. What came later is in the workstreams' own files.

| Branch | At | Not on main |
|---|---|---|
| `claude/youthful-meitner-pq0brv` (WS-GOLF) | `6df226f` | nothing |
| `claude/confident-darwin-qfntw6` (WS-COURTS) | `79b5d82` | nothing |
| `claude/awesome-curie-qynmlx` (WS-MISSION) | `7fcac66` | nothing |
| `claude/sweet-feynman-xvfl5h` (WS-MIDTOWN) | `93e08a5` | nothing. Its session made `claude/next-release` |
| `claude/dreamy-gates-wgleo5` (WS-KETTLE) | `d99165b` | nothing by git's count, but its unfinished `height()` and `drape()` were **left out by hand** when it was merged |
| `claude/magical-brahmagupta-rc30dv` (WS-NORTHEND) | `b8f8f88` | **4 commits**: the newest work on the North End, last pushed on 25 December. The only branch here with work that main lacks |
| `claude/modest-ptolemy-5amail` (WS-PANDOSY) | `3332b34` | nothing. Gyro Beach Park came with pull request 8 |
| `claude/practical-allen-jpphmr` (WS-BEACHES) | `ad89b25` | nothing, with pull request 8 |
| `claude/rutland`, which has no entry of its own | `c38f5e0` | nothing, with pull request 8 |
| `claude/next-release` (WS-RELEASE) | `250e966` | nothing, with pull request 19 |
| `claude/nice-newton-yh9198` (WS-RAILTRAIL) | `abcbbba` | nothing, with pull requests 16 and 22 |
| `chore/worktree-governance`, `claude/hopeful-planck-x7n0hj` (WS-SKILL) | | nothing: pull requests 1, 4 and 6 |

## Where the first entries come from

Audited 24 December 2026, about 05:30 UTC, with main at `090e4fe`. Each entry says how its facts are known:

- **Verified on GitHub**: read from the branch itself.
- **Verified session**: Claude's session service names this branch for the session, and says whether it holds unpushed work.
- **Reported**: from the session's own checkpoint report of 24 December, about 04:00 UTC. Its container cannot be seen from outside, so nobody
  else has checked what is said of its worktree. All six of those branches were pushed later that day and read again.

Every reported worktree has the same path, `/home/user/living-okanagan`, because each cloud session has a machine of its own. They are
eight different folders on eight machines.

## Files more than one workstream has changed

Only work that is not on main, as it is on GitHub (25 December 2026, 05:10 UTC). Everything else that was listed here on 24 December has come together on main.

| File | Workstreams |
|---|---|
| `cities/kelowna/bake.json` | four: PANDOSY, NORTHEND, BEACHES, `claude/rutland` |
| `tools/bake/bake.py` | three: NORTHEND, BEACHES, `claude/rutland` |
| `cities/kelowna/bake/landmarks.py` | three: PANDOSY, BEACHES, `claude/rutland` |
| `cities/kelowna/city.json` | three: PANDOSY, BEACHES, `claude/rutland` |

The last two have since been split, on 25 December 2026: a neighbourhood's views and cards are in `cities/kelowna/places/`, its models in a module in `cities/kelowna/bake/`, a file for each.

In a trial merge with main, WS-BEACHES conflicts in 8 files, `claude/rutland` in 4 and WS-PANDOSY in 2; WS-NORTHEND and the Rail Trail in none.

What each of them changes there, and the clashes that no file comparison shows, are in [INTEGRATION.md](INTEGRATION.md).

## Still to be cleared up

Written on 24 December.

**All eight workstreams are on GitHub.** The six that were not were pushed about 13:30 UTC on 24 December. Each branch holds one commit on `090e4fe` with exactly the files its report listed.

**What was only in containers is saved too**, on the branch [`archive/recovered-work`](https://github.com/stmorris13-YLW/living-okanagan/tree/archive/recovered-work), commit `bc123c9`. It is to be read, never merged or deployed, and shares no history with main. Its README says
what each file is, and `SHA256SUMS` has the checksums.

- WS-GOLF: the beach and courts code it dropped, with the checksum the session gave. Four small edits that went with it were made again from the session's record: there is no original left to compare them with.
- WS-PANDOSY: patches of both stashes, `cdb6e06` and `3b2e61e`, with the checksums the session gave. The stashes themselves are still in its container (reported, 24 December). **`cdb6e06` must not be applied to current code**: its numbers mean other things now.
- WS-MISSION: nothing needed saving. The nine tiles it replaced are the same as in the published map (compared by checksum), and `layers.pkl` can be made again while Overture still offers release 2026-12-16.0.

What did not agree, or could not be explained:

- WS-PANDOSY has more than its 11 files. Stash `cdb6e06` holds an earlier `cities/kelowna/bake/detail.py` and earlier changes to `overture_layers.py`, `solids.py` and
  `ground.ts`; stash `3b2e61e` holds about a dozen earlier lines. The session says both are replaced and not needed. The 11 files do not hold them; the archive does. The commit `ad267a4` in its checkout is, it
  says, its own earlier merge of what is now on main, and holds nothing else.
- WS-KETTLE's local branch `kv-wip` stands at `a78765f`, which is on main (verified): nothing to save there.
- WS-COURTS and WS-MISSION: WS-MISSION had not checked whether WS-COURTS draws its fields. It does, all 13 (compared by position).
- WS-MIDTOWN and WS-MISSION: both claim prop number 9. No report mentioned it.

## Decisions waiting for the user

1. **What is left open** in [INTEGRATION.md](INTEGRATION.md#what-has-happened-since).
2. **The order after WS-NORTHEND** of the paused workstreams, below.

**The paused workstreams go on**: the user's yes of 29 December 2026, for WS-NORTHEND, WS-BEACHES, WS-COURTS, WS-KETTLE, WS-MIDTOWN, WS-MISSION and WS-PANDOSY. WS-NORTHEND is suggested first: it alone has work that main lacks. The yes is to going on with what each entry says is left. It is no yes to a pull request, a merge or a map release, and it starts nothing by itself: each begins in a session of its own, by the steps in `CLAUDE.md`.

WS-GOVERNANCE stays open although its work is on main, because it is the owner of the rules and hooks. Complete, it would own nothing, and any session could change them without asking.

The rest of what waits is in the audit, which is always newer than this page.

Settled on 29 December 2026: the protection of `main` and `tiles`, which the user switched on; both roles, held by nobody until the next release; which finished tasks are finished, where the user left the judgement to WS-HARDENING and each entry says so.

Settled: the numbers, by the release of 25 December.

## Branches that no workstream has

Those that cannot be told from git. The classes are the protocol's, under [The life of a branch](WORKTREE-PROTOCOL.md#the-life-of-a-branch). Branches whose every commit is on main need no row. A row here is no permission to delete.

| Branch | Class | Why |
|---|---|---|
| `tiles` | Recovery/archive | the released maps. The site's build downloads from it, and nothing on it is rewritten or deleted. See "Map release" in the protocol |
| `satellites` | Recovery/archive | orbits for the live site. The workflow `satellites` overwrites it every few hours, and nobody else touches it |
| `archive/recovered-work` | Recovery/archive | work saved from containers on 24 December 2026, to be read only |

## Finished before the register

Their commits are all on main, and the session service says they hold nothing unpushed. Nothing here is a reason to delete a branch: that is the user's choice.

| Branch | Session | Behind main |
|---|---|---|
| `claude/adoring-newton-c7prjg` | "Kelowna landmarks and downtown details", `session_01VtiR9PEi1bvMM8nNVy1rQR` | 0 |
| `claude/serene-dirac-9kbtfc` | "IoT capabilities expansion", `session_01VtiR9NYXJVm7Q2pnuQysYP` | 4 |
| `claude/keen-cray-ei463p` | "Colonial living world expansion to Okanagan", `session_01VtiR9SNknK6Ea4UoRDPzab` | 9 |
| `claude/affectionate-sagan-6x6yd4` | "Kelowna living world map", `session_01VtiR9QEgoYvNZAyog2dgMg` | 19 |
| `kelowna` | unknown | 23 |
