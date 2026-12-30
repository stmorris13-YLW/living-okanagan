# Ready for release

A green check says that the programs ran. It does not say that the change is right, that anyone saw it, or that the user wants it. This page keeps four things apart, says what shows each, and who may say so. The rules it rests on are in
[WORKTREE-PROTOCOL.md](WORKTREE-PROTOCOL.md); this adds none, and where the two differ the protocol holds.

**No level is read into another.** "CI passed" is never written as "tested", "tested" never as "seen on a phone", and "merged" never as "accepted".

## The four levels

| Level | What it means | What shows it | Who may say so |
|---|---|---|---|
| 1. The checks passed | the programs that run on every pull request ran, and none failed | the check `passed` on GitHub, for the commit that would merge. GitHub asks for a branch that holds all of main only once the owner has switched that on (see [DEPLOY.md](DEPLOY.md)); until then a check can pass on a branch that main has left behind | GitHub. Nobody writes it down by hand |
| 2. Verified | beyond the checks, what the change's class of risk asks for was run, and someone other than the builder read it | the rows Tests and Reviewed of the workstream's entry. "Stopped at" names the commit that Tests describes, and Reviewed names the commit that was read; `npm run governance -- check --pr` holds them against the branch | the builder, for Tests; someone or something else, for Reviewed |
| 3. Seen working | it was looked at as a visitor meets it | the row Tests, in so many words: what was looked at, on what, and what was **not** | whoever looked. A program's look in a software renderer is said to be that |
| 4. Accepted | the user has said that it does what was asked | the queue's `complete`, and the workstream's `complete`, on the user's word | the user only |

Between 2 and 4 stands the merge, which is none of them: it puts the change on `main`, and so live. The queue calls that `merged`.

## Level 1: what the checks cover, and what they do not

The workflow `check` runs, for every city: types, the tests, the page's build, that the page carries the city's name; that the shell, Python and Node tools parse; that the image builds, starts and serves with every feed switched off; and, for a pull request from this
repository, `governance check`.

They do **not** cover, and no green check may be quoted for:

| Not covered | Where it is covered instead |
|---|---|
| Anything drawn: no browser runs in the checks | level 3, by a look |
| A phone, a tablet, Safari, Firefox | level 3 |
| A keyboard and a screen reader | level 3. `tools/dev/access.mjs` finds what a program can find, and says nothing of how it reads aloud |
| The baked map: the tests that read it are skipped where it is not installed | level 2, on a machine with the map: `CITY=kelowna sh tools/get-city.sh` first |
| That the released map is the file that was baked | the map release, below |
| That the live site shows what was merged | `npm run governance`, after the deployment |
| A live feed: the tests never call a provider | `npm run probe`, by hand |
| Whether a source's licence allows the use | level 2: a person or an agent reads the terms. No test can |

## Level 2: what each class asks for

`npm run governance -- risk` names the class of a branch's changes and lists what to run. In short:

| Class | Run | Reviewed by another |
|---|---|---|
| docs | nothing by hand | no |
| small | types, tests and build for the city | no |
| feature | the same, and Boston's | no; a look on screen is asked for (level 3) |
| data | the same; a source and a licence recorded for each new thing, in `registry/` and `DATA_SOURCES.md`; what was baked compared with the map before it | **yes** |
| shared | the same, and Boston's | **yes** |
| release | the same | **yes**, and the user merges it by hand |

**The review counts for the commit it names.** A change to the code after it puts it out of date, and the pull request does not pass until that change is reviewed too. What the builder ran is Tests, never Reviewed.

## Level 3: what "seen" has to say

For anything a visitor sees, the row Tests says each of these, or says that it was not done:

- by day and by night, in summer and in winter, and at a phone's size;
- **on what**: a software renderer in a container, a desktop browser, a real phone. They are not the same, and the first is the usual one here;
- with the keyboard alone, where controls changed; with a screen reader, by name, where what is read aloud changed;
- in other cities, where shared code changed.

"Not tried: a real phone, a real screen reader, Safari or Firefox" is an honest row. A row that is silent on them is read as: not tried.

## A map release

Beside the above, in the order of "Map release" in the protocol:

| What | How it is shown |
|---|---|
| The file on `tiles` is the one that was baked | `tiles.env` carries its SHA-256, and `tools/get-city.sh` refuses a download that differs. The audit fails a `tiles.env` without one |
| It can be downloaded | step 3 of the map release, run before `tiles.env` is committed |
| The build works with it | `CITY=kelowna npm run build`, with the new map installed |
| The new map against the old | compared tile by tile, and looked at where they differ: this is its review |
| The live site shows it | `npm run governance` compares the map the site reports with the one `main` names. "The live site shows the same map" is the only proof that the deployment worked |

## After the merge

1. The checks run on `main`; `auto-merge` asks for them after its own merges.
2. Render deploys. `npm run governance` says whether the live site shows the map that `main` names.
3. The queue's row becomes `merged`, with the pull request and commit, and the workstream's entry says the same.
4. The user looks, and accepts or says what is to change: `npm run governance -- acceptance` lists what waits, with whether tests are recorded and what the review covers. What was seen on screen is in each entry's row Tests, and is not in that list. Only then is it `complete`.

## What no program here can tell

That a test was really run, that a review was really made by another, that somebody really looked. The checks see that someone put their name and a commit to it, where it can be read and compared, and that the branch has changed nothing but entries since. Whoever writes a row answers for it.
