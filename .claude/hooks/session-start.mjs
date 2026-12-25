// Claude Code runs this when a session starts, resumes, is cleared, compacted or forked (SessionStart).
// It tells Claude where it is, how that stands against main, and who else is working on the same files.
// It only reads: it never fetches, merges or changes a file. What it says about GitHub is as of the last fetch.
import { MAIN, MAX_BEHIND, MAX_FETCH_HOURS, PROTOCOL, REGISTER, WORKSTREAMS, checkout, fetchAge, git, label, matches, mineSince, onlyMain, others, ours, register, stdin, worktrees } from './lib/repo.mjs';

const some = (f, n = 8) => f.slice(0, n).join(', ') + (f.length > n ? ` and ${f.length - n} more` : '');
const unknown = (v, s = 'unknown') => (v === null || v === undefined || v === '' ? s : v);

function report(cwd, source) {
  const r = checkout(cwd); if (!r) return `Worktree check: ${cwd} is not in a git repository.`;
  if (!ours(r.url)) return `Worktree check: this is ${r.top}, whose origin is ${unknown(r.url, 'not set')}. It is NOT stmorris13-YLW/living-okanagan, whose rules these are. Make sure you are in the right folder.`;
  const reg = register(r), me = r.branch && reg.of(r.branch), age = fetchAge(r), todo = [], out = [];
  const line = (k, v) => out.push(`${k}: ${v}`), count = (f) => r.changed.filter(f).length;
  out.push(`Worktree check (${source}). Rules: ${PROTOCOL}. Workstreams: ${WORKSTREAMS}/, roles: ${REGISTER}.`);
  line('Repository', 'stmorris13-YLW/living-okanagan'); line('Worktree', r.top); line('Branch', unknown(r.branch, 'none (detached HEAD)')); line('HEAD', unknown(r.head));
  line('Working tree', r.changed.length ? `NOT CLEAN: ${count((f) => f.staged)} staged, ${count((f) => f.unstaged)} unstaged, ${count((f) => f.untracked)} untracked` : 'clean');
  if (r.busy) { line('Under way', `${r.busy}${r.unmerged.length ? `, with conflicts in ${some(r.unmerged)}` : ', no conflicts left'}`); todo.push(`A ${r.busy} is unfinished. Find out why before touching it.`); }
  line('origin/main', unknown(r.main, 'MISSING')); line('Against origin/main', r.behind === null ? 'unknown' + (r.shallow ? ' (shallow clone)' : '') : `${r.ahead} ahead, ${r.behind} behind`);
  line('Upstream', unknown(r.upstream, 'none yet')); line('Main last fetched', age === null ? 'unknown' : age < 1 ? 'less than an hour ago' : `${Math.round(age)} hours ago`);

  if (!r.main || age === null || age > MAX_FETCH_HOURS) todo.push('Run `git fetch origin`. Until then builds, bakes, commits and merges are blocked, and what is below may be out of date.');
  else if (source === 'startup' || source === 'resume') todo.push('Run `git fetch origin` before you rely on this: a new clone may hold only main, and other branches move.');
  if (r.behind > MAX_BEHIND) todo.push(`This branch is ${r.behind} commits behind main (limit ${MAX_BEHIND}). Review what changed with the user before going on.`);
  if (r.changed.length) todo.push('There is uncommitted work. Do not reset, stash or clean it. It exists only on this machine: a cloud container is deleted when it has been idle.');

  if (r.branch === MAIN) todo.push('You are on main. Look, but do not develop here: work on a branch in its own worktree.');
  else if (!me) todo.push(`This branch is not in the register. If the work is new, copy ${WORKSTREAMS}/TEMPLATE.md to ${WORKSTREAMS}/WS-NAME.md and fill it in before starting. Commits, builds and bakes are blocked until then.`);
  else {
    out.push('', `Workstream ${me.id}: ${unknown(me.f.task)}`, `  Status: ${me.status}. Owner: ${unknown(me.f.owner)}. Owns: ${unknown(me.f.owns)}`);
    for (const k of ['Interfaces', 'Depends on', 'Can resume', 'Next action']) if (me.f[k.toLowerCase()]) out.push(`  ${k}: ${me.f[k.toLowerCase()]}`);
    if (me.transition) todo.push('This workstream began before the register, so the transition rules apply: carry on with your own files, but settle who owns a shared file before changing it further. Nothing has to be restarted, rebased or moved. Keep your register entry true.');
    else { todo.push('This is a new workstream: the full protocol applies, from ownership to handoff.'); if (me.missing.length) todo.push(`Its register entry still lacks: ${me.missing.join(', ')}.`); }
  }

  const mine = mineSince(r), theirs = others(r, reg), clash = [];
  for (const [b, files] of theirs) { const f = mine.filter((x) => files.has(x)); if (f.length) clash.push(`  ${label(reg, b)} has also changed ${some(f)}`); }
  for (const e of reg.entries) if (e.branch !== r.branch && !e.done) { const f = mine.filter((x) => e.owns.some((p) => matches(x, p))); if (f.length) clash.push(`  ${e.id} OWNS ${some(f)}`); }
  if (r.branch !== MAIN) { out.push('', clash.length ? 'Files you have changed that others have too:' : onlyMain(r) ? 'WHO ELSE HAS CHANGED YOUR FILES IS UNKNOWN: only main has been fetched here. Run `git fetch origin`, then compare.' : 'No one else is known to have changed your files, as of the last fetch.', ...clash);
  if (theirs.unseen.length) out.push(`Could not be compared (shallow clone; \`git fetch --unshallow origin\` would show them): ${some(theirs.unseen)}`);
  if (clash.length) todo.push('Agree with the user who changes the files above before you change them again.'); }
  const rest = reg.entries.filter((e) => e.branch !== r.branch && !e.done);
  if (rest.length) out.push('', 'Other workstreams:', ...rest.slice(0, 15).map((e) => `  ${e.id}: ${e.branch} (${e.status})`));
  const loose = [...theirs].filter(([b, f]) => f.size && !reg.of(b)).map(([b]) => b); if (loose.length) out.push('', `Unfinished branches that are not in the register: ${some(loose)}`);
  const trees = worktrees(r).filter((w) => !w.here);
  out.push('', trees.length ? 'Other worktrees on this machine:' : 'No other worktrees on this machine. Cloud sessions each have their own, which cannot be seen from here.', ...trees.map((w) => `  ${w.path} [${w.branch ?? 'detached'}]${w.gone ? ' (folder missing)' : git(w.path, 'status', '--porcelain') ? ' (uncommitted work)' : ''}`));
  if (todo.length) out.push('', 'Before you start:', ...todo.map((t, i) => `${i + 1}. ${t}`));
  return out.join('\n');
}

let input = {}; try { input = JSON.parse(await stdin()) ?? {}; } catch { /* say what can be said without it */ }
let text; try { text = report(typeof input.cwd === 'string' ? input.cwd : process.cwd(), typeof input.source === 'string' ? input.source : 'start'); }
catch (e) { text = `Worktree check failed (${e?.message ?? e}). Look at git status, git worktree list and ${WORKSTREAMS}/ yourself, and tell the user.`; }
process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
