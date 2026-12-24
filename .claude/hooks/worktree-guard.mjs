// Claude Code runs this before every shell command (PreToolUse). It lets almost everything through, and stops the few
// operations that could lose or overwrite another workstream's work, or publish something nobody approved.
//
//   exit 0, no output    go ahead
//   exit 0 with JSON     go ahead with a note for Claude, or ask the user first (permissionDecision "ask")
//   exit 2               blocked; Claude is shown what is on stderr
//
// It only reads: it never fetches, merges, commits or cleans up. The rules it enforces are in docs/WORKTREE-PROTOCOL.md.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BRANCH, TOP, read } from './lib/shell.mjs';
import { MAIN, MAX_BEHIND, MAX_FETCH_HOURS, PROTOCOL, REGISTER, TILES, checkout, fetchAge, git, isTilesEnv, label, matches, others, ours, real, register, stdin } from './lib/repo.mjs';

const stops = [], asks = [], notes = [];
const stop = (why, fix) => stops.push(fix ? `${why}\n  Do this: ${fix}` : why);
const LITERAL = 'write the branch, remote and folder out in full, one operation to a command, so it can be checked.';

// ---- the repository, looked up only when a command calls for it ----
const memo = (f) => { const m = new Map(); return (k) => { if (!m.has(k)) m.set(k, f(k)); return m.get(k); }; };
const repo = memo((cwd) => {
  const r = checkout(cwd); if (!r) return null;
  const lazy = (k, f) => { let v, done; Object.defineProperty(r, k, { get: () => (done ? v : ((done = true), (v = f()))) }); };
  lazy('age', () => fetchAge(r)); lazy('reg', () => register(r)); lazy('others', () => others(r, r.reg));
  return r;
});

/** Where a command would run, and on which branch, after what came before it on the same line. */
function place(ctx, risky, what) {
  if (ctx.lost) { if (risky) stop(`Cannot tell which folder "${what}" would run in.`, LITERAL); return null; }
  const r = repo(ctx.cwd);
  if (!r || !r.remotes.length) return null;                // no repository, or a scratch one that is connected to nothing
  if (!ours(r.url)) { if (risky) stop(`Wrong repository: "${what}" would run in ${r.top}, whose origin is ${r.url ?? 'not set'}, not stmorris13-YLW/living-okanagan.`, 'change to the right folder, or do this in a session opened on that repository.'); return null; }
  return { r, branch: ctx.branch.has(r.top) ? ctx.branch.get(r.top) : r.branch };
}

// ---- the rules ----
const role = (r, branch, which) => { const id = r.reg.roles[which]; return !!id && r.reg.of(branch)?.id === id; };
function mapRelease(r, branch, what) {
  if (role(r, branch, 'tiles')) asks.push(`${what}. This is part of a map release, which needs your go-ahead.`);
  else stop(`${what}: only the map-release owner may do this${r.reg.roles.tiles ? `, which is ${r.reg.roles.tiles}` : ', and none is designated on main'}.`, `leave tiles and tiles.env alone, and say in your handoff that a map release is needed. See "Map release" in ${PROTOCOL}.`);
}
function integration(r, branch, what) {
  if (role(r, branch, 'integration')) asks.push(`${what}. This changes main, and so the live site.`);
  else stop(`${what}: unauthorized integration. Only the integration owner may do this${r.reg.roles.integration ? `, which is ${r.reg.roles.integration}` : ', and none is designated on main'}.`, 'open or update a pull request and ask the user to merge it.');
}
const conflicted = (r, what) => { if (r.unmerged.length) stop(`${what} during a ${r.busy ?? 'merge'} with unresolved conflicts in ${r.unmerged.slice(0, 5).join(', ')}.`, 'resolve them with the user, or undo with --abort.'); };
function fresh(r, what) {
  if (!r.main) return stop(`${what}: this checkout has no origin/main to compare with.`, 'run `git fetch origin`.');
  if (r.age === null) stop(`${what}: nothing shows when main was last fetched.`, 'run `git fetch origin` by itself, then try again.');
  else if (r.age > MAX_FETCH_HOURS) stop(`${what}: main was last fetched ${Math.round(r.age)} hours ago, and the limit is ${MAX_FETCH_HOURS}.`, 'run `git fetch origin` by itself, look at what changed, then try again.');
}
function current(r, what) {
  if (r.behind > MAX_BEHIND) stop(`${what}: this branch is ${r.behind} commits behind origin/main, and the limit is ${MAX_BEHIND}.`, 'review `git log HEAD..origin/main`, save your work with a commit whose message starts "checkpoint:", then merge origin/main with the user\'s agreement.');
  else if (r.main && r.behind === null) notes.push('How far this branch is behind main is unknown (a shallow clone, or unrelated history). `git fetch --unshallow origin` would show it.');
}
function registered(r, branch, what) {
  if (!branch) return stop(`${what}: no branch is checked out, so the work belongs to no workstream.`, 'switch to your own branch first.');
  const e = r.reg.of(branch), how = `add a section for it to ${REGISTER} (the template is at its end), then carry on.`;
  if (!e) return stop(`${what}: the branch ${branch} is not in the workstream register.`, how);
  if (e.transition && (r.reg.onMain.has(branch) || !r.reg.published)) return; // work from before the register: what is unknown may stay unknown
  if (e.missing.length) stop(`${what}: the register entry ${e.id} does not give its ${e.missing.join(', ')}.`, `fill that in, in ${REGISTER}.`);
}
/** the gates in front of ordinary development */
function develop(at, what) { const { r, branch } = at; conflicted(r, what); fresh(r, what); current(r, what); registered(r, branch, what); }

