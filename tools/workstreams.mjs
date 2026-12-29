// Who is working on what, put together from docs/workstreams/ on every branch:  npm run workstreams
// Nothing is saved: a table kept in a file is where every two branches would meet. It only reads, and what it knows of the
// other branches is as of the last `git fetch origin`. --all adds the finished ones.
import { checkout, ours, register } from '../.claude/hooks/lib/repo.mjs';

/** The table, newest word first: what a workstream says on its own branch counts before what main says of it. */
export function overview(entries, all = false) {
  const cell = (s) => (s ?? '').trim() || '-', rows = entries.filter((e) => all || !e.done).sort((a, b) => a.id.localeCompare(b.id));
  return ['| Workstream | Branch | On main | Where it stands |', '|---|---|---|---|',
    ...rows.map((e) => `| ${e.id} | \`${e.branch}\` | ${cell(e.f['on main'])} | ${cell(e.f['in short'] ?? e.f.status)} |`)].join('\n');
}

if (import.meta.main ?? process.argv[1]?.endsWith('workstreams.mjs')) {
  const r = checkout(process.cwd()); if (!r || !ours(r.url)) { console.error('This is not a checkout of living-okanagan.'); process.exit(1); }
  const all = process.argv.includes('--all'), { entries } = register(r), done = entries.filter((e) => e.done).length;
  console.log(overview(entries, all)); if (done && !all) console.log(`\n${done} finished: npm run workstreams -- --all`);
}
