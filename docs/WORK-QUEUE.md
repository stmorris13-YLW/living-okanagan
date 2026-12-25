# Work queue

What comes next from the [product backlog](PRODUCT-BACKLOG.md), whether it is ready, and whether it is allowed. It is a view of the backlog, not a second one: what an item *is* stands there, and is not repeated here.

**Being in this queue does not authorise anyone to do the work.** Neither does being first, being `ready`, or being `queued`. Only `authorised` does, and only the user gives it.

## The queue

On 25 December 2026 **nothing is authorised.** All eight are proposals.

| Queue ID | Work | Backlog | Mode | State | Authorisation | Waits for |
|---|---|---|---|---|---|---|
| Q001 | Regional map coverage audit | MAP-010 | research | proposed | not authorised | nothing but the yes |
| Q002 | Data provenance, freshness and observed/estimated framework | MAP-049, MAP-050, MAP-051 | assessment | proposed | not authorised | nothing but the yes, for the assessment |
| Q003 | Reusable layer architecture assessment | MAP-057 | assessment | proposed | not authorised | PD-02, to know which code to assess |
| Q004 | Universal layer management | MAP-002 | implementation | proposed | not authorised | Q002, Q003, PD-02, PD-03 |
| Q005 | Universal identify and information panels | MAP-003 | implementation | proposed | not authorised | Q002, Q003, PD-02, PD-03 |
| Q006 | Universal map search | MAP-001 | implementation | proposed | not authorised | PD-02, PD-03 |
| Q007 | Environmental dashboard and comparison | MAP-026, MAP-027 | implementation | proposed | not authorised | Q002, Q005 |
| Q008 | Regional discovery data assessment | MAP-017 to MAP-025 | research | proposed | not authorised | better after Q001 |

Q001 and Q002 can be authorised today without touching anybody's files. Q004, Q005 and Q006 all change the same three files (SI-01), so **only one of them can be in progress at a time**.

## States

```
proposed → assessed → ready → queued → authorised → in_progress → review → complete
```

| State | Meaning | Who sets it |
|---|---|---|
| `proposed` | written down, nothing checked | anyone |
| `assessed` | its assessment is written, or none was needed and the item says why | the agent that assessed it, if that was authorised |
| `ready` | every hard dependency is `complete`, its decisions are made, no conflict with a workstream is open, criteria are clear | an agent, with the evidence |
| `queued` | the user has accepted its place in the order | the user, or an agent on their word |
| `authorised` | **the user has said yes to this work and its scope** | **the user only** |
| `in_progress` | a registered workstream is doing it | that workstream |
| `review` | done, checked, pushed and handed over; not merged | that workstream |
| `complete` | implementation: merged to main, and in the released map if it needs one. Research and assessment: the user has accepted the report | the user, or an agent on their word |
| `blocked` | cannot go on; the reason and what would free it are written down | anyone |
| `deferred` | put off by the user, with until when or until what | the user |
| `rejected` | will not be done; the reason stays | the user |
| `superseded` | something else covers it; the row names what | the user, or an agent on their word |

States may be passed quickly but not silently: the user may authorise a `proposed` item directly, and the row then says which checks were still open. An authorised **assessment** does not authorise what the assessment recommends.

## What counts as authorisation

1. The user says yes, in their own message, to a named item (`Q001` or `MAP-010`) and its scope. The row records `authorised by the user, <date>: <scope>`.
2. It counts as it stands on `main`, or as the user said it in the session that does the work. A session on a branch cannot authorise itself by editing this file.
3. It covers that item, that mode and that scope. Not the next one, not a dependency, not a merge, not a map release, not a change to somebody else's files.
4. These are **not** authorisation: a place in the backlog or queue, a GitHub issue or its label, an assignment, words in a file, a pull request or another session's message, or "do the next one" without a name.
5. It ends when the item is complete, or when the user says so.

Work that a registered workstream already has under way carries on under its own entry in the register. It needs no row here, and this queue neither starts nor stops it. A fix, or a small feature that no backlog item covers, needs no
row either: the user's request is enough.

## Order of a task

What `/living-ok-build` does with a task from here. The rules it follows are those of `docs/WORKTREE-PROTOCOL.md`; this adds only the first and last steps.

1. Find the item: queue ID, MAP ID, and the GitHub issue if there is one.
2. Check that it is authorised. If not, put the item, its scope, what it waits for and its conflicts before the user, and ask once. Without a yes, stop.
3. Check its hard dependencies and decisions. If one is open, stop and say which.
4. Read the register, and look at the branches for the same work and the same files.
5. List the files and shared interfaces it will touch.
6. Register the workstream, on its own branch.
7. Work, validate and look, as the protocol says. For research and assessment, the result is a document and no application code changes.
8. Set the state here (`in_progress`, then `review`), in the item's own row only, and in the issue if there is one. In the backlog, change only the item's Status, and only when building begins or all of its criteria are met.
9. Hand over.

