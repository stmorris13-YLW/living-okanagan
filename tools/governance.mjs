// Holds the rules and records of docs/WORKTREE-PROTOCOL.md against the repository. For any agent, person or workflow:
//
//   npm run governance                      the audit: what conflicts, is out of date, is missing, or waits for the user
//   npm run governance -- branches          the inventory: every branch, with its class, its pull requests and what it still holds
//   npm run governance -- acceptance        what is merged and waits for the user's acceptance, with what was checked
//   npm run governance -- risk              what this branch's changes call for: what to run, and who checks it
//   npm run governance -- check             whether this branch keeps to the rules (--pr: as a pull request is judged)
//   npm run governance -- handover [branch] the whole handover of a branch, for whoever goes on with it
//
// --json gives each of them to a program, --branch looks at another branch as it is on GitHub, and the audit's --strict ends
// with 1 when records conflict or could not be looked up. --offline asks neither GitHub nor the live site, nor origin. It only reads: no
// record is changed, no branch deleted, and nothing is decided or accepted. Run `git fetch origin` first.
import { fetchAge } from '../.claude/hooks/lib/repo.mjs';
import { KINDS, audit, failing } from './governance/audit.mjs';
import { check, reviewed } from './governance/check.mjs';
import { OFF, everything, here, one } from './governance/facts.mjs';
import { classify, commands, review } from './governance/policy.mjs';