function ownership(r, branch, files, soft) {
  const own = r.reg.of(branch), agreed = (f) => (own?.agreed ?? []).some((p) => matches(f, p));
  for (const e of r.reg.entries) {
    if (e.branch === branch || e.done) continue;
    const hit = files.filter((f) => e.owns.some((p) => matches(f, p))); if (!hit.length) continue;
    const mustAsk = hit.filter((f) => !agreed(f));
    if (mustAsk.length && !soft) stop(`This commit changes files that ${e.id} owns: ${some(mustAsk)}.`, `ask the user to settle who changes them. Once they have, list the files under "Agreed shared files" in your register entry.`);
    else notes.push(`${some(hit)} belong to ${e.id}. ${mustAsk.length ? 'No agreement is recorded: settle it before going further.' : 'An agreement is recorded in your register entry.'}`);
  }
  const both = [...r.others].filter(([b]) => b !== branch).map(([b, s]) => [b, files.filter((f) => s.has(f))]).filter(([, f]) => f.length);
  if (both.length) notes.push(`Coordinate: other unfinished workstreams have changed the same files.\n${both.map(([b, f]) => `  ${label(r.reg, b)}: ${some(f)}`).join('\n')}`);
}
const some = (f) => f.slice(0, 6).join(', ') + (f.length > 6 ? ` and ${f.length - 6} more` : '');

// ---- git ----
const VALUE = { global: ['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--config-env', '--exec-path'], push: ['-o', '--push-option', '--repo', '--receive-pack', '--exec'], commit: ['-m', '--message', '-F', '--file', '-C', '-c', '-t', '--template', '--author', '--date', '--fixup', '--squash', '--trailer', '--cleanup', '--reuse-message', '--reedit-message', '--pathspec-from-file'], merge: ['-m', '--message', '-F', '--file', '-s', '--strategy', '-X', '--strategy-option', '--into-name', '--cleanup', '--onto', '-x', '--exec', '--mainline'], fetch: ['--depth', '--deepen', '--shallow-since', '--shallow-exclude', '-j', '--jobs', '--refmap', '-o', '--upload-pack', '-s', '-X'] };
function split(words, withValue) { // options and what is left; "-am x" gives -a and -m
  const opt = new Map(), rest = [];
  for (let k = 0; k < words.length; k++) {
    const w = words[k], t = w.text;
    if (t === '--') { rest.push(...words.slice(k + 1)); break; }
    if (/^--[^=]+=/.test(t)) { const e = t.indexOf('='); add(t.slice(0, e), { text: t.slice(e + 1), dyn: w.dyn }); }
    else if (t.startsWith('--')) add(t, withValue.includes(t) ? words[++k] : true);
    else if (/^-[A-Za-z]/.test(t)) for (let j = 1; j < t.length; j++) { const o = '-' + t[j]; if (withValue.includes(o)) { add(o, j + 1 < t.length ? { text: t.slice(j + 1), dyn: w.dyn } : words[++k]); break; } add(o, true); }
    else rest.push(w);
  }
  function add(o, v) { opt.set(o, [...(opt.get(o) ?? []), v]); }
  return { opt, rest, has: (...o) => o.some((x) => opt.has(x)), first: (...o) => o.map((x) => opt.get(x)?.[0]).find(Boolean) };
}
const KNOWN = new Set('add am apply archive bisect blame branch bundle cat-file checkout cherry cherry-pick clean clone commit config describe diff diff-tree diff-index fetch for-each-ref format-patch fsck gc grep help hash-object init log ls-files ls-remote ls-tree merge merge-base merge-file merge-tree mv name-rev notes pull push range-diff rebase reflog remote reset restore rev-list rev-parse revert rm shortlog show show-ref sparse-checkout stash status submodule switch symbolic-ref tag update-index update-ref var version whatchanged worktree write-tree'.split(' '));

