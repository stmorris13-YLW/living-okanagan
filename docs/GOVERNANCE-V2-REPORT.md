# Governance v2: what was found, changed and left (29 December 2026)

The record of WS-ENFORCE, begun with main at `a6d43b9` and finished with it at `e5c925b`. It is a report of one day and is not kept up to date: `npm run governance` and its `acceptance` and `branches` say how things stand now. Nothing here was merged, accepted, closed or deleted.

## What is enforced now, and was not

| Before | Now | Held by |
|---|---|---|
| Any words in the row Reviewed passed. WS-HARDENING and WS-REACH both recorded that their last commit was not read by the reviewer, and both merged | The row has one form: `` `commit`, by second-agent, user, person or program: what came out ``. A row in any other form does not pass. Nor does the pull request when the branch changed anything but a workstream's entry after that commit: a file added, taken out again or moved, one brought in from another branch, and every file of a conflict with main, however it was settled. What main brought and git joined by itself does not count. A branch cannot call itself "transition", nor take up a finished workstream's name, to get the easier rules. **Its limits:** the form proves only form: `second-agent: not yet reviewed` is in it. The last row Reviewed in an entry is the one read, also one inside a comment that a reader does not see. A branch named `revert-<number>-…` whose commits all begin `Revert "` is waved through, as before, for GitHub's own reverts. a program sees what was signed, not who signed, so a builder who writes `second-agent` untruly is not caught; and a row "Agreed shared files" added to one's own entry after the review is taken at its word, as before | `tools/governance/check.mjs`, `facts.mjs`, `policy.mjs`; tests, one in a real repository that walks each way round it, and independent reviews, by second agents given the change and not the conclusions, that tried to get past it |
| A merged item stayed `review` or was called `complete`; nothing kept a merge apart from the user's acceptance | The queue's `merged`. The audit finds a row that is behind a merge, and a row that says `merged` when the branch is not on main. No program sets `complete` | `tools/governance/audit.mjs` (`lifecycle`); `npm run governance -- acceptance` |
| A workstream's entry went on waiting for a merge that had happened | The audit finds it, with the pull request and commit | `audit.mjs` |
| In a shallow clone the audit reported 3 conflicts and 17 questions that were not so | It says there only what is certain; the rest is "could not be looked up", and `--strict` fails on it. The same audit was run in fresh shallow clones of this repository, of depth 8 and 50, and in the whole one: the shallow ones give no conflict, question or "verified" that the whole one does not, and propose no branch for deletion | `tools/governance/facts.mjs`, `audit.mjs`; a test that clones both ways |
| `ec19c44a2e`, a map's name, was read as the holder of the map-release role | A role is held only by the workstream its row begins with | `.claude/hooks/lib/repo.mjs` (`holder`) |
| An issue was compared with the first queue item that named it, and only the first issue of an item was read | An issue follows what its title names: a backlog item or a queue item. All of an item's issues are read | `audit.mjs`, `facts.mjs` |
| `main` took a pull request whose checks ran on an older main, when merged by hand | The ruleset file asks for a branch that holds all of main. So on GitHub since 30 December 2026, 13:33 UTC: the owner's step, below, is done | `.github/rulesets/main.json`; the audit reports the difference until it is made |
| A `tiles.env` without a checksum would pass the audit | It is a conflict | `audit.mjs` |

## Records brought in step

| Record | Change | Evidence |
|---|---|---|
| `docs/WORK-QUEUE.md`, Q050 to Q081 but Q060, and Q083, in all 32; and Q060 | `review` to `merged`, with the last pull request of the branch and its commit under "Waits for". None is `complete` | each branch is wholly on main: pull requests 73 (`fac05c4`), 65 (`d823029`), 71 (`eeb71d2`), 77 (`7ca2bb9`), 87 (`a6d43b9`), 85 (`ee482ff`) |
| `docs/WORK-QUEUE.md`, Q026 | its row lacked the last cell; now "nothing" | it is `complete` |
| WS-ACKNOWLEDGE, WS-CHANGELOG, WS-FIRES, WS-PLAY, WS-RECORDS, WS-REACH | "On main" names the pull request and the commit; "Next action" no longer waits for the merge, and keeps what it said before in quotation marks. Status is unchanged: none is complete | pull requests 66 (`b5350b9`), 86 (`4d49362`), 68 (`fdacce2`), 75 (`bf840c4`), 62 (`c881a49`), 87 (`a6d43b9`), each merged |

These six entries belong to other workstreams. They were changed on the user's request of 29 December 2026 to bring workstream records up to date where evidence supports it, in those two rows only.

## Left as they are, for the user

