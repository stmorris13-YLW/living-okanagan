// Claude Code runs this before every shell command (PreToolUse). It lets almost everything through, and stops the few
// operations that could lose or overwrite another workstream's work, or publish something nobody approved.
//
//   exit 0, no output    go ahead
//   exit 0 with JSON     go ahead with a note for Claude, or ask the user first (permissionDecision "ask")
//   exit 2               blocked; Claude is shown what is on stderr
//
// It only reads: it never fetches, merges, commits or cleans up. The rules it enforces are in docs/WORKTREE-PROTOCOL.md.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { BRANCH, TOP, read } from './lib/shell.mjs';
import { MAIN, MAX_BEHIND, MAX_FETCH_HOURS, PROTOCOL, TILES, WORKSTREAMS, checkout, fetchAge, git, isTilesEnv, label, matches, onlyMain, others, ours, real, register, stdin } from './lib/repo.mjs';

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
  const e = r.reg.of(branch), how = `copy ${WORKSTREAMS}/TEMPLATE.md to ${WORKSTREAMS}/WS-NAME.md, fill it in for this branch, then carry on.`;
  if (!e) return stop(`${what}: the branch ${branch} is not in the workstream register.`, how);
  if (e.transition && (r.reg.onMain.has(branch) || !r.reg.published)) return; // work from before the register: what is unknown may stay unknown
  if (e.missing.length) stop(`${what}: the register entry ${e.id} does not give its ${e.missing.join(', ')}.`, `fill that in, in ${e.file}.`);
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
  if (onlyMain(r)) notes.push('Only main has been fetched here, so whether others have changed these files is unknown. Run `git fetch origin`.');
  else if (r.others.unseen.length) notes.push(`Could not be compared, because this clone is shallow: ${some(r.others.unseen)}.`);
  const both = [...r.others].filter(([b]) => b !== branch).map(([b, s]) => [b, files.filter((f) => s.has(f))]).filter(([, f]) => f.length);
  if (both.length) notes.push(`Coordinate: other unfinished workstreams have changed the same files.\n${both.map(([b, f]) => `  ${label(r.reg, b)}: ${some(f)}`).join('\n')}`);
}
const some = (f) => f.slice(0, 6).join(', ') + (f.length > 6 ? ` and ${f.length - 6} more` : '');

