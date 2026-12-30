import { execFileSync } from 'node:child_process';
// Gathers what the governance checks judge: git, the documents, GitHub and the live site. It only reads, and what cannot be
// looked up is null, never guessed. What it knows of branches is as of the last `git fetch origin`.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { MAIN, REGISTER, TILES, WORKSTREAMS, checkout, distance, entriesIn, git, mineSince, ours, parseRegister, register, ticked } from '../../.claude/hooks/lib/repo.mjs';
import { APPROVED } from '../../.github/auto-merge.mjs';
import { empty, filled, review, riskOf, words } from './policy.mjs';

const run = promisify(execFile), REPO = 'stmorris13-YLW/living-okanagan', SITE = 'https://living-okanagan.onrender.com/city/meta.json';
const lines = (s) => (s ? s.split('\n').filter(Boolean) : []), zero = (s) => (s ? s.split('\0').filter(Boolean) : []);
const read = (top, p) => { try { return readFileSync(join(top, p), 'utf8'); } catch { return null; } };
const remote = (b) => `refs/remotes/origin/${b}`;
const template = (top) => parseRegister((read(top, `${WORKSTREAMS}/TEMPLATE.md`) ?? '').replace(/^#\s+/, '### ')).entries[0];
const QUEUE = 'docs/WORK-QUEUE.md', BACKLOG = 'docs/PRODUCT-BACKLOG.md', AUTO = '.github/auto-merge.mjs';
/** every document that tells someone how work reaches main */
export const POLICY = ['CLAUDE.md', 'AGENTS.md', 'CONTRIBUTING.md', 'docs/WORKTREE-PROTOCOL.md', '.claude/skills/living-ok-build/SKILL.md', '.github/PULL_REQUEST_TEMPLATE.md'];

const cells = (l) => l.split('|').slice(1, -1).map((c) => c.trim());
const section = (s, title) => (s ?? '').split(`\n## ${title}\n`)[1]?.split('\n## ')[0] ?? '';
const table = (s) => s.split('\n').filter((l) => /^\| /.test(l)).map(cells);

/** The queue's items: its table, with the issue and the result from each one's section */
export function queue(text) {
  const parts = new Map(section(text, 'Items').split('\n### ').slice(1).map((p) => [p.split('\n')[0].trim(), Object.fromEntries(table(p).map(([k, v]) => [k, v]))]));
  return table(section(text, 'The queue')).filter((r) => /^Q\d{3}$/.test(r[0])).map(([id, , , mode, state, authorisation, waits]) => ({ id, mode, state, authorisation, waits, issues: [...(parts.get(id)?.Issue ?? '').matchAll(/\/issues\/(\d+)/g)].map((m) => Number(m[1])), result: parts.get(id)?.Result ?? null }));
}
/** The backlog's items and how far each is, from its index: MAP-001 -> in_progress */
export const backlog = (text) => new Map(table(text ?? '').map((r) => [/^\[?(MAP-\d+)\b/.exec(r[0])?.[1], r.at(-1)]).filter(([id, state]) => id && /^[a-z_]+$/.test(state ?? '')));
/** What the register says of branches: where they stood on a date, and what those are that no workstream has */
export const standing = (text) => table(section(text, 'Where things stand')).map(([b, sha]) => ({ branch: ticked(b)[0], sha: ticked(sha)[0] })).filter((x) => x.branch && /^[0-9a-f]{7,40}$/.test(x.sha ?? ''));
export const recorded = (text) => new Map(table(section(text, 'Branches that no workstream has')).filter((r) => /^`/.test(r[0])).map(([b, cls, why]) => [ticked(b)[0], { class: cls, why }]));

/** The files that differ between two commits. A file moved is one taken away and one added; a submodule counts whatever its settings say.
 *  Where git gives no answer (the list is too long for it, or it takes too long) that is no "nothing changed": it stops here. */
export const differing = (top, a, b) => names(top, a, b);
const names = (top, a, b) => { const out = git(top, 'diff', '--no-renames', '--ignore-submodules=none', '--name-only', '-z', a, b); if (out === null) throw new Error(`git could not list what changed between ${a} and ${b}, so nothing can be said of it.`); return zero(out); };
/** The files that a branch itself changed after `rev`, a commit on it, up to `head`. What came in from `main` since is not the
 *  branch's change, and was checked where it was made: so `rev` is first joined with the main that `head` holds, as git joins
 *  them by itself, and `head` is held against that. Whatever differs was done on the branch: a file added, taken out again or
 *  moved, one brought in from another branch, a conflict settled by hand, and a join that kept the branch's side where main had
 *  moved on. Null: it cannot be told here. */
const NOTHING = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'; // the empty tree: no .gitattributes of the branch's own says how its files are joined
export function changedAfter(top, main, rev, head) {
  const now = git(top, 'merge-base', main, head); if (!now || git(top, 'merge-base', '--is-ancestor', rev, head) === null) return null;
  let joined, clash = false; try { joined = execFileSync('git', [`--attr-source=${NOTHING}`, 'merge-tree', '--write-tree', '--name-only', '--no-messages', rev, now], { cwd: top, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { clash = e.status === 1; joined = clash ? String(e.stdout ?? '') : ''; } // 1: it conflicts, and the tree holds both sides
  // Where the two conflict, however it was settled, somebody chose: every such file counts, whatever the tree shows of it
  const [tree, ...rest] = joined.split('\n'), end = rest.indexOf(''), fought = clash ? rest.slice(0, end < 0 ? rest.length : end).filter(Boolean) : [];
  return /^[0-9a-f]{40,64}$/.test(tree) ? [...new Set([...names(top, tree, head), ...fought])].sort() : null;
}
const shallowAt = (top) => git(top, 'rev-parse', '--is-shallow-repository') === 'true';
/** Whether a review of `commit` covers the branch up to `head`: `on`, the commit is on it; `covers`, nothing but entries changed
 *  on it since. null: could not be told. The acceptance report and `check` both go by this. */
export function covered(top, main, commit, head) {
  if (!commit) return { on: null, covers: false }; if (!head) return { on: null, covers: null };
  if (git(top, 'cat-file', '-e', `${commit}^{commit}`) === null && shallowAt(top)) return { on: null, covers: null }; // a shallow clone may not hold it
  const on = git(top, 'merge-base', '--is-ancestor', commit, head) !== null; let later = null;
  try { later = on ? changedAfter(top, main, commit, head)?.filter((f) => !words(f)) ?? null : null; } catch { later = null; } // git gave no answer for this branch: that is "could not be told" of it, and no reason to say nothing of all the others
  return { on, covers: on && (later === null ? null : later.length === 0) };
}
/** `--offline`: GitHub and the live site are not asked, and count as not looked up. For a machine without them, and for the tests */
export const OFF = { on: false };
/** Reads GitHub by `gh`, or with GITHUB_TOKEN, or as anyone may. Null when none of them answers. */
export async function github(path) {
  if (OFF.on) return null;
  const p = `repos/${REPO}/${path}`;
  try { return JSON.parse((await run('gh', ['api', p], { timeout: 20000, maxBuffer: 64e6 })).stdout); } catch { /* not there, or refused */ }
  try { const token = process.env.GITHUB_TOKEN, r = await fetch(`https://api.github.com/${p}`, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) } }); return r.ok ? await r.json() : null; } catch { return null; }
}
async function pages(path) { const out = []; for (let n = 1; ; n++) { const p = await github(`${path}&per_page=100&page=${n}`); if (!Array.isArray(p)) return null; out.push(...p); if (p.length < 100) return out; } }
async function live() {
  if (OFF.on) return null;
  try { return (await (await fetch(SITE, { signal: AbortSignal.timeout(15000) })).json()).v ?? null; } catch { /* perhaps a proxy that only curl knows */ }
  try { return JSON.parse((await run('curl', ['-fsS', '-m', '15', SITE], { maxBuffer: 64e6 })).stdout).v ?? null; } catch { return null; }
}

export function here(cwd = process.cwd()) {
  const r = checkout(cwd); if (!r || !ours(r.url)) return null; if (!r.main) throw new Error('There is no origin/main here: run `git fetch origin`.');
  return r;
}

/** Everything the audit judges */
export async function everything(r) {
  const top = r.top, main = remote(MAIN), reg = register(r), like = template(top), text = read(top, REGISTER), at = (p) => git(top, 'show', `${main}:${p}`);
  const [pulls, issues, workflow, onMain, onTiles, site] = await Promise.all([pages('pulls?state=all'), pages('issues?state=all'), github('actions/workflows/auto-merge.yml'), github(`rules/branches/${MAIN}`), github(`rules/branches/${TILES}`), live()]);
  const tree = git(top, 'rev-parse', `${main}^{tree}`), first = new Set(lines(git(top, 'rev-list', '--first-parent', main))), cut = new Set(lines(read(r.common, 'shallow')));
  const names = lines(git(top, 'for-each-ref', '--format=%(refname:lstrip=3) %(objectname) %(committerdate:short)', 'refs/remotes/origin')).map((l) => l.split(' ')).filter(([b]) => ![MAIN, 'HEAD'].includes(b));
  // A shallow clone holds only the newest of main. A branch that left main before that seems to share nothing with it, and one that
  // joined it later seems to hold all of main's older commits as its own. So there only one thing is certain: a branch whose newest
  // commit is on main is on main. Everything else is unknown (null), and is never guessed.
  const branches = names.map(([name, sha, date]) => {
    const d = distance(top, remote(name)), ahead = d.ahead ?? null, hidden = r.shallow && ahead !== 0, all = d.base ? null : lines(git(top, 'rev-list', remote(name)));
    if (hidden) return { name, sha, date, related: null, ahead: null, behind: null, onMain: null, fresh: false, docsOnly: false, entryOnly: false };
    const files = d.base && ahead ? zero(git(top, 'diff', '--no-renames', '--ignore-submodules=none', '--name-only', '-z', d.base, sha)) : [];
    // joined in another shape, as by a squash: merging it would change nothing
    const same = ahead > 0 && lines(git(top, 'merge-tree', '--write-tree', main, sha))[0] === tree;
    return { name, sha, date, related: d.base ? true : all.some((c) => cut.has(c)) ? null : false, ahead, behind: r.shallow ? null : d.behind, onMain: ahead === 0 || same, fresh: ahead === 0 && first.has(sha), docsOnly: ahead > 0 && files.length > 0 && files.every((f) => riskOf(f) === 'docs'), entryOnly: ahead > 0 && files.length > 0 && files.every(words) };
  });
  /** What an entry says was checked, held against its branch by the rule that `check` goes by. A merged branch is looked at as it
   *  was when it merged: the pull request's merge commit has main before it as its first parent, and the branch as its second. */
  const checked = (e) => {
    const said = review(e.f.reviewed), ref = e.branch && remote(e.branch), b = branches.find((x) => x.name === e.branch);
    const pr = pulls?.filter((p) => p.head.ref === e.branch && p.merged_at && p.merge_commit_sha).sort((x, y) => Date.parse(x.merged_at) - Date.parse(y.merged_at)).at(-1), two = pr && git(top, 'rev-parse', '-q', '--verify', `${pr.merge_commit_sha}^2`);
    const [base, head] = two ? [`${pr.merge_commit_sha}^1`, two] : b && b.onMain === false && b.related ? [main, ref] : [null, null];
    return { tests: !empty(e.f.tests), reviewed: !empty(e.f.reviewed), commit: said.commit, by: said.by, form: said.form, ...covered(top, base, said.commit, head) };
  };
  const heads = OFF.on ? null : git(top, 'ls-remote', '--heads', 'origin')?.split('\n').map((l) => l.split('refs/heads/')[1]).filter(Boolean) ?? null;
  const env = at('cities/kelowna/tiles.env') ?? '', sum = /^CITY_SHA256=([0-9a-f]{64})\s*$/m.test(env), file = /^CITY_FILE=(.*)$/m.exec(env)?.[1] ?? null, version = /-([0-9a-f]{10})\./.exec(file ?? '')?.[1] ?? null;
  let stored = git(top, 'ls-tree', '--name-only', remote(TILES)); if (stored === null) stored = (await github(`contents?ref=${TILES}`))?.map((f) => f.name).join('\n') ?? null;
  const rulesets = Object.fromEntries([MAIN, TILES].map((b) => [b, JSON.parse(read(top, `.github/rulesets/${b}.json`) ?? '{"rules":[]}').rules]));
  return {
    shallow: r.shallow, branches, entries: reg.entries.map((e) => filled(e, like)).map((e) => ({ ...e, checked: checked(e) })), backlog: backlog(read(top, BACKLOG)), roles: reg.roles, heads: heads === null ? null : new Set(heads), standing: standing(text), recorded: recorded(text), queue: queue(read(top, QUEUE)),
    claims: [...entriesIn(top, main).entries, ...entriesIn(top).entries].filter((e) => e.branch).map((e) => [e.id, e.branch]),
    tree: lines(git(top, 'ls-tree', '-r', '--name-only', main)), trees: new Map([...reg.entries.filter((e) => !e.done && e.owns.length).map((e) => [e.branch, lines(git(top, 'ls-tree', '-r', '--name-only', remote(e.branch)))])]),
    pulls: pulls?.map((p) => ({ number: p.number, state: p.state, draft: p.draft, merged: !!p.merged_at, sha: p.merged_at ? p.merge_commit_sha : null, at: p.merged_at ?? null, head: p.head.ref, labels: p.labels.map((l) => l.name.toLowerCase()) })) ?? null,
    issues: issues?.filter((i) => !i.pull_request).map((i) => ({ number: i.number, state: i.state, title: i.title })) ?? null,
    release: { file, version, sum, live: site, onTiles: stored === null ? null : lines(stored).includes(file), told: !!version && git(top, 'grep', '-lF', version, main, '--', 'docs') !== null },
    policy: POLICY.map((p) => [p, read(top, p)]), mainApproves: !!at(AUTO)?.includes(APPROVED), workflow: workflow?.state ?? null,
    rulesets, protection: { [MAIN]: Array.isArray(onMain) ? onMain : null, [TILES]: Array.isArray(onTiles) ? onTiles : null },
  };
}

/** What one branch has changed and says of itself: the checkout's own, or `branch` as it is on GitHub */
export function one(r, branch) {
  const top = r.top, mine = !branch || branch === r.branch, name = branch ?? r.branch, head = mine ? 'HEAD' : remote(name);
  if (!name) throw new Error('No branch is checked out: name one with --branch.');
  if (!mine && !git(top, 'rev-parse', '-q', '--verify', head)) throw new Error(`origin has no branch ${name} here: run \`git fetch origin\`.`);
  const base = git(top, 'merge-base', remote(MAIN), head); if (!base) throw new Error(`Where ${name} left main cannot be seen: run \`git fetch --unshallow origin\`.`);
  const reg = register(r), like = template(top), had = reg.of(name), saved = names(top, base, head), unsaved = mine ? r.changed.flatMap((f) => [f.path, f.from].filter(Boolean)) : [], files = mine ? [...new Set([...mineSince(r), ...saved, ...unsaved])] : saved;
  // One that main calls finished is over: new work under its name is new.
  // "transition" is for work from before the register, and main says which that is: a branch cannot give itself the easier rules
  const old = entriesIn(top, remote(MAIN)).entries.find((e) => e.branch === name && e.id === had?.id && !e.done)?.transition ?? false, entry = had && { ...filled(had, like), transition: had.transition && old, claims: had.transition && !old };
  const stopped = ticked(entry?.f['stopped at']).find((x) => /^[0-9a-f]{7,40}$/.test(x)), known = !!stopped && git(top, 'merge-base', '--is-ancestor', stopped, head) !== null;
  const later = known ? new Set([...(changedAfter(top, remote(MAIN), stopped, head) ?? names(top, stopped, head)), ...unsaved]) : new Set();
  const read1 = review(entry?.f.reviewed).commit, seen = !!read1 && git(top, 'merge-base', '--is-ancestor', read1, head) !== null;
  const touched = seen ? [...new Set([...(changedAfter(top, remote(MAIN), read1, head) ?? names(top, read1, head)), ...unsaved])] : [];
  const text = (p) => (mine ? read(top, p) : git(top, 'show', `${head}:${p}`)), items = (t) => queue(t), states = (q) => new Map(q.map((x) => [x.id, x.state])), ids = (t) => parseRegister(t).entries.map((e) => e.id);
  const onMain = items(git(top, 'show', `${remote(MAIN)}:${QUEUE}`)), before = ids(git(top, 'show', `${base}:${REGISTER}`));
  const added = lines(git(top, 'diff', '-U0', base, head, '--', ':(glob)**/*.test.ts', ':(glob)**/test_*.py')); let file; const skips = new Set();
  for (const l of added) if (l.startsWith('+++ ')) file = l.slice(6); else if (/^\+.*\b(it|test|describe)\.(skip|only|todo)\s*\(|^\+.*@(unittest|pytest\.mark)\.skip/.test(l)) skips.add(file);
  return {
    reverts: ((s) => s.length > 0 && s.every((x) => x.startsWith('Revert "')))(lines(git(top, 'log', '--no-merges', '--format=%s', `${base}..${head}`))),
    branch: name, head: git(top, 'rev-parse', head), base, files, unsaved: mine ? r.changed.length : 0, deleted: zero(git(top, 'diff', '--no-renames', '--ignore-submodules=none', '--name-only', '--diff-filter=D', '-z', base, head)),
    entry, entries: reg.entries, roles: reg.roles, stopped, known, since: [...later].filter((f) => riskOf(f) !== 'docs'), skips: [...skips],
    review: { commit: read1 ?? null, known: seen, since: touched.filter((f) => !words(f)), docs: touched.filter((f) => words(f) && f !== entry?.file) },
    queue: { main: states(onMain), here: states(items(text(QUEUE))), branch: new Map(onMain.map((q) => [q.id, /branch `([^`]+)`/.exec(q.authorisation)?.[1]])) },
    register: ids(text(REGISTER)).filter((x) => !before.includes(x)), // those from before the register was split are not this branch's doing
    ...(r.shallow ? { ahead: null, behind: null } : distance(top, head)), shallow: r.shallow,
  };
}