| What | Why it was left |
|---|---|
| **33 items merged, not accepted** | Only the user accepts. `npm run governance -- acceptance` lists them by pull request. For 19 of them (pull request 73) the review that is recorded names `2499bd9`, and the branch's code changed after it; for the other 14 the review names no commit, which nothing asked for when they were written |
| **Eleven items that cannot be placed**: Q082, and Q084 to Q093 | Their branches were merged once (pull requests 80 and 89) and have work since that is not on main. Whether an item is in what merged is not something the tool guesses: `acceptance` lists them apart, for whoever knows. Q084 to Q093 are WS-TOOLS's rows, and came in with main as main has them, `review` |
| **Issues 9, 10 and 13 are closed**, and the backlog has MAP-010 `proposed`, MAP-049 and MAP-057 `in_progress` | One of the two is wrong for each, and neither is this workstream's to change. WS-RECORDS's entry says it closed issues 10 and 13 on the user's yes; if that stands, it is the backlog's status that is behind. Issues 11 and 12 are open and MAP-050 and MAP-051 are in progress: those agree. Q002, the assessment of all three, is rightly complete |
| **The backlog says "All are `proposed`"** above an index in which 17 are in progress | The backlog's statuses were not to be touched |
| **Q040 to Q049 are complete, WS-DISCOVERY is "active"** | Its entry is its own, and it has later work |
| **WS-SHORETRIAL** says "On main: none" on main, and pull request 88 merged it during this work | Its entry is its own |
| **16 workstreams whose work is all on main and that are not complete** | "That its commits are on main does not say so": the user, or each workstream, says whether the task is finished |
| **A pull request is judged by its own copy of the checker** | `.github/workflows/check.yml` runs `tools/governance.mjs` from the pull request's merge checkout, so a pull request that changes the checker is checked by what it changed. It was so before. What guards it: such a change is class release, the check says so, and the user merges it by hand. Found by the second review; changing the workflow was not asked for |
| **In a shallow clone `check` may count main's own files as the branch's**, where git cannot join the two | It errs to the strict side and does not say why; `git fetch --unshallow origin` puts it right. GitHub's own run fetches everything. Found by the fourth review, not changed |
| **The queue's reader skips a row it cannot read**, such as one with no space after the first bar, and says nothing | As before; found by the second review, not changed |
| **The register's "Where things stand"** has `claude/magical-brahmagupta-rc30dv` at `b8f8f88`; it is at `dfce4ae` | A dated table; read it as of its date |

## Branch inventory

71 branches beside `main`, this one among them, on 30 December 2026 (UTC), with main at `e5c925b`. Other sessions were pushing and merging while this was written (pull requests 88 and 89 were merged during it, and two branches appeared), so the numbers move: `npm run governance -- branches` gives them as they are.

| Class | Number | |
|---|---|---|
| Merged and retained | 63 | every commit is on main; for one, `claude/phone-sharpness`, merging it would change nothing, and its own commit is not there |
| Active | 2 | `claude/kinsmen-knox-release` (WS-SHORERELEASE) and `claude/youthful-volta-ir1d8a` (WS-TOOLS; merged as pull request 89 during this work, with new commits since) |
| Awaiting integration | 3 | this branch (pull request 90), `claude/epic-gates-4vcdz5` (WS-CLARITY, pull request 91), `claude/four-areas-sources` (WS-FOURAREAS, pull request 80; Q082) |
| Recovery/archive | 3 | `tiles`, `satellites`, `archive/recovered-work` |

**No branch with work that main lacks was touched by this workstream**: neither the three that were there when it began (`claude/youthful-volta-ir1d8a` and `claude/shore-trial`, which their own workstreams have merged since, and `claude/four-areas-sources`) nor those that came since. Nothing was reset, merged, picked, renamed or deleted on any branch.

**A proposal, and no permission:** for 44 of the 63 merged branches nothing speaks against deleting them: every commit is on main, no pull request is open, and the workstream is finished or there is none. The command lists them by name. Of the other 19, 16 belong to workstreams that are not complete (the paused ones, those awaiting acceptance, and WS-GOVERNANCE); two, `kelowna` and `claude/adoring-newton-c7prjg`, stand on main itself with no workstream and no pull request, which is also how a session that has not begun looks; and `claude/phone-sharpness` holds a commit that is not itself on main. A shallow clone proposes none.

## What only the owner can do

1. **Switch on "Require branches to be up to date before merging"** for `main`: the four steps in [DEPLOY.md](DEPLOY.md#protecting-main-and-tiles), after this work is merged. Until then the audit reports that GitHub's rule differs from the file. Mind its cost, written there: bringing main into an approved pull request undoes the approval.
2. **Merge this pull request by hand.** It changes the checks and the rules, so `auto-merge` leaves it.
3. **Accept, or not, the 33 merged items.**
4. **Say which is right** for issues 9, 10 and 13.

## What this makes possible, and what it does not

A program can now ask, and get an answer that does not depend on what an agent says of itself:

| Question | Where |
|---|---|
| Is this work authorised, registered, and whose is it? | `check`, as before |
| Whose files does it change? | `check`, as before |
| Was it reviewed by another, and does that review cover the code as it is? | `handover --json`: `review.covers`, `review.changedSince` |
| Is it merged? Is it accepted? | `acceptance --json`: `merged`, `accepted`, `stage` |
| Which branches hold work, and which could go? | `branches --json`: `work`, `candidate` |
| Can I trust what the audit says here? | `--strict`, which fails while anything conflicts or could not be looked up |

What stays with a person, and should: the yes to the work, the merge, the acceptance, deleting a branch, and GitHub's settings.

What no program here can tell, still: that the reviewer named really was another, that a test was really run, that somebody really looked. A row is a signature, not a proof. An agent on the owner's own computer with the owner's login still looks like the owner.

What would be worth doing next, in this order:

1. **A reviewer that signs for itself.** Today the builder writes the row Reviewed. A review left by the reviewer where the builder cannot write it, for instance as a check run on the reviewed commit, would turn the signature into evidence.
2. **The hooks' own reading of the register in a shallow clone.** The session-start report and the guard still read a branch's own copy of an entry where main's is newer, and call a branch that shares no history with main "shallow". They are WS-GOVERNANCE's files and were not part of this.
3. **The checks' own blind spots**: no browser runs in them. One fixed view, drawn and compared, would move a first part of "seen working" from a person to a program.
4. **Acceptance as a record with a date**, beside the queue's one word, so that what was accepted, on which commit, can be read later.