// ---- git ----
/** settings that change where a push goes: given on the line, they make "git push" mean something else */
const REROUTES = /^(push\.|remote\.|branch\.|url\.|alias\.|include)/i;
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
    if ((o === '-c' || o.startsWith('--config-env')) && (words[k + 1]?.dyn || REROUTES.test(o.includes('=') ? o.split('=')[1] : words[k + 1]?.text ?? ''))) return stop('git with settings of its own on the line, which change what it would do.', LITERAL);
    if (/^--(git-dir|work-tree)/.test(o)) here.lost = true;
    k += VALUE.global.includes(o) ? 2 : 1;
  }
  const sub = words[k], args = words.slice(k + 1); if (!sub) return;
  if (sub.dyn) return stop('Cannot tell which git command this is.', LITERAL);
  const s = sub.text, what = `git ${s}`;
  if (ctx.env?.some((e) => /^GIT_(CONFIG|DIR|WORK_TREE|INDEX_FILE|COMMON_DIR|NAMESPACE|OBJECT)/.test(e))) { if (['push', 'commit', 'merge', 'rebase', 'pull', 'cherry-pick', 'reset', 'clean', 'stash', 'checkout', 'switch', 'restore'].includes(s)) return stop(`git ${s} with GIT_ settings in front of it cannot be checked.`, LITERAL); }
  if (s === 'config' && args.some((w) => REROUTES.test(w.text)) && !args.some((w) => /^(get|list|--get.*|--list|-l)$/.test(w.text))) ctx.rerouted = true;
  if (s === 'remote' && ['add', 'set-url', 'rename', 'set-branches'].includes(args[0]?.text)) ctx.rerouted = true;
  if (s === 'branch' && args.some((w) => /^(-u|--set-upstream-to)/.test(w.text))) ctx.rerouted = true;
  if (s === 'push' && ctx.rerouted) return stop('git push on the same line as a change to where pushes go.', 'run the two separately, so the second can be checked.');
  if (LOSES.has(s)) loses(s, args, here);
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
// ---- losing work: only where there is something to lose ----
const LOSES = new Set(['reset', 'clean', 'stash', 'checkout', 'switch', 'restore', 'branch', 'worktree', 'update-ref', 'rm', 'reflog', 'gc', 'prune']);
const SAVE = 'save it first: commit with a message that starts "checkpoint:", and push your branch. If the user wants it gone, they can say so and do it.';
function loses(s, args, here) {
  const at = place(here, false, `git ${s}`); if (!at) return; const { r } = at, flag = (...f) => args.some((w) => f.includes(w.text) || (/^-[a-zA-Z]+$/.test(w.text) && f.some((x) => /^-[a-zA-Z]$/.test(x) && w.text.includes(x[1]))));
  const tracked = r.changed.filter((f) => !f.untracked), loose = r.changed.filter((f) => f.untracked), list = (fs) => some(fs.map((f) => f.path));
  const unsaved = (ref) => Number(git(r.top, 'rev-list', '--count', ref, '--not', '--remotes=origin') ?? 0); // commits that are on no branch of GitHub's
  const gone = (fs, how) => { if (fs.length) stop(`git ${s} ${how} uncommitted work: ${list(fs)}.`, SAVE); };
  const named = (fs, ps) => fs.filter((f) => ps.some((p) => p.dyn || within(f.path, p.text, here.cwd, r)));
  /** throwing away named files is the user's to decide; everything at once is refused */
  const discard = (fs, ps) => { const hit = named(fs, ps); if (!hit.length) return; if (ps.some((p) => p.dyn || /^(\.|:\/|\*|\.\/)$/.test(p.text))) gone(hit, 'would throw away'); else asks.push(`git ${s} would throw away uncommitted changes to ${list(hit)}. There is no way to get them back.`); };
  if (s === 'reset' && flag('--hard', '--merge')) {
    gone(tracked, 'would throw away'); const to = args.find((w) => !w.text.startsWith('-')), n = to && !to.dyn ? Number(git(r.top, 'rev-list', '--count', 'HEAD', '--not', to.text, '--remotes=origin') ?? 1) : to ? unsaved('HEAD') : 0;
    if (n) stop(`git reset --hard would drop ${n} commit${n > 1 ? 's' : ''} that GitHub does not have.`, 'push your branch first.');
  }
  if (s === 'clean' && flag('-f', '--force') && !flag('-n', '--dry-run')) { if (flag('-x', '-X')) stop('git clean -x would delete everything git ignores here: downloads, the baked map, local settings.', 'delete the folders you mean by name.'); gone(loose, 'would delete'); }
  if (s === 'stash') {
    const v = args[0]?.text; if (!v || v === 'push' || v === 'save' || v.startsWith('-')) gone(tracked.concat(flag('-u', '-a', '--include-untracked', '--all') ? loose : []), 'would put out of sight');
    if ((v === 'drop' || v === 'clear') && git(r.top, 'stash', 'list')) stop(`git stash ${v} deletes stashed work for good.`, 'leave it, or ask the user.');
  }
  if (s === 'checkout' || s === 'switch') {
    if (flag('-f', '--force', '--discard-changes')) gone(tracked, 'by force would throw away');
    if (flag('-B') || (s === 'switch' && flag('-C'))) { const b = args[args.findIndex((w) => /^-[BC]$/.test(w.text)) + 1]?.text; if (b && git(r.top, 'rev-parse', '-q', '--verify', `refs/heads/${b}`) && unsaved(`refs/heads/${b}`)) stop(`git ${s} would move the branch ${b}, which has commits GitHub does not have.`, 'push it first.'); }
    if (s === 'checkout' && !flag('-b', '-B', '--orphan', '--detach')) {
      const dash = args.findIndex((w) => w.text === '--'), rest = args.filter((w, j) => (dash < 0 || j > dash) && !w.text.startsWith('-'));
      const isRef = dash < 0 && rest[0] && !rest[0].dyn && git(r.top, 'rev-parse', '-q', '--verify', `${rest[0].text}^{commit}`) !== null;
      const fromRef = dash > 0 && args.slice(0, dash).some((w) => !w.text.startsWith('-')); discard(isRef || fromRef ? tracked : tracked.filter((f) => f.unstaged), isRef ? rest.slice(1) : rest);
    }
  }
  if (s === 'restore' && (!flag('--staged', '-S') || flag('--worktree', '-W'))) discard(tracked, args.filter((w) => !w.text.startsWith('-')));
  if (s === 'rm' && flag('-f', '--force') && !flag('--cached')) discard(tracked, args.filter((w) => !w.text.startsWith('-')));
  if (s === 'branch' && (flag('-D', '-M', '-C') || (flag('-f', '--force')))) for (const w of args.filter((x) => !x.text.startsWith('-'))) if (w.dyn || (git(r.top, 'rev-parse', '-q', '--verify', `refs/heads/${w.text}`) && unsaved(`refs/heads/${w.text}`))) stop(`git branch would delete or move ${w.dyn ? 'a branch it does not name' : w.text}, which has commits GitHub does not have.`, 'push that branch first, or leave it.');
  if (s === 'worktree' && args[0]?.text === 'remove' && flag('-f', '--force')) stop('git worktree remove --force deletes a worktree with whatever is unsaved in it.', 'leave it, or ask the user. Without --force, git itself refuses when there is unsaved work.');
  if (s === 'update-ref' && args.some((w) => w.dyn || /^(-d|--stdin|refs\/(heads|remotes)\/.*|HEAD)$/.test(w.text))) stop('git update-ref moves or deletes a branch behind git\'s back.', 'use git fetch, commit or merge.');
  if ((s === 'reflog' && ['expire', 'delete'].includes(args[0]?.text)) || s === 'prune' || (s === 'gc' && args.some((w) => /^--prune=(now|all)/.test(w.text)))) stop(`git ${s} deletes the record that lost work is recovered from.`, 'leave it.');
}
/** rm -r of a checkout, or of its .git */
function remove(args, ctx) {
  if (!args.some((w) => /^-[a-zA-Z]*[rR]|^--recursive$/.test(w.text))) return;
  for (const w of args) {
    if (w.text.startsWith('-') || w.dyn || ctx.lost) continue; const p = real(resolve(ctx.cwd, w.text.replace(/^~(?=\/|$)/, process.env.HOME ?? '~').replace(/\/(\*|\.)?$/, '') || '/')); if (!existsSync(p)) continue;
    const near = repo(existsSync(p) && statSync(p).isDirectory() && !/(^|\/)\.git(\/|$)/.test(p) ? p : resolve(p, p.endsWith('.git') ? '..' : '../..')), here = repo(ctx.cwd);
    for (const r of [near, here]) if (r && ours(r.url)) { const top = real(r.top); if (p === top || top.startsWith(p + '/') || p === top + '/.git' || p.startsWith(top + '/.git/')) { stop(`rm would delete ${p === top || top.startsWith(p + '/') ? 'the checkout ' + top : 'git\'s own records in ' + p}.`, 'leave it. The user removes worktrees, once their work is known to be on GitHub.'); break; } }
  }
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
    if (!r.reg.of(branch)) notes.push(`Checkpoint allowed. ${branch ?? 'This work'} has no file in ${WORKSTREAMS}/: add it before going on with the work.`);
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
  return /^\s*checkpoint:/i.test(t);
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
    if (!r.reg.of(b)) notes.push(`${b} has no file in ${WORKSTREAMS}/ yet: others cannot see what it is for.`);
    if (r.behind > MAX_BEHIND || r.age > MAX_FETCH_HOURS) notes.push('Pushed work is safe, but this branch has not kept up with main: fetch and review before going on.');
  }
}