function onGit(words, ctx, depth = 0) {
  let k = 1; const here = { ...ctx };
  while (k < words.length && words[k].text.startsWith('-')) {
    const o = words[k].text;
    if (o === '-C') { move(here, words[k + 1]); }
    if (o === '-c' && /^alias\./i.test(words[k + 1]?.text ?? '')) return stop('git with an alias defined on the spot cannot be checked.', LITERAL);
    if (/^--(git-dir|work-tree)/.test(o)) here.lost = true;
    k += VALUE.global.includes(o) ? 2 : 1;
  }
  const sub = words[k], args = words.slice(k + 1); if (!sub) return;
  if (sub.dyn) return stop('Cannot tell which git command this is.', LITERAL);
  const s = sub.text, what = `git ${s}`;
  if (s === 'send-pack') return stop('git send-pack writes to GitHub without the checks that git push has.', 'use git push.');
  if (!KNOWN.has(s) && depth < 3 && !here.lost) {
    const a = git(here.cwd, 'config', '--get', `alias.${s}`);
    if (a) { const cs = a.startsWith('!') ? read(a.slice(1)) : read('git ' + a); const last = cs.findLast((c) => c.words); last?.words.push(...args); for (const c of cs) if (c.words) (c.words[0]?.text === 'git' ? onGit(c.words, here, depth + 1) : command(c, here)); return; }
  }
  if (s === 'fetch') {
    const { rest } = split(args, VALUE.fetch); ctx.fetched = rest.slice(1).map((w) => (w.dyn ? null : w.text.replace(/^\+/, '').split(':')[0].replace(/^refs\/heads\//, ''))); return;
  }
  if (s === 'switch' || s === 'checkout') {
    const r = !here.lost && repo(here.cwd); if (!r) return;
    const { rest, has, first } = split(args, ['-b', '-B', '-c', '-C', '--orphan', '--conflict']);
    const made = first('-b', '-B', '-c', '-C', '--orphan');
    if (made) return void ctx.branch.set(r.top, name(made, r));
    const t = rest[0]; if (!t) return;
    if (t.dyn) { if (s === 'switch') ctx.branch.set(r.top, undefined); return; }
    if (has('--detach', '-d')) return void ctx.branch.set(r.top, null);
    if (rest.length === 1 && !args.some((w) => w.text === '--') && (git(r.top, 'rev-parse', '-q', '--verify', `refs/heads/${t.text}`) || git(r.top, 'rev-parse', '-q', '--verify', `refs/remotes/origin/${t.text}`))) ctx.branch.set(r.top, t.text);
    return;
  }
  if (s === 'worktree' && args[0]?.text === 'add') { ctx.made = true; return; }
  if (s === 'clone') { ctx.made = true; return; }
  if (s === 'add' || s === 'stage' || s === 'rm' || s === 'mv') {
    const { rest, has } = split(args, ['--chmod', '--pathspec-from-file']);
    ctx.adds.push({ cwd: here.cwd, all: has('-A', '--all', '-u', '--update', '--pathspec-from-file') && !rest.length, paths: rest }); return;
  }
  if (!['commit', 'push', 'merge', 'rebase', 'cherry-pick', 'pull', 'am', 'revert'].includes(s)) return;
  if (args.some((w) => ['--abort', '--quit', '--help', '-h', '--show-current-patch'].includes(w.text))) return;
  if ((s === 'push' || s === 'commit') && args.some((w) => w.text === '--dry-run' || (s === 'push' && w.text === '-n'))) return;
  const at = place(here, true, what); if (!at) return;
  if (at.branch === undefined) return stop(`Cannot tell which branch "${what}" would run on.`, LITERAL);
  if (s === 'push') return push(at, args, here);
  if (s === 'commit') return commit(at, args, here, ctx);
  if (s === 'am' || s === 'revert') { if (at.branch === MAIN) return onMain(what); return develop(at, what); }
  combine(at, s, args, ctx);
}
const name = (w, r) => (w.text === BRANCH ? r.branch : w.dyn ? undefined : w.text);
const onMain = (what) => stop(`${what} on main. Nothing is developed on main: it is what the live site is built from.`, 'work on your own branch, in its own worktree.');

function commit({ r, branch }, args, here, ctx) {
  const { rest, has, first } = split(args, VALUE.commit), what = 'git commit';
  if (branch === MAIN) return onMain(what);
  // which files would go in: what is staged, what an earlier `git add` on this line adds, and what the command itself names
  const files = new Set(), take = (ps, cwd, tracked) => {
    for (const f of r.changed) if (!(tracked && f.untracked) && (!ps || ps.some((p) => p.dyn || within(f.path, p.text, cwd, r)))) { files.add(f.path); if (f.from) files.add(f.from); }
  };
  for (const f of r.changed) if (f.staged) { files.add(f.path); if (f.from) files.add(f.from); }
  for (const a of ctx.adds) take(a.all ? null : a.paths, a.cwd);
  if (has('-a', '--all')) take(null, here.cwd, true);
  if (rest.length) take(rest, here.cwd, true);
  let mine = [...files];
  if (r.busy === 'merge') { // finishing a merge: what came from main is not this branch's doing
    const from = foreign(r, branch, 'MERGE_HEAD'); if (from) return integration(r, branch, `Finishing a merge that brings in unfinished work (${from})`);
    const same = new Set(mine.filter((f) => git(r.top, 'rev-parse', '-q', '--verify', `:${f}`) === git(r.top, 'rev-parse', '-q', '--verify', `MERGE_HEAD:${f}`))); mine = mine.filter((f) => !same.has(f));
  }
  if (branch === TILES) mapRelease(r, branch, 'A commit on the tiles branch');
  else if (mine.some(isTilesEnv)) mapRelease(r, branch, `A commit that changes ${mine.filter(isTilesEnv).join(', ')}`);
  conflicted(r, what);
  if (checkpoint(first('-m', '--message') || first('-F', '--file'), first('-F', '--file') && !has('-m', '--message'), ctx, here)) {
    if (!r.reg.of(branch)) notes.push(`Checkpoint allowed. ${branch ?? 'This work'} is not in ${REGISTER}: add it before going on with the work.`);
    if (r.behind > MAX_BEHIND) notes.push(`Checkpoint allowed. The branch is ${r.behind} commits behind main: review that before going on.`);
    return ownership(r, branch, mine, true);
  }
  if (branch === TILES) return;
  if (r.busy !== 'merge') { fresh(r, what); current(r, what); }
  registered(r, branch, what); ownership(r, branch, mine, false);
}
function within(path, spec, cwd, r) {
  if (/^:\(?top\)?\//.test(spec) || spec === ':/') return true;
  const abs = resolve(real(cwd), spec), top = real(r.top); if (abs === top) return true;
  const p = abs.startsWith(top + '/') ? abs.slice(top.length + 1) : spec;
  return path === p || path.startsWith(p + '/') || (/[*?]/.test(p) && matches(path, p.replace(/\*+/g, '**')));
}
/** Saving work is never refused for being out of date: a commit whose message starts "checkpoint:" */
function checkpoint(m, file, ctx, here) {
  if (!m || m === true) return false; let t = m.text;
  if (file) { if (t === '-') t = ctx.heredoc ?? ''; else try { t = readFileSync(resolve(here.cwd, t), 'utf8'); } catch { return false; } }
  return /^\s*checkpoint\b/i.test(t);
}

/** Does `ref` bring in commits that belong to another branch on GitHub or to another registered workstream? Says whose. */
function foreign(r, branch, ref, pick) {
  const ok = ['HEAD', `refs/remotes/origin/${MAIN}`, branch && `refs/remotes/origin/${branch}`].filter((x) => x && git(r.top, 'rev-parse', '-q', '--verify', x + '^{commit}'));
  const refs = (git(r.top, 'for-each-ref', '--format=%(refname)', 'refs/remotes/origin') ?? '').split('\n').concat(r.reg.entries.filter((e) => !e.done).map((e) => `refs/heads/${e.branch}`))
    .filter((x) => x && ![`refs/remotes/origin/${MAIN}`, 'refs/remotes/origin/HEAD', `refs/remotes/origin/${branch}`, `refs/heads/${branch}`].includes(x) && git(r.top, 'rev-parse', '-q', '--verify', x));
  const count = (...not) => git(r.top, 'rev-list', '--count', ref, '--not', ...ok, ...not), within = (c, x) => git(r.top, 'merge-base', '--is-ancestor', c, x) !== null;
  const one = pick && !ref.includes('..'), all = one ? null : count(); if (one ? ok.some((x) => within(ref, x)) : all === '0') return null;
  for (const x of refs) if (one ? within(ref, x) : count(x) !== all) return label(r.reg, x.replace(/^refs\/(heads|remotes\/origin)\//, ''));
  return null;
}
function combine({ r, branch }, s, args, ctx) {
  const { rest, opt, has } = split(args, VALUE.merge), what = `git ${s}`;
  if (has('--continue', '--skip', '--edit-todo')) return conflicted(r, what);
  conflicted(r, what);
  if (r.busy) return stop(`${what}: a ${r.busy} is already under way here.`, `finish it or undo it with --abort first.`);
  let targets = rest;
  if (s === 'pull') {
    const [remote, ...refs] = rest;
    if (remote && remote.text !== 'origin' && !ours(git(r.top, 'config', '--get', `remote.${remote.text}.url`) ?? remote.text)) return stop(`git pull from ${remote.dyn ? 'an unknown remote' : remote.text}: wrong repository.`, 'pull from origin.');
    const from = refs.length ? refs.map((w) => name(w, r)?.replace(/^\+/, '').split(':')[0].replace(/^refs\/heads\//, '')) : [git(r.top, 'config', '--get', `branch.${branch}.merge`)?.replace(/^refs\/heads\//, '') ?? branch];
    if (from.some((b) => b === undefined)) return stop('Cannot tell what git pull would bring in.', LITERAL);
    const bad = from.filter((b) => b !== MAIN && b !== branch);
    if (bad.length || (branch === MAIN && from.some((b) => b !== MAIN))) integration(r, branch, `Pulling ${bad.join(', ')} into ${branch}`);
    return;
  }
  if (opt.get('--onto')?.[0] && s === 'rebase') targets = [opt.get('--onto')[0], ...rest.slice(0, 1)];
  else if (s === 'rebase') targets = rest.slice(0, 1);
  if (!ctx.fetched) fresh(r, what);
  if (s === 'rebase' && branch === MAIN) return onMain(what);
  if (s === 'rebase' && rest[opt.has('--onto') ? 2 : 1]) return stop('git rebase of a branch that is not checked out here.', 'each workstream rebases its own branch, in its own worktree.');
  if (!targets.length) { const u = r.upstream; if (!u) return; targets = [{ text: u }]; }
  for (const t of targets) {
    let ref = t.text === BRANCH ? r.branch : t.text; if (t.dyn) { stop(`Cannot tell what ${what} would bring in.`, LITERAL); continue; }
    if (ref === 'FETCH_HEAD' && ctx.fetched) { // what the fetch earlier on this line will have brought
      if (ctx.fetched.length === 1 && [MAIN, branch].includes(ctx.fetched[0])) ref = `origin/${ctx.fetched[0]}`; else { stop(`Cannot tell what ${what} FETCH_HEAD would bring in.`, 'name the branch, as in `git merge origin/main`.'); continue; }
    }
    const remote = /^(?:refs\/remotes\/)?origin\/(.+?)(?:[~^].*)?$/.exec(ref)?.[1];
    if (remote === MAIN) continue;
    if (branch === MAIN) { if (remote || !git(r.top, 'rev-parse', '-q', '--verify', ref) || git(r.top, 'merge-base', '--is-ancestor', ref, `refs/remotes/origin/${MAIN}`) === null) integration(r, branch, `${what} ${ref} on main`); continue; }
    if (remote === branch) continue;
    const resolved = git(r.top, 'rev-list', '-1', ref.includes('..') ? ref : `${ref}^{commit}`);
    if (resolved === null) { stop(`Cannot tell what ${what} ${ref} would bring in: this checkout has no such commit.`, 'fetch it first, or name the branch in full.'); continue; }
    const whose = foreign(r, branch, ref, s === 'cherry-pick'); if (whose) integration(r, branch, `${what} ${ref} brings in unfinished work of ${whose}`);
  }
  if (s === 'cherry-pick' && branch === MAIN) onMain(what);
  if (s === 'rebase' && branch && git(r.top, 'rev-parse', '-q', '--verify', `refs/remotes/origin/${branch}`)) notes.push(`${branch} is on GitHub: a rebase rewrites what others may have read. Merging origin/main keeps it.`);
}

function push({ r, branch }, args, here) {
  const { rest, has, first } = split(args, VALUE.push), cfg = (k) => git(r.top, 'config', '--get', k);
  if (args.some((w) => w.dyn && w.text !== BRANCH && w.text.startsWith('-'))) return stop('Cannot tell what git push would do.', LITERAL);
  const to = rest[0] ?? (typeof first('--repo') === 'object' ? first('--repo') : null), remote = to ? to.text : (cfg(`branch.${branch}.pushRemote`) ?? cfg('remote.pushDefault') ?? cfg(`branch.${branch}.remote`) ?? 'origin');
  if (to?.dyn) return stop('Cannot tell where git push would send this.', LITERAL);
  const url = cfg(`remote.${remote}.pushurl`) ?? cfg(`remote.${remote}.url`) ?? remote;
  if (!ours(url)) return stop(`git push to ${url}: wrong repository.`, 'push to origin, which is stmorris13-YLW/living-okanagan.');
  if (has('--all', '--branches', '--mirror', '--prune')) return stop('git push of every branch at once would reach main, tiles and other workstreams.', `push your own branch: git push -u origin ${branch ?? '<branch>'}`);
  const gone = has('--delete', '-d'); let specs = rest.slice(1);
  if (!specs.length) {
    if (has('--tags')) return;
    if (cfg(`remote.${remote}.push`) || cfg(`remote.${remote}.mirror`) === 'true' || cfg('push.default') === 'matching') return stop('git push without a branch would follow this checkout\'s own settings, which name others.', `git push -u origin ${branch ?? '<branch>'}`);
    const up = /^(upstream|tracking)$/.test(cfg('push.default') ?? '') && cfg(`branch.${branch}.merge`)?.replace(/^refs\/heads\//, '');
    specs = [{ text: up ? `HEAD:${up}` : 'HEAD' }];
  }
  for (const w of specs) {
    if (w.dyn) { stop('Cannot tell which branch git push would write to.', LITERAL); continue; }
    const plus = w.text.startsWith('+'), [src, dst = src] = w.text.replace(/^\+/, '').split(BRANCH).join(r.branch ?? '').split(':');
    if (/^(refs\/)?tags\//.test(dst)) continue;
    let b = dst.replace(/^refs\/heads\/|^heads\//, ''); if (b === 'HEAD' || b === '@') b = branch;
    if (!b) { stop(w.text === ':' ? 'git push of every matching branch.' : 'git push with no branch checked out.', 'name your own branch.'); continue; }
    if (b.includes('*')) { stop('git push of many branches at once.', 'push your own branch only.'); continue; }
    if (b === MAIN) { stop('Direct push to main. main is what the live site is built from, and it changes only through a pull request the user approves.', 'push your own branch and open or update a pull request.'); continue; }
    if (b === TILES) { if (plus || gone || has('-f', '--force', '--force-with-lease') || !src) stop('Rewriting or deleting the tiles branch: the live site downloads its map from it.', 'add to it, never rewrite it.'); else mapRelease(r, branch, 'A push to the tiles branch'); continue; }
    if (gone || !src) { stop(`Deleting the branch ${b} on GitHub.`, 'leave it. The user deletes branches, once their work is known to be on main.'); continue; }
    if (b !== branch && git(r.top, 'rev-parse', '-q', '--verify', `refs/remotes/origin/${b}`)) { stop(`git push from ${branch ?? 'no branch'} would overwrite or add to ${label(r.reg, b)}.`, 'push only the branch you are on, to the same name.'); continue; }
    if (plus || has('-f', '--force')) { stop(`A forced push of ${b} could throw away commits that are only on GitHub.`, 'fetch and merge them. If your own history really was rewritten, use --force-with-lease.'); continue; }
    if (!r.reg.of(b)) notes.push(`${b} is not in ${REGISTER} yet: others cannot see what it is for.`);
    if (r.behind > MAX_BEHIND || r.age > MAX_FETCH_HOURS) notes.push('Pushed work is safe, but this branch has not kept up with main: fetch and review before going on.');
  }
}

// ---- everything that is not git ----
const API = /(?:^|\/)(?:repos\/([^/?]+\/[^/?]+)\/)(.*)$/;
function api(path, write, body, ctx, tool) { // GitHub's own ways to change main, without git
  if (!write) return; const m = API.exec(path.replace(/^https?:\/\/[^/]+\//, '')); if (!m || (/^[\w.-]+\/[\w.-]+$/.test(m[1]) && !ours('/' + m[1]))) return;
  const p = m[2].replace(/\?.*$/, ''), at = place(ctx, false, tool); if (!at) return; const { r, branch } = at;
  const ref = /^git\/refs\/heads\/(.+)$/.exec(p)?.[1], named = /\bbranch=([^\s&]+)/.exec(body)?.[1] ?? /"branch"\s*:\s*"([^"]+)"/.exec(body)?.[1];
  if (/^pulls\/[^/]+\/(merge|ccr\/auto_merge)$/.test(p) || p === 'merges' || p === 'merge-upstream') integration(r, branch, `Merging through GitHub (${p})`);
  else if (ref === MAIN) stop('Moving main through GitHub.', 'use a pull request.');
  else if (ref === TILES) mapRelease(r, branch, 'Moving the tiles branch through GitHub');
  else if (ref && write === 'DELETE') stop(`Deleting the branch ${ref} on GitHub.`, 'leave it to the user.');
  else if (p.startsWith('contents/')) { if (!named || named === MAIN) stop('Writing a file straight to main through GitHub.', 'commit it on your own branch.'); else if (named === TILES || isTilesEnv(p.slice(9))) mapRelease(r, branch, `Writing ${p.slice(9)} on ${named} through GitHub`); }
}
const flat = (ws) => ws.map((w) => w.text).join(' ');
const SCRIPT = [[/(^|\/)pack-city\.sh$/, 'pack'], [/(^|\/)(tools\/bake\.sh|bake\/world\.sh|cities\/[^/]+\/bake\.sh|bake\.sh)$/, 'bake'], [/(^|\/)deploy\/push\.sh$/, 'deploy'], [/(^|\/)bake\.py$/, 'bake.py']];
const script = (w) => SCRIPT.find(([re]) => re.test(w?.text ?? ''))?.[1];

function command(c, ctx) {
  const ws = c.words, first = ws[0]; ctx.heredoc = c.heredoc;
  if (c.opaque !== undefined || first.dyn) { // the program itself is unknown: stop only when the rest looks like one of the guarded ones
    if (risky(flat(ws))) stop('Cannot tell what this command would run.', LITERAL); return;
  }
  const n = first.text.replace(/^.*\//, ''), args = ws.slice(1);
  if (n === 'cd' || n === 'pushd') return move(ctx, args.find((w) => !/^-[LPe]$|^--$/.test(w.text)));
  if (n === 'git') return onGit(ws, ctx);
  if (n === 'gh') {
    if (args[0]?.text === 'pr' && args[1]?.text === 'merge') { const at = place(ctx, false, 'gh pr merge'); if (at) integration(at.r, at.branch, 'gh pr merge'); }
    else if (args[0]?.text === 'repo' && args[1]?.text === 'sync') { const at = place(ctx, false, 'gh repo sync'); if (at) integration(at.r, at.branch, 'gh repo sync'); }
    else if (args[0]?.text === 'api') {
      const { rest, has, first: f } = split(args.slice(1), ['-X', '--method', '-f', '-F', '--field', '--raw-field', '--input', '-H', '--header', '-q', '--jq', '-t', '--template', '--hostname', '-p', '--preview', '--cache']);
      const m = f('-X', '--method')?.text?.toUpperCase() ?? (has('-f', '-F', '--field', '--raw-field', '--input') ? 'POST' : 'GET');
      if (rest[0]) api('/' + rest[0].text.replace(/^\//, ''), m !== 'GET' && m, flat(args) + (c.heredoc ?? ''), ctx, 'gh api');
    }
    return;
  }
  if (n === 'curl' || n === 'wget') { const u = args.find((w) => /api\.github\.com\//.test(w.text)), m = /(?:-X\s*|--request[ =]|--method=)(\w+)/.exec(flat(args))?.[1]?.toUpperCase() ?? (/(^| )(-d|--data\S*|--json|-T)\b/.test(flat(args)) ? 'POST' : 'GET'); if (u) api(u.text, m !== 'GET' && m, flat(args), ctx, n); return; }
  if (['npm', 'pnpm', 'yarn', 'bun'].includes(n)) return onNpm(n, args, ctx);
  if (n === 'npx' || n === 'bunx') { const k = args.findIndex((w) => !w.text.startsWith('-')); return k < 0 ? undefined : command({ ...c, words: args.slice(k) }, ctx); }
  if (n === 'vite' && args[0]?.text === 'build') return build(ctx, 'vite build');
  if (n === 'uv' && args[0]?.text === 'run') { const k = args.findIndex((w, j) => j && (/^python[\d.]*$/.test(w.text) || script(w))); return k < 0 ? undefined : command({ ...c, words: args.slice(k) }, ctx); }
  const reads = /^(ba|z|da|k)?sh$|^python[\d.]*$|^source$|^\.$/.test(n); if (reads && args[0]?.text === '-n') return; // only checks the script's grammar
  const by = reads ? args.find((w) => !w.text.startsWith('-')) : first, kind = script(by);
  if (kind && (by !== first || first.text.includes('/'))) {
    if (kind === 'pack') pack(ctx, by.text); else if (kind === 'deploy') deploy(ctx, by.text);
    else if (kind === 'bake.py') { if (args.slice(args.indexOf(by) + 1).filter((w) => !w.text.startsWith('-')).length < 3) bake(ctx, 'bake.py'); } // a third argument bakes only a window
    else bake(ctx, by.text);
  }
}
function onNpm(n, args, ctx) {
  const here = { ...ctx }, { rest, has, first } = split(args, ['--prefix', '-C', '-w', '--workspace', '--registry', '--loglevel', '--cache', '--omit', '--include']);
  const dir = first('--prefix', '-C'); if (dir && dir !== true) move(here, dir);
  const [a, b] = rest.map((w) => w.text); if (!a) return;
  const run = a === 'run' || a === 'run-script' ? b : ['npm'].includes(n) ? null : a;
  if (run === 'build') return build(here, `${n} run build`); if (run === 'bake') return bake(here, `${n} run bake`);
  const changes = ['install', 'i', 'add'].includes(a) ? rest.length > 1 && !has('-g', '--global') : ['uninstall', 'un', 'remove', 'rm', 'update', 'up', 'upgrade', 'dedupe'].includes(a) || (a === 'audit' && b === 'fix') || (a === 'pkg' && b !== 'get');
  if (changes) { const what = `${n} ${a}, which changes what the project depends on`, at = place(here, true, what); if (at) { if (at.branch === MAIN) onMain(what); else { develop(at, what); ownership(at.r, at.branch, ['package.json', 'package-lock.json'], false); } } }
}
const dirtyMain = (at, what) => { if (at.branch !== MAIN) return false; if (at.r.changed.some((f) => !f.untracked)) onMain(`${what} with uncommitted changes`); else { conflicted(at.r, what); fresh(at.r, what); } return true; };
function build(ctx, what) { const at = place(ctx, false, what); if (at && !dirtyMain(at, what)) develop(at, what); }
function bake(ctx, what) {
  const at = place(ctx, false, what); if (!at) return;
  if (!dirtyMain(at, what)) develop(at, what);
  let ps = ''; try { ps = execFileSync('ps', ['-eo', 'args='], { encoding: 'utf8' }); } catch { /* no ps here: nothing to compare with */ }
  if (ps.split('\n').some((l) => /^\S*(sh|python[\d.]*|uv)\s(.*\s)?\S*(tools\/bake\.sh|bake\/world\.sh|bake\/bake\.py|cities\/\w+\/bake\.sh)(\s|$)/.test(l) && !/\s-c\s/.test(l))) stop(`${what}: a bake is already running on this machine. Two at once run out of memory and write over each other.`, 'wait for it to finish.');
}
function pack(ctx, what) { const at = place(ctx, true, what); if (at) { mapRelease(at.r, at.branch, `${what} packages the map and rewrites tiles.env`); if (at.branch !== MAIN) develop(at, what); } }
function deploy(ctx, what) { const at = place(ctx, true, what); if (at) integration(at.r, at.branch, `${what} deploys`); }

function move(ctx, w) {
  if (!w) { ctx.cwd = process.env.HOME ?? '/'; return; }
  const r = !ctx.lost && repo(ctx.cwd), t = w.text.split(TOP).join(r?.top ?? ctx.cwd).replace(/^~(?=\/|$)/, process.env.HOME ?? '~');
  if (w.dyn || t === '-' || t.includes(BRANCH)) { ctx.lost = true; return; }
  let p = resolve(ctx.cwd, t); if (ctx.lost && !t.startsWith('/')) return;
  ctx.lost = false;
  if (!existsSync(p)) { if (ctx.made) { ctx.lost = true; return; } while (!existsSync(p)) p = resolve(p, '..'); }
  ctx.cwd = p;
}

/** For text that cannot be read as shell: does it look like something the guard exists for? */
const risky = (t) => /\b(push|merge|rebase|cherry-pick|commit|pull)\b/.test(t) && /\bgit\b|\borigin\b|\bmain\b|\btiles\b/.test(t) || /pack-city\.sh|deploy\/push\.sh|gh\s+pr\s+merge/.test(t);

function finish() {
  if (stops.length) { process.stderr.write(`BLOCKED by the worktree guard (${PROTOCOL}).\n\n${[...new Set(stops)].map((s) => '- ' + s).join('\n')}\n\nNothing was run. Do not look for a way around this: if the rule is wrong here, tell the user.\n`); process.exitCode = 2; return; }
  const out = { hookEventName: 'PreToolUse' };
  if (asks.length) Object.assign(out, { permissionDecision: 'ask', permissionDecisionReason: [...new Set(asks)].join('\n') });
  if (notes.length) out.additionalContext = `Worktree guard, for your information (nothing was blocked):\n${[...new Set(notes)].map((s) => '- ' + s).join('\n')}`;
  if (asks.length || notes.length) process.stdout.write(JSON.stringify({ hookSpecificOutput: out }));
}

let text = null;
try {
  let input; try { input = JSON.parse(await stdin()); } catch { input = null; }
  if (!input || typeof input !== 'object' || (typeof input.tool_name === 'string' && ['Bash', 'PowerShell', 'Monitor'].includes(input.tool_name) && typeof input.tool_input?.command !== 'string')) stop('The guard could not read what Claude Code sent it, so it cannot tell whether this is safe.', 'try again. If it keeps happening, tell the user: the hook may not suit this version of Claude Code.');
  else if (typeof input.tool_input?.command === 'string') {
    text = input.tool_input.command; let list;
    try { list = read(text, { HOME: process.env.HOME ?? '', PWD: input.cwd ?? process.cwd(), ...(process.env.CLAUDE_PROJECT_DIR ? { CLAUDE_PROJECT_DIR: process.env.CLAUDE_PROJECT_DIR } : {}) }); }
    catch { list = []; if (risky(text)) stop('This command could not be read, and it mentions an operation that is guarded.', LITERAL); }
    const cwd = typeof input.cwd === 'string' && existsSync(input.cwd) ? input.cwd : process.cwd();
    const ctx = { cwd, lost: false, branch: new Map(), adds: [], fetched: null, made: false }, kept = [];
    for (const c of list) {
      if (c.open) kept.push([ctx.cwd, ctx.lost]); else if (c.close) [ctx.cwd, ctx.lost] = kept.pop();
      else if (c.words.length) command(c, ctx);
    }
  }
} catch (e) { // a fault in the guard itself must not stop ordinary work, nor let a guarded operation through unseen
  if (text === null || risky(text) || /\b(bake|build)\b/.test(text)) stop(`The guard failed (${e?.message ?? e}), so this could not be checked.`, 'tell the user.');
  else notes.push(`The guard failed (${e?.message ?? e}). Tell the user.`);
}
finish();