/** A branch's handover, whole: what its workstream wrote, and what git knows and nobody has to write. */
export function handover(c) {
  const f = c.entry?.f ?? {}, row = (k) => f[k.toLowerCase()] ?? null;
  return {
    task: { id: row('Queue item'), objective: row('Task'), authorisation: row('Authorisation') }, workstream: c.entry?.id ?? null, status: row('Status'), agent: { owner: row('Owner'), session: row('Session') },
    branch: c.branch, commit: c.head, base: c.base, ahead: c.ahead, behind: c.behind, describes: c.stopped ?? null, changedSince: c.since, uncommitted: c.unsaved, files: c.files, risk: classify(c.files).map((k) => k.risk),
    // what the builder ran, and what another checked: the second counts only for the commit it names, and only while no code changed after it
    review: c.entry ? { ...review(row('Reviewed') ?? ''), onBranch: c.review.known, changedSince: c.review.since, covers: !!c.review.commit && reviewed(c.entry, c.review).every(([, , note]) => note) } : null,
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
  OFF.on = flag('--offline');
  const r = here(); if (!r) { console.log('This is not a checkout of stmorris13-YLW/living-okanagan, whose rules these are. Nothing to check.'); return 0; }
  const say = (o, text) => console.log(flag('--json') ? JSON.stringify(o, null, 2) : text());
  if (['audit', 'branches', 'acceptance'].includes(what)) {
    const facts = await everything(r), { findings, branches, lifecycle } = audit(facts), age = fetchAge(r);
    const seen = `As of ${new Date().toISOString().slice(0, 16)} UTC, main at ${r.main.slice(0, 7)}, fetched ${age === null ? 'at an unknown time' : age < 1 ? 'within the hour' : `${Math.round(age)} hours ago`}. Nothing was changed.${facts.shallow ? '\n\n**This clone is shallow.** What that hides is given as unknown, not guessed: run `git fetch --unshallow origin` for the whole of it.' : ''}`;
    if (what === 'branches') {
      const order = [...new Set(branches.map((b) => b.class))].sort(), keep = branches.filter((b) => b.work), may = branches.filter((b) => b.candidate), pulls = (b) => (b.pulls === null ? '?' : b.pulls.length ? b.pulls.join(', ') : 'none');
      say(branches, () => [`# Branches\n\n${seen} No class is a reason to delete a branch: that is the user's word, for each, by name. This lists, and deletes nothing.`,
        ...order.map((c) => `\n## ${c}\n\n| Branch | Workstream | Pull requests | Last commit | Ahead, behind | Why |\n|---|---|---|---|---|---|\n${branches.filter((b) => b.class === c).map((b) => `| \`${b.name}\` | ${b.id ?? 'none'} | ${pulls(b)} | ${b.date}, ${b.sha.slice(0, 7)} | ${b.ahead ?? '?'}, ${b.behind ?? '?'} | ${b.why}${b.ask ? `. **${b.ask}**` : ''} |`).join('\n')}`),
        `\n## Work that main lacks: keep\n\n${keep.length ? keep.map((b) => `- \`${b.name}\` (${b.id ?? 'no workstream'}): ${b.ahead} ${b.ahead === 1 ? 'commit' : 'commits'}${b.docsOnly ? ', documents only' : ''}`).join('\n') : 'None.'}\n\nThe archives are kept whatever they hold: see their class above.`,
        `\n## Nothing here speaks against deleting these, if the user says so for each by name\n\n${facts.pulls ? '' : 'GitHub did not say which pull requests are open, so none is proposed.\n\n'}${may.length ? `Every commit of theirs is on main, and they are more than a branch made from main with nothing on it; no pull request is open, and the workstream is finished or there is none: ${may.map((b) => `\`${b.name}\``).join(', ')}.` : 'None.'}\n\nThis is a proposal and no permission. Left out: every branch with work that main lacks, with an open pull request, with a workstream that is not finished, one that stands on main and may be a session not yet begun, the archives, whatever a shallow clone hides, and whatever is a question above.`].join('\n'));
      return 0;
    }
    if (what === 'acceptance') {
      const wait = lifecycle.filter((x) => x.stage === 'merged, awaiting acceptance'), odd = lifecycle.filter((x) => ['unknown', 'said to be merged, and is not'].includes(x.stage)), by = new Map();
      for (const x of wait) { const k = `${x.pull ?? 'none found'}|${x.commit ?? ''}|${x.workstream ?? ''}`; by.set(k, [...(by.get(k) ?? []), x]); }
      const row = (x) => `| ${x.id} | ${x.mode} | ${x.reported} | ${x.verified ? (x.verified.tests ? 'recorded' : 'none recorded') : 'no entry'} | ${x.verified?.review ?? 'no entry'} | not yet |`;
      say({ waiting: wait, unclear: odd }, () => [`# Merged, awaiting acceptance\n\n${seen}\n\n${wait.length} of the queue's ${lifecycle.length} items ${wait.length === 1 ? 'is' : 'are'} on main and not accepted. **Merged is not accepted, and neither is a green check.** "Tests" and "Review" say what the workstream's entry records and whether the review it names still covers the code; they do not say that anyone looked at the live site. An entry written before 29 December 2026 was not asked to name the commit that was reviewed. The user accepts an item, or says what is to change; its row then becomes \`complete\` on their word.`,
        ...[...by].map(([k, xs]) => { const [pull, commit, ws] = k.split('|'); return `\n## Pull request ${pull}${commit ? `, merged as \`${commit.slice(0, 7)}\`` : ''}${ws ? ` (${ws})` : ''}\n\n| Item | Mode | The queue says | Tests | Review | Accepted |\n|---|---|---|---|---|---|\n${xs.map(row).join('\n')}`; }),
        odd.length ? `\n## Could not be placed\n\n${odd.map((x) => `- ${x.id}: the queue says \`${x.reported}\`; ${x.stage === 'unknown' ? 'whether its branch is on main could not be looked up' : `\`${x.branch}\` is not on main`}.`).join('\n')}` : ''].join('\n'));
      return 0;
    }
    say(findings, () => [`# Governance audit\n\n${seen}\n\n${Object.keys(KINDS).map((k) => `${KINDS[k]}: ${findings.filter((x) => x.kind === k).length}`).join(' · ')}`, ...Object.entries(KINDS).filter(([k]) => findings.some((x) => x.kind === k)).map(([k, t]) => `\n## ${t}\n\n${findings.filter((x) => x.kind === k).map((x) => `- **${x.area}**: ${x.text}${x.fix ? `\n  To do: ${x.fix}` : ''}`).join('\n')}`)].join('\n'));
    return flag('--strict') && failing(findings) ? 1 : 0;
  }
  if (!['risk', 'check', 'handover'].includes(what)) { console.error(`There is no "${what}". See the first lines of tools/governance.mjs.`); return 2; }
  const c = one(r, named);
  if (what === 'handover') { say(handover(c), () => show(handover(c))); return 0; }
  if (what === 'risk') {
    const k = classify(c.files), run = commands(c.files);
    say({ classes: k, run }, () => (k.length ? [`${c.branch} changes ${c.files.length} ${c.files.length === 1 ? 'file' : 'files'}:`, ...k.map((x) => `  ${x.risk}: ${x.what} (${x.files.length}). ${x.needs[0].toUpperCase()}${x.needs.slice(1)}.${x.review ? ' Someone other than its builder checks it.' : ''}`), '', run.length ? `Run before the handover:\n${run.map((x) => `  ${x}`).join('\n')}` : 'Nothing to run by hand.'].join('\n') : `${c.branch} changes nothing.`));
    return 0;
  }
  const found = check(c, { pr: flag('--pr') }), bad = found.filter((x) => x.level === 'error');
  say(found, () => [...found.map((x) => `${x.level === 'error' ? 'FAILS' : 'NOTE '} ${x.rule}: ${x.text}\n      To do: ${x.fix}`), `${c.branch}: ${c.files.length} ${c.files.length === 1 ? 'file' : 'files'} changed, ${bad.length} to put right, ${found.length - bad.length} to note.`].join('\n'));
  if (process.env.GITHUB_ACTIONS && !flag('--json')) for (const x of found) console.log(`::${x.level === 'error' ? 'error' : 'warning'} title=${x.rule}::${`${x.text} To do: ${x.fix}`.replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`);
  return bad.length ? 1 : 0;
}

if (import.meta.main ?? process.argv[1]?.endsWith('governance.mjs')) main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 2; });