// ---- everything that is not git ----
/** the label that lets auto-merge take a pull request: .github/auto-merge.mjs */
const APPROVED = /merge-approved/i, approving = () => stop('Putting "merge-approved" on a pull request approves its merge to main, and the live site. That is the user\'s own act, for everyone.', 'say that the pull request waits for their approval, and let them add the label on GitHub.');
const API = /(?:^|\/)(?:repos\/([^/?]+\/[^/?]+)\/)(.*)$/;
function api(path, write, body, ctx, tool) { // GitHub's own ways to change main, without git
  if (!write) return; const m = API.exec(path.replace(/^https?:\/\/[^/]+\//, '')); if (!m || (/^[\w.-]+\/[\w.-]+$/.test(m[1]) && !ours('/' + m[1]))) return;
  const p = m[2].replace(/\?.*$/, ''), at = place(ctx, false, tool); if (!at) return; const { r, branch } = at;
  const ref = /^git\/refs\/heads\/(.+)$/.exec(p)?.[1], named = /\bbranch=([^\s&]+)/.exec(body)?.[1] ?? /"branch"\s*:\s*"([^"]+)"/.exec(body)?.[1];
  if (/^pulls\/[^/]+\/(merge|ccr\/auto_merge)$/.test(p) || p === 'merges' || p === 'merge-upstream') integration(r, branch, `Merging through GitHub (${p})`);
  else if (/^issues\/[^/]+\/labels\b/.test(p) ? APPROVED.test(body) : /^issues(\/\d+)?$/.test(p) && /\blabels(\[\])?=\S*merge-approved|"labels"\s*:\s*\[[^\]]*merge-approved/i.test(body)) approving();
  else if (ref === MAIN) stop('Moving main through GitHub.', 'use a pull request.');
  else if (ref === TILES) mapRelease(r, branch, 'Moving the tiles branch through GitHub');
  else if (ref && write === 'DELETE') stop(`Deleting the branch ${ref} on GitHub.`, 'leave it to the user.');
  else if (/^branches\/[^/]+\/protection|^rulesets|^environments/.test(p)) stop('Changing how GitHub protects this repository.', 'leave it to the user.');
  else if (p.startsWith('contents/')) { if (!named || named === MAIN) stop('Writing a file straight to main through GitHub.', 'commit it on your own branch.'); else if (named === TILES || isTilesEnv(p.slice(9))) mapRelease(r, branch, `Writing ${p.slice(9)} on ${named} through GitHub`); }
}
/** a guarded git operation spelled out inside another program's code, as 'git push' or ['git', 'push'] */
const EMBEDDED = /\bgit\b[\s'",]{1,6}(push|merge|rebase|cherry-pick|reset|clean|stash)\b/;
const flat = (ws) => ws.map((w) => w.text).join(' ');
const SCRIPT = [[/(^|\/)pack-city\.sh$/, 'pack'], [/(^|\/)(tools\/bake\.sh|bake\/world\.sh|cities\/[^/]+\/bake\.sh|bake\.sh)$/, 'bake'], [/(^|\/)deploy\/push\.sh$/, 'deploy'], [/(^|\/)bake\.py$/, 'bake.py']];
const script = (w) => SCRIPT.find(([re]) => re.test(w?.text ?? ''))?.[1];

function command(c, ctx) {
  const ws = c.words, first = ws[0]; ctx.heredoc = c.heredoc; ctx.env = [...(ctx.exported ?? []), ...(c.env ?? [])];
  if (first.text === 'export') { ctx.exported = [...(ctx.exported ?? []), ...ws.slice(1).map((w) => w.text.split('=')[0])]; return; }
  if (c.opaque !== undefined || first.dyn) { // the program itself is unknown: stop only when the rest looks like one of the guarded ones
    if (risky(flat(ws))) stop('Cannot tell what this command would run.', LITERAL); return;
  }
  const n = first.text.replace(/^.*\//, ''), args = ws.slice(1);
  if (n === 'cd' || n === 'pushd') return move(ctx, args.find((w) => !/^-[LPe]$|^--$/.test(w.text)));
  if (n === 'git') return onGit(ws, ctx);
  if (n === 'rm') return remove(args, ctx);
  if (/^(node|deno|bun|python[\d.]*|perl|ruby|php)$/.test(n) && args.some((w, j) => EMBEDDED.test(w.text) && /^-\w*[ecrpE]$|^--eval$/.test(args[j - 1]?.text ?? ''))) return stop(`${n} would run git from inside its own code, where it cannot be checked.`, 'run git as a command of its own.');
  if (/^(ba|z|da|k)?sh$/.test(n) && args.every((w) => w.text.startsWith('-')) && EMBEDDED.test(ctx.line)) return stop('A shell would run text that is piped into it, and the line mentions a guarded git operation.', 'run it as a command of its own.');
  if (n === 'gh') {
    if (args[0]?.text === 'pr' && args[1]?.text === 'merge') { const at = place(ctx, false, 'gh pr merge'); if (at) integration(at.r, at.branch, 'gh pr merge'); }
    else if (['pr', 'issue'].includes(args[0]?.text) && ['edit', 'create'].includes(args[1]?.text) && args.some((w, j) => APPROVED.test(w.text) && /^(--(add-)?label|-l)\b/.test(w.text.includes('=') || /^-l./.test(w.text) ? w.text : args[j - 1]?.text ?? ''))) { if (place(ctx, false, 'gh ' + args[0].text)) approving(); }
    else if (args[0]?.text === 'repo' && args[1]?.text === 'sync') { const at = place(ctx, false, 'gh repo sync'); if (at) integration(at.r, at.branch, 'gh repo sync'); }
    else if (args[0]?.text === 'repo' && ['edit', 'delete', 'rename', 'archive'].includes(args[1]?.text)) stop(`gh repo ${args[1].text} changes the repository itself.`, 'leave it to the user.');
    else if (args[0]?.text === 'api' && args.some((w) => w.text === 'graphql')) { if (/mergePullRequest|enablePullRequestAutoMerge|mergeBranch|updateRef|deleteRef|createCommitOnBranch/.test(flat(args) + (c.heredoc ?? ''))) { const at = place(ctx, false, 'gh api graphql'); if (at) integration(at.r, at.branch, 'Changing branches through GitHub (graphql)'); } }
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
    const ctx = { cwd, lost: false, line: text, branch: new Map(), adds: [], fetched: null, made: false }, kept = [];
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