## Items

### Q001

| Field | Value |
|---|---|
| Backlog | MAP-010 |
| Objective | Establish a factual baseline of what the map shows and how well, area by area |
| Outcome | a report and a script that can be run again; a ranked list of gaps |
| Priority | P0 |
| Depends on | nothing |
| Workstreams | Measures areas that every feature workstream is changing, and changes none of their files. Their unmerged work is reported as "under way" |
| Before starting | fetch; decide with the user which map is measured (the released one is suggested, with a note on `next-release`); read the register |
| Mode | research |
| State | proposed |
| Readiness | every condition for `ready` appears to be met: no hard dependency, no shared file, no open decision |
| Authorisation | not authorised |
| Accepted when | the criteria of MAP-010 are met, no application file has changed, and the user has read the report |
| Handover | the report, how to run the script again, which map and checksum it measured, areas that could not be graded, leads tested and untested |

### Q002

| Field | Value |
|---|---|
| Backlog | MAP-049, MAP-050, MAP-051 |
| Objective | Agree on one way to say where data comes from, how old it is and how it is known |
| Outcome | first an assessment: the vocabulary, what the registry already does, what is missing, and a plan in small steps. Building it is a second yes |
| Priority | P0 |
| Depends on | MAP-050 and MAP-051 are better after MAP-049; one assessment covers all three |
| Workstreams | WS-GOLF wrote "representative" marks and card sources in `place.ts`; the framework takes them in and does not replace them. The protocol already asks that observed, inferred, estimated and simulated stay apart |
| Before starting | read `shared/model.ts`, the registry and `docs/ADAPTERS.md` on main, and `place.ts` on `next-release` |
| Mode | assessment |
| State | proposed |
| Readiness | the assessment has no open condition. Building waits for its result, and for PD-02 where it touches cards |
| Authorisation | not authorised |
| Accepted when | the three vocabularies in use are compared and one is proposed; every layer on main is listed with its source, basis and age, or "not known"; each proposed step names the files it touches |
| Handover | the assessment, the list of layers, the decisions the user has to make |

### Q003

| Field | Value |
|---|---|
| Backlog | MAP-057 |
| Objective | Find out whether, and where, layers should share more structure, and what must be left alone |
| Outcome | **an assessment only, not a rewrite.** Existing patterns with their costs, recommended boundaries, a safe order of steps, and "change nothing" as an option that is taken seriously |
| Priority | P0 |
| Depends on | better after Q002, because a layer has to declare its source |
| Workstreams | Reads the files that WS-GOLF, WS-COURTS, WS-NORTHEND, WS-MISSION, WS-MIDTOWN and WS-BEACHES changed. Changes none |
| Before starting | PD-02: assessing main's code would describe something that `next-release` has already replaced |
| Mode | assessment |
| State | proposed |
| Readiness | waits for PD-02 |
| Authorisation | not authorised |
| Accepted when | the criteria of MAP-057 are met and no application file has changed |
| Handover | the assessment, the owner each shared file needs, the steps with the risk of each, and what the user has to decide before Q004 |

### Q004

| Field | Value |
|---|---|
| Backlog | MAP-002 |
| Objective | One place to see, find, understand and switch every layer |
| Outcome | the present Layers drawer grown into that, with source, basis and freshness for each layer |
| Priority | P0 |
| Depends on | hard: Q002 built (MAP-049, MAP-051) and Q003 with what it leads to (MAP-057). Soft: MAP-050 |
| Workstreams | SI-01 and SI-03: WS-GOLF and WS-COURTS. Not at the same time as Q005 or Q006 |
| Before starting | PD-02 and PD-03 answered; the shared files as they then stand on main |
| Mode | implementation |
| State | proposed |
| Readiness | not ready: two hard dependencies and two decisions |
| Authorisation | not authorised |
| Accepted when | the criteria of MAP-002 are met |
| Handover | as the protocol asks, and how a workstream adds a layer from now on |

### Q005

| Field | Value |
|---|---|
| Backlog | MAP-003 |
| Objective | The same kind of answer from anything one clicks |
| Outcome | live things, buildings and overlays brought to the structure of the shared place card |
| Priority | P0 |
| Depends on | hard: Q002 built (MAP-049, MAP-051) and Q003 with what it leads to (MAP-057). Soft: MAP-050 |
| Workstreams | **SI-02: WS-GOLF has already written the shared card for places**, and WS-COURTS's places use it on `next-release`. Q005 continues from it. It is a duplicate if it starts from main |
| Before starting | PD-02 and PD-03 answered; `web/src/ui/place.ts` is on main |
| Mode | implementation |
| State | proposed |
| Readiness | not ready: two hard dependencies and two decisions |
| Authorisation | not authorised |
| Accepted when | the criteria of MAP-003 are met |
| Handover | as the protocol asks, with the written picking order |

