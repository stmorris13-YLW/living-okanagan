// Holds the rules and records of docs/WORKTREE-PROTOCOL.md against the repository. For any agent, person or workflow:
//
//   npm run governance                      the audit: what conflicts, is out of date, is missing, or waits for the user
//   npm run governance -- branches          every branch, with its class
//   npm run governance -- risk              what this branch's changes call for: what to run, and who checks it
//   npm run governance -- check             whether this branch keeps to the rules (--pr: as a pull request is judged)
//   npm run governance -- handover [branch] the whole handover of a branch, for whoever goes on with it
//
// --json gives each of them to a program, --branch looks at another branch as it is on GitHub, and the audit's --strict ends
// with 1 when records conflict. It only reads: no record is changed, and nothing is decided. Run `git fetch origin` first.
import { fetchAge } from '../.claude/hooks/lib/repo.mjs';
import { KINDS, audit } from './governance/audit.mjs';
import { check } from './governance/check.mjs';
import { everything, here, one } from './governance/facts.mjs';
import { classify, commands } from './governance/policy.mjs';

/** A branch's handover, whole: what its workstream wrote, and what git knows and nobody has to write. */
export function handover(c) {
  const f = c.entry?.f ?? {}, row = (k) => f[k.toLowerCase()] ?? null;
  return {
    task: { id: row('Queue item'), objective: row('Task'), authorisation: row('Authorisation') }, workstream: c.entry?.id ?? null, status: row('Status'), agent: { owner: row('Owner'), session: row('Session') },
    branch: c.branch, commit: c.head, base: c.base, ahead: c.ahead, behind: c.behind, describes: c.stopped ?? null, changedSince: c.since, uncommitted: c.unsaved, files: c.files, risk: classify(c.files).map((k) => k.risk),
    done: row('Done'), notDone: row('Not done'), tests: row('Tests'), reviewed: row('Reviewed'), defects: row('Defects') ?? row('Risks'), dependsOn: row('Depends on'), interfaces: row('Interfaces'), decisions: row('Decisions'), readyToIntegrate: row('Ready to integrate'), nextAction: row('Next action'),
  };
}
const words = (k) => k.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, (c) => c.toUpperCase());
function show(o, pad = '') {
  return Object.entries(o).map(([k, v]) => { if (v && typeof v === 'object' && !Array.isArray(v)) return `${pad}${words(k)}\n${show(v, pad + '  ')}`; const t = Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : v ?? 'NOT WRITTEN DOWN'; return `${pad}${words(k)}: ${t}`; }).join('\n');
}

async function main([what = 'audit', ...rest]) {
  if (what.startsWith('--')) { rest.unshift(what); what = 'audit'; }
  const flag = (n) => rest.includes(n), i = rest.indexOf('--branch'), named = i >= 0 ? rest[i + 1] : what === 'handover' ? rest.find((x) => !x.startsWith('--')) : undefined;
  const r = here(); if (!r) { console.log('This is not a checkout of stmorris13-YLW/living-okanagan, whose rules these are. Nothing to check.'); return 0; }
  const say = (o, text) => console.log(flag('--json') ? JSON.stringify(o, null, 2) : text());
  if (what === 'audit' || what === 'branches') {
    const facts = await everything(r), { findings, branches } = audit(facts), age = fetchAge(r);
    const seen = `As of ${new Date().toISOString().slice(0, 16)} UTC, main at ${r.main.slice(0, 7)}, fetched ${age === null ? 'at an unknown time' : age < 1 ? 'within the hour' : `${Math.round(age)} hours ago`}. Nothing was changed.`;
    if (what === 'branches') { const order = [...new Set(branches.map((b) => b.class))].sort(); say(branches, () => [`# Branches\n\n${seen} No class is a reason to delete a branch: that is the user's word, for each.`, ...order.map((c) => `\n## ${c}\n\n| Branch | Last commit | Ahead, behind | Why |\n|---|---|---|---|\n${branches.filter((b) => b.class === c).map((b) => `| \`${b.name}\` | ${b.date}, ${b.sha.slice(0, 7)} | ${b.ahead ?? '?'}, ${b.behind ?? '?'} | ${b.why}${b.ask ? `. **${b.ask}**` : ''} |`).join('\n')}`)].join('\n')); return 0; }
    say(findings, () => [`# Governance audit\n\n${seen}\n\n${Object.keys(KINDS).map((k) => `${KINDS[k]}: ${findings.filter((x) => x.kind === k).length}`).join(' · ')}`, ...Object.entries(KINDS).filter(([k]) => findings.some((x) => x.kind === k)).map(([k, t]) => `\n## ${t}\n\n${findings.filter((x) => x.kind === k).map((x) => `- **${x.area}**: ${x.text}${x.fix ? `\n  To do: ${x.fix}` : ''}`).join('\n')}`)].join('\n'));
    return flag('--strict') && findings.some((x) => x.kind === 'conflict') ? 1 : 0;
  }
  if (!['risk', 'check', 'handover'].includes(what)) { console.error(`There is no "${what}". See the first lines of tools/governance.mjs.`); return 2; }
  const c = one(r, named);
  if (what === 'handover') { say(handover(c), () => show(handover(c))); return 0; }
  if (what === 'risk') {
    const k = classify(c.files), run = commands(c.files);
    say({ classes: k, run }, () => (k.length ? [`${c.branch} changes ${c.files.length} files:`, ...k.map((x) => `  ${x.risk}: ${x.what} (${x.files.length}). ${x.needs[0].toUpperCase()}${x.needs.slice(1)}.${x.review ? ' Someone other than its builder checks it.' : ''}`), '', run.length ? `Run before the handover:\n${run.map((x) => `  ${x}`).join('\n')}` : 'Nothing to run by hand.'].join('\n') : `${c.branch} changes nothing.`));
    return 0;
  }
  const found = check(c, { pr: flag('--pr') }), bad = found.filter((x) => x.level === 'error');
  say(found, () => [...found.map((x) => `${x.level === 'error' ? 'FAILS' : 'NOTE '} ${x.rule}: ${x.text}\n      To do: ${x.fix}`), `${c.branch}: ${c.files.length} files changed, ${bad.length} to put right, ${found.length - bad.length} to note.`].join('\n'));
  if (process.env.GITHUB_ACTIONS && !flag('--json')) for (const x of found) console.log(`::${x.level === 'error' ? 'error' : 'warning'} title=${x.rule}::${`${x.text} To do: ${x.fix}`.replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`);
  return bad.length ? 1 : 0;
}

if (import.meta.main ?? process.argv[1]?.endsWith('governance.mjs')) main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 2; });
