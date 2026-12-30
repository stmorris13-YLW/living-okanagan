// What the hooks know about the repository: git's state, and who works on what (docs/workstreams/ and docs/WORKTREE-REGISTER.md).
// Everything here only reads. GIT_OPTIONAL_LOCKS=0 stops even `git status` from refreshing the index.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const REGISTER = 'docs/WORKTREE-REGISTER.md';
/** one file for each workstream, named after it, so that no two of them write in the same place */
export const WORKSTREAMS = 'docs/workstreams';
export const PROTOCOL = 'docs/WORKTREE-PROTOCOL.md';
export const MAIN = 'main', TILES = 'tiles';
export const MAX_BEHIND = 15, MAX_FETCH_HOURS = 24;
/** the repository these rules are for, under its present name and the one it had before */
const OURS = /[/:]stmorris13-ylw\/living-(okanagan|kelowna)(\.git)?\/?$/i;
export const ours = (url) => OURS.test(url ?? '');

export function git(cwd, ...args) { // its output, or null when git says no
  try { return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000, maxBuffer: 64e6, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', LC_ALL: 'C' } }).replace(/\n$/, ''); }
  catch { return null; }
}
const lines = (s) => (s ? s.split('\n').filter(Boolean) : []);
const zero = (s) => (s ? s.split('\0').filter(Boolean) : []);
const read = (f) => { try { return readFileSync(f, 'utf8'); } catch { return null; } };
export const real = (p) => { try { return realpathSync(p); } catch { return p; } };

/** The checkout that `cwd` is in, or null when it is in none. */
export function checkout(cwd) {
  const top = git(cwd, 'rev-parse', '--show-toplevel'); if (!top) return null;
  const at = (p) => resolve(cwd, git(cwd, 'rev-parse', '--git-path', p) ?? '');
  const has = (p) => existsSync(at(p));
  const rebase = has('rebase-merge') || has('rebase-apply');
  const busy = rebase ? 'rebase' : has('MERGE_HEAD') ? 'merge' : has('CHERRY_PICK_HEAD') ? 'cherry-pick' : has('REVERT_HEAD') ? 'revert' : null;
  let branch = git(cwd, 'symbolic-ref', '-q', '--short', 'HEAD') || null;
  if (!branch && rebase) branch = (read(at('rebase-merge/head-name')) ?? read(at('rebase-apply/head-name')) ?? '').trim().replace(/^refs\/heads\//, '') || null;
  const r = {
    top, common: resolve(cwd, git(cwd, 'rev-parse', '--git-common-dir')), branch, busy,
    head: git(cwd, 'rev-parse', '-q', '--verify', 'HEAD'), main: git(cwd, 'rev-parse', '-q', '--verify', `refs/remotes/origin/${MAIN}`),
    url: git(cwd, 'config', '--get', 'remote.origin.url'), remotes: lines(git(cwd, 'remote')),
    changed: status(cwd), shallow: git(cwd, 'rev-parse', '--is-shallow-repository') === 'true',
  };
  r.unmerged = r.changed.filter((f) => f.unmerged).map((f) => f.path);
  r.upstream = branch && git(cwd, 'rev-parse', '--abbrev-ref', `${branch}@{upstream}`);
  return Object.assign(r, r.main && r.head ? distance(top, 'HEAD') : { ahead: null, behind: null });
}
/** commits a ref has that main lacks, and the reverse. Unknown (null) when a shallow clone hides where they part. */
export function distance(cwd, ref) {
  const base = git(cwd, 'merge-base', `refs/remotes/origin/${MAIN}`, ref);
  if (!base) return { ahead: null, behind: null };
  const [behind, ahead] = (git(cwd, 'rev-list', '--left-right', '--count', `refs/remotes/origin/${MAIN}...${ref}`) ?? '').split('\t').map(Number);
  return { ahead, behind, base };
}
function status(cwd) {
  const out = [], z = zero(git(cwd, 'status', '--porcelain=v1', '-z', '-uall'));
  for (let i = 0; i < z.length; i++) {
    const x = z[i][0], y = z[i][1], f = { path: z[i].slice(3), staged: x !== ' ' && x !== '?', unstaged: y !== ' ' && y !== '?', untracked: x === '?', unmerged: x === 'U' || y === 'U' || (x === y && (x === 'A' || x === 'D')) };
    if (x === 'R' || x === 'C') f.from = z[++i];
    out.push(f);
  }
  return out;
}

/** Hours since main was last fetched into this repository, by any of its worktrees. Null when nothing shows it.
 *  FETCH_HEAD alone is not proof: a fetch that fails empties it, and a fetch of another branch says nothing of main. */
export function fetchAge(r, now = Date.now()) {
  const seen = [];
  const trees = [r.common, ...lines(git(r.top, 'worktree', 'list', '--porcelain')).filter((l) => l.startsWith('worktree ')).map((l) => git(l.slice(9), 'rev-parse', '--absolute-git-dir')).filter(Boolean)];
  for (const d of new Set(trees)) {
    const f = join(d, 'FETCH_HEAD'), t = read(f);
    if (t && new RegExp(`\\bbranch '${MAIN}' of `).test(t)) seen.push(statSync(f).mtimeMs);
  }
  const moved = lines(read(join(r.common, 'logs/refs/remotes/origin', MAIN))).at(-1); // main moved here then, so it was fetched then
  const cloned = lines(read(join(r.common, 'logs/HEAD')))[0];
  for (const [l, ok] of [[moved, true], [cloned, /\tclone: from /.test(cloned ?? '')]]) { const m = ok && /> (\d+) [+-]\d{4}/.exec(l ?? ''); if (m) seen.push(m[1] * 1000); }
  return seen.length ? Math.max(0, (now - Math.max(...seen)) / 36e5) : null;
}

export const worktrees = (r) => (git(r.top, 'worktree', 'list', '--porcelain') ?? '').split('\n\n').filter(Boolean).map((b) => ({
  path: /^worktree (.*)$/m.exec(b)?.[1], head: /^HEAD (.*)$/m.exec(b)?.[1], branch: /^branch refs\/heads\/(.*)$/m.exec(b)?.[1] ?? null, gone: /^prunable/m.test(b),
})).map((w) => ({ ...w, here: real(w.path) === real(r.top) }));

// ---- the register ----

const ENTRY = /^###\s+(\S+)/;
export const blank = (s) => !s || /^(unknown|none agreed|not agreed|not designated|tbd|-|\?)\b/i.test(s.trim());
export const ticked = (s) => [...(s ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
/** Who has a role: the workstream whose ID the row begins with, in backticks. Whatever else stands in backticks there, such as a
 *  released map or the workstream that had the role last, is not its holder: "nobody" then, and the hooks give it to no branch. */
export const holder = (s) => /^\s*`(WS-[\w-]+)`/.exec(s ?? '')?.[1] ?? null;
/** Each "### ID" heading followed by a table of | Field | Value |. Names, paths and branches are the ones in `backticks`. */
export function parseRegister(text) {
  const entries = [], roles = {}; let e = null, fenced = false;
  for (const l of (text ?? '').split(/\r?\n/)) {
    if (/^```/.test(l)) fenced = !fenced; if (fenced) continue; // the template
    const h = ENTRY.exec(l); if (h) { entries.push(e = { id: h[1], f: {} }); continue; }
    if (/^#{1,2}\s/.test(l)) { e = null; continue; }
    const m = /^\|\s*([^|]+?)\s*\|\s*(.*?)\s*\|\s*$/.exec(l); if (!m || /^:?-+:?$/.test(m[1])) continue;
    const key = m[1].replace(/\*/g, '').toLowerCase();
    if (e) e.f[key] = m[2];
    else if (key === 'integration owner') roles.integration = holder(m[2]);
    else if (key === 'map-release owner') roles.tiles = holder(m[2]);
  }
  for (const x of entries) Object.assign(x, {
    branch: ticked(x.f.branch)[0] ?? null, status: (x.f.status ?? 'unknown').toLowerCase(), transition: /^transition/i.test(x.f.kind ?? ''),
    owns: blank(x.f.owns) ? [] : ticked(x.f.owns), agreed: ticked(x.f['agreed shared files']), modifies: ticked(x.f.modifies),
    done: /^(complete|merged|abandoned)/i.test(x.f.status ?? ''),
    missing: ['Task', 'Status', 'Branch', 'Owner', 'Owns', 'Interfaces'].filter((k) => blank(x.f[k.toLowerCase()])),
  });
  return { entries, roles };
}
const FILE = /^WS-[\w-]+\.md$/;
/** What one workstream's file says: the same table, under "# ID" */
const parseFile = (path, text) => parseRegister(text.replace(/^\uFEFF?#\s+(?=\S)/, '### ')).entries.slice(0, 1).map((e) => ({ ...e, file: path }));
/** Every workstream's entry in a checkout or, with `ref`, in a commit. A branch that has not merged main since the register was
 *  split (December 2026) still has them all in the register itself: those are read too, after the files. */
export function entriesIn(top, ref) {
  let files;
  if (ref) { // one call for all of them: each line comes as ref:path NUL text
    const by = new Map(), out = git(top, '-c', 'grep.lineNumber=false', '-c', 'grep.column=false', 'grep', '--no-color', '--full-name', '-z', '-e', '', ref, '--', `:(top)${WORKSTREAMS}/`);
    for (const l of lines(out)) { const i = l.indexOf('\0'), p = l.slice(ref.length + 1, i); by.set(p, (by.get(p) ?? '') + l.slice(i + 1) + '\n'); }
    files = [...by];
  } else { let names = []; try { names = readdirSync(join(top, WORKSTREAMS)).sort(); } catch { /* none yet */ } files = names.map((n) => [`${WORKSTREAMS}/${n}`, read(join(top, WORKSTREAMS, n)) ?? '']); }
  const old = parseRegister(ref ? git(top, 'show', `${ref}:${REGISTER}`) : read(join(top, REGISTER)));
  return { roles: old.roles, entries: [...files.filter(([p]) => FILE.test(p.slice(WORKSTREAMS.length + 1))).flatMap(([p, t]) => parseFile(p, t)), ...old.entries.map((e) => ({ ...e, file: REGISTER }))] };
}

/** Who works on what. The newest word on a workstream is on its own branch, so each branch's entry is read from there:
 *  from its worktree if it has one here, then from GitHub's copy of it, then from main, then from this checkout. */
export function register(r) {
  const mine = entriesIn(r.top), main = entriesIn(r.top, `refs/remotes/origin/${MAIN}`);
  const by = new Map(), add = (es, from, only) => { for (const e of es) if ((!only || e.branch === only) && e.branch && !by.has(e.branch)) by.set(e.branch, { ...e, from }); };
  if (r.branch) add(mine.entries, 'this checkout', r.branch);
  for (const w of worktrees(r)) if (!w.here && !w.gone && w.branch) add(entriesIn(w.path).entries, 'its worktree', w.branch);
  for (const b of openBranches(r)) add(entriesIn(r.top, `refs/remotes/origin/${b}`).entries, 'its branch', b);
  add(main.entries, 'main'); add(mine.entries, 'this checkout');
  return {
    entries: [...by.values()], onMain: new Set(main.entries.map((e) => e.branch)), published: main.entries.length > 0,
    roles: main.roles, // only what main says: a branch cannot give itself a role
    of: (branch) => by.get(branch) ?? null,
  };
}
/** branches on GitHub, as last fetched, that hold commits main does not */
export const openBranches = (r) => (r.main ? lines(git(r.top, 'for-each-ref', '--format=%(refname:lstrip=3)', `--no-merged=refs/remotes/origin/${MAIN}`, 'refs/remotes/origin')) : []).filter((b) => ![MAIN, TILES, 'HEAD'].includes(b));

/** A new cloud container knows main and its own branch, and nothing of the others until `git fetch origin` */
export const onlyMain = (r) => !lines(git(r.top, 'for-each-ref', '--format=%(refname:lstrip=3)', 'refs/remotes/origin')).some((b) => ![MAIN, 'HEAD', r.branch].includes(b));

/** Files each other unfinished workstream has changed: on GitHub, in a worktree here, or as its register entry says. */
export function others(r, reg) {
  const out = new Map(), put = (branch, files) => { if (!branch || [r.branch, MAIN, TILES].includes(branch) || reg.of(branch)?.done) return; const s = out.get(branch) ?? new Set(); for (const f of files) s.add(f); out.set(branch, s); };
  out.unseen = []; // branches that cannot be compared: a shallow clone hides where they left main
  const since = (ref) => { const d = git(r.top, 'diff', '--name-only', '-z', `refs/remotes/origin/${MAIN}...${ref}`); if (d === null) out.unseen.push(ref.replace('refs/remotes/origin/', '')); return zero(d); };
  for (const b of openBranches(r)) put(b, since(`refs/remotes/origin/${b}`));
  for (const w of worktrees(r)) if (!w.here && !w.gone && w.branch) put(w.branch, [...(r.main ? since(w.head) : []), ...status(w.path).map((f) => f.path)]);
  for (const e of reg.entries) put(e.branch, e.modifies);
  return out;
}
export const mineSince = (r) => [...new Set([...(r.base ? zero(git(r.top, 'diff', '--name-only', '-z', r.base, 'HEAD')) : []), ...r.changed.map((f) => f.path)])];

/** `web/src/ui/` and `web/src/ui/**` are everything below, `*` stays within one folder */
export function matches(path, pattern) {
  const p = pattern.replace(/^\.?\//, ''); if (p.endsWith('/')) return path.startsWith(p);
  return new RegExp('^' + p.split(/(\*\*\/?|\*|\?)/).map((s) => (s === '**/' ? '(?:.*/)?' : s === '**' ? '.*' : s === '*' ? '[^/]*' : s === '?' ? '[^/]' : s.replace(/[.+^${}()|[\]\\]/g, '\\$&'))).join('') + '$').test(path);
}
export const isTilesEnv = (p) => /^cities\/[^/]+\/tiles\.env$/.test(p);
export const label = (reg, branch) => { const e = reg.of(branch); return e ? `${e.id} (${branch})` : branch; };

export async function stdin() { let s = ''; process.stdin.setEncoding('utf8'); for await (const d of process.stdin) s += d; return s; }