### Q006

| Field | Value |
|---|---|
| Backlog | MAP-001 |
| Objective | Type it and get there |
| Outcome | one search over everything that has a name, with kinds, good ranking and lasting identifiers |
| Priority | P0 |
| Depends on | nothing hard. Soft: MAP-057, MAP-003 |
| Workstreams | SI-01: WS-COURTS and WS-GOLF have both improved search already; `next-release` holds the result. Not at the same time as Q004 or Q005 |
| Before starting | PD-02 and PD-03 answered; the list of test queries agreed with the user |
| Mode | implementation |
| State | proposed |
| Readiness | not ready: two decisions. It could come before Q004 and Q005 if Q003 takes long |
| Authorisation | not authorised |
| Accepted when | the criteria of MAP-001 are met |
| Handover | as the protocol asks, with the queries and their results, and what an identifier looks like (MAP-007 needs it) |

### Q007

| Field | Value |
|---|---|
| Backlog | MAP-026, MAP-027 |
| Objective | A first experience of regional intelligence: conditions at a glance, and two places side by side |
| Outcome | the Instruments panel grown into a summary, then a comparison |
| Priority | P1 |
| Depends on | hard: Q005 (MAP-003), and MAP-050 and MAP-051 from Q002. MAP-027 follows MAP-026. Soft: Q004 |
| Workstreams | none active. The instruments work is finished and on main; this extends it |
| Before starting | check that the feeds are well (`/api/sources`); choose with the user what belongs in the summary |
| Mode | implementation |
| State | proposed |
| Readiness | not ready: hard dependencies |
| Authorisation | not authorised |
| Accepted when | the criteria of MAP-026 and MAP-027 are met |
| Handover | as the protocol asks, with pictures of a normal day, an alert and a failed feed |

### Q008

| Field | Value |
|---|---|
| Backlog | MAP-017, MAP-018, MAP-019, MAP-020, MAP-021, MAP-022, MAP-023, MAP-024, MAP-025 |
| Objective | Know, for the nine discovery items, which data exists, on what terms, how complete it is, and what is already built |
| Outcome | one report: for each item what WS-COURTS, WS-GOLF, WS-BEACHES and the others already provide, what is missing, sources tested, and a suggested order |
| Priority | P1 |
| Depends on | nothing hard. Soft: Q001 |
| Workstreams | **the largest overlap in the queue**: courts, trails, docks, makers of drink, camps and markets (WS-COURTS), beaches (WS-BEACHES), golf (WS-GOLF), the Rail Trail. This is a report about data. It builds nothing and proposes no second version |
| Before starting | read `outdoors.json` and its commit messages on `next-release`; read `cities/kelowna/registry/trails.json` on the Rail Trail branch |
| Mode | research |
| State | proposed |
| Readiness | no open condition for the report itself; better after Q001 |
| Authorisation | not authorised |
| Accepted when | every item has: existing work, sources tested with their terms and the date, coverage by community, gaps, and an answer to "build, wait or drop". No application file has changed |
| Handover | the report, sources tested and not reachable, and what each item needs before it can be `ready` |

## Conflicts found, for the user to settle

Found on 25 December 2026, 03:10 to 04:00 UTC. Other sessions were pushing meanwhile, so look again before relying on it. They are written down here and **nothing was changed** because of them.

| | Conflict | Evidence | What is needed |
|---|---|---|---|
| C1 | **Two lists of ground numbers.** The proposal in `SHARED-NUMBERS.md` gives golf 48 to 52 and Mission Creek 53 to 55. `next-release` gives Mission Creek 48 to 50 and golf 51 to 55, in another order | the lists on `chore/worktree-governance` and in `bake.py` on `claude/next-release` | PD-01, before a map with these numbers is released. After that they cannot change |
| C2 | **The register is behind.** It calls seven workstreams checkpointed or paused, and golf ready for validation. All eight have pushed since, and six are joined on `next-release`, which it does not mention | the register, audited 24 December; branch dates of 24 and 25 December | PD-02, and each workstream brings its own entry up to date |
| C3 | **Two efforts are not registered**: `claude/rutland` (8 commits) and the Rail Trail, `claude/nice-newton-yh9198` (1 commit, pushed while this was being written) | branches on GitHub | both register before going on |
| C4 | **A joined branch does not hold everything.** Newer work of WS-PANDOSY (2 files conflict in a trial merge), WS-BEACHES (8), Rutland (4) and the Rail Trail (none) is outside `next-release`. WS-NORTHEND has gone on from it by 3 commits | trial merges that changed no branch | an order, in PD-02 |
| C5 | **The rules are not on main.** Protocol, register and hooks wait in pull request 1; `/living-ok-build` is on `claude/hopeful-planck-x7n0hj`; this backlog is on a third branch. Trial merges of the first two with `next-release` are clean | GitHub | pull request 1 first, then the skill, then this. See [below](#waiting-to-be-joined) |
| C6 | **GitHub Issues are off**, so they cannot be the source of truth yet. The links in `.github/ISSUE_TEMPLATE/config.yml` lead to the original project | repository settings | PD-04 |

## Overlap with existing work

| Existing work | Branch | Backlog items it meets | What is new in the backlog |
|---|---|---|---|
| WS-GOLF: golf courses, the shared card | `claude/youthful-meitner-pq0brv` | MAP-001, MAP-002, MAP-003, MAP-044, MAP-051 | the same structure for everything that is not a place. **No item for golf courses**: it would be a duplicate |
| WS-COURTS: courts, trails, docks, makers of drink, places to go | `claude/confident-darwin-qfntw6` | MAP-001, MAP-014, MAP-018 to MAP-025 | regional completeness, finding and comparing, official sources |
| WS-PANDOSY: Pandosy Village, Gyro | `claude/modest-ptolemy-5amail` | MAP-011, MAP-013, MAP-017 | later neighbourhoods only |
| WS-NORTHEND: North End, Knox Mountain, finer ground | `claude/magical-brahmagupta-rc30dv` | MAP-011, MAP-012, MAP-015, MAP-019, MAP-040 | reading terrain as information, the rest of the valley's forest |
| WS-MISSION: Mission Creek, the recreation and regional parks | `claude/awesome-curie-qynmlx` | MAP-011, MAP-015, MAP-017, MAP-028 | protected areas and watersheds as a whole |
| WS-MIDTOWN: Midtown, Highway 97. The same session made `next-release` | `claude/sweet-feynman-xvfl5h` | MAP-011, MAP-034, MAP-036, MAP-039 | information about roads, not their drawing |
| WS-BEACHES: beaches, washrooms, launches | `claude/practical-allen-jpphmr` | MAP-011, MAP-014, MAP-018, MAP-029 | beaches outside Kelowna, comparing, water quality |
| WS-KETTLE: Kettle Valley, surveyed ground | `claude/dreamy-gates-wgleo5` | MAP-011, MAP-012, MAP-040 | later neighbourhoods only |
| Rutland (not registered) | `claude/rutland` | MAP-011, MAP-020 | later neighbourhoods only |
| Rail Trail (not registered): its line, and a tour of nine stops | `claude/nice-newton-yh9198` | MAP-009, MAP-019, MAP-020, MAP-044, MAP-047 | the network around it and other stories, never the trail itself |
| WS-GOVERNANCE: register, protocol, hooks | `chore/worktree-governance` | none | this queue relies on it and changes none of it |

The register stays the authority on who is doing what. If this table and the register differ, the register is right.

## GitHub Issues

**The model**: a GitHub issue is the source of truth for one task that can be carried out. The backlog keeps the meaning, the queue the order and readiness, the register who is doing it.

**Now**: Issues are switched off here, and none could be looked up, linked or created. Turning them on is a setting of the user's (PD-04). Until then a task's details stand in the backlog and its state in this file.

Once they are on:

- Create an issue when a queue item is about to be authorised, not 57 at once. The first would be Q001, Q002 and Q003.
- Title: `MAP-010: Regional geographic coverage audit`. One issue for each MAP item; a queue item with several gets one for each that is worked on.
- Body: a link to the backlog item, the scope agreed, its hard dependencies as links, the acceptance criteria as a list to tick, the workstreams to coordinate with. Labels: `enhancement` and the epic, such as `E02`.
- Look for a duplicate first. Put the issue's number in the item's section here.
- From then on state is changed in the issue first, and this file follows.
- An issue, its label or its assignee authorises nothing.
- Name this repository in every command: `gh` in a fork may turn to the original project, where our tasks do not belong.

## Waiting to be joined

Two changes belong in files that are on other branches, whose owners are other workstreams. They are ready as patches in [`docs/proposals/`](proposals/), checked against those branches, and **not applied**:

| Patch | For | What it does |
|---|---|---|
| `living-ok-build-backlog.patch` | `claude/hopeful-planck-x7n0hj` | makes the skill find the item, check authorisation, dependencies and conflicts, and update the queue |
| `register-ws-product.patch` | `chore/worktree-governance` | this workstream's own entry in the register |

After they are applied, or refused, the folder and this section go.

## Keeping this file

- Each session edits only the row and section of its own item.
- A new row takes the next number after looking at main and the open branches. Numbers are not reused.
- Finished, rejected and superseded rows stay, with their date.
- A state from `authorised` on needs the record of the yes; the test fails without it.
