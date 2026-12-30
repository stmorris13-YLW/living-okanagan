// Holds what the governance documents say against what the repository and GitHub show. It judges facts handed to it (facts.mjs),
// reads nothing itself, and corrects nothing: a record is put right by whoever keeps it, and a decision is the user's.
import { APPROVED, HOLD } from '../../.github/auto-merge.mjs';
import { matches, WORKSTREAMS } from '../../.claude/hooks/lib/repo.mjs';
import { overlap } from './check.mjs';
import { BRANCH, HANDOVER, blank, empty } from './policy.mjs';

export const KINDS = { conflict: 'Records that conflict', stale: 'Records that are out of date', missing: 'Records that are missing', decision: 'For the user to decide', unknown: 'Could not be looked up', verified: 'Verified' };
const list = (a, n = 40) => a.slice(0, n).join(', ') + (a.length > n ? ` and ${a.length - n} more` : '');
const tick = (s) => `\`${s}\``, short = (s) => s?.slice(0, 7), plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/** Pull requests that a row names: "pull requests 23, 25 and 26" */
export const cited = (s) => [...(s ?? '').matchAll(/pull requests?\s+((?:\d+(?:\s*\([^)]*\))?(?:\s*,\s*|\s+and\s+)?)+)/gi)].flatMap((m) => m[1].replace(/\([^)]*\)/g, '').match(/\d+/g).map(Number));

/** What each branch is, and how that is known. What the register's own table says of a branch comes first. */
export function branches(f) {
  return f.branches.map((b) => {
    const e = f.entries.find((x) => x.branch === b.name), said = f.recorded.get(b.name), pr = f.pulls?.find((p) => p.head === b.name && p.state === 'open');
    const prs = (f.pulls ?? []).filter((p) => p.head === b.name), work = b.onMain === false && b.related === true, came = prs.some((p) => p.merged);
    // What the inventory adds. `candidate` is no permission and no class: it says only that nothing here speaks against deleting the
    // branch, if the user says so for it by name. A branch with work that main lacks, an open pull request or unfinished work is never one.
    const as = (key, why, ask) => ({ ...b, id: e?.id, class: BRANCH[key], key, why, ask, pulls: f.pulls ? prs.map((p) => p.number) : null, work, candidate: key === 'merged' && !f.shallow && b.onMain === true && b.ahead === 0 && (!b.fresh || came) && !ask && !pr && (!e || e.done) && !!f.pulls });
    if (said) { const key = Object.keys(BRANCH).find((k) => BRANCH[k].toLowerCase() === (said.class ?? '').toLowerCase()); return key ? as(key, `the register: ${said.why ?? 'no reason given'}`) : as('unknown', `the register calls it "${said.class}", which is no class`, 'which class is it?'); }
    if (b.related === null) return { ...as('unknown', 'this clone is shallow, and hides where it left main'), shallow: true };
    if (!b.related) return as('unknown', 'shares no history with main, and the register does not say what it is for', 'what is it for?');
    if (/^abandoned/i.test(e?.f.status ?? '')) return as('abandoned', `${e.id} says so`, 'may it be deleted?');
    if (b.fresh && e && !e.done && !came) return as('active', `${e.id}, nothing pushed on it yet`);
    if (b.fresh && !e && !came) return as('merged', 'it stands on main itself and adds nothing; it may be a session that has not begun. No workstream');
    if (b.onMain) return as('merged', `${b.ahead ? 'merging it would change nothing on main, and its own commits are not there: what they once held and took out again is only here' : 'every commit is on main'}${e ? `; ${e.id}` : '; no workstream'}`);
    if (e?.done) return b.docsOnly ? as('merged', `${e.id} is ${e.status}; ${plural(b.ahead, 'commit')} not on main, documents only`, 'should that reach main?') : as('unknown', `${e.id} is ${e.status}, yet ${plural(b.ahead, 'commit')} are not on main`, 'is that work wanted?');
    if (!e) return as('unknown', `${plural(b.ahead, 'commit')} not on main, and no workstream has it`, 'whose is it, and is it wanted?');
    if ((pr && !pr.draft) || /^ready for validation/.test(e.status) || /^yes\b/i.test(e.f['ready to integrate'] ?? '')) return as('awaiting', `${e.id}: ${e.status}${pr ? `, pull request ${pr.number}` : ''}`);
    return as('active', `${e.id}: ${e.status}; ${plural(b.ahead, 'commit')} not on main`);
  });
}

const TERMINAL = ['complete', 'rejected', 'superseded'];
/** Where each item of the queue stands, with four things kept apart: what its row says (reported), what is on its branch
 *  (implemented) and on main (merged), what was checked and still covers the code (verified), and the user's word (accepted),
 *  which only the row's `complete` records. A merge is none of the others. null: could not be looked up. */
export function lifecycle(f) {
  return f.queue.map((q) => {
    const branch = /branch `([^`]+)`/.exec(q.authorisation)?.[1] ?? null, b = f.branches.find((x) => x.name === branch), e = f.entries.find((x) => x.branch === branch);
    const pr = (f.pulls ?? []).filter((p) => p.head === branch && p.merged).sort((x, y) => Date.parse(x.at) - Date.parse(y.at)).at(-1) ?? null, later = b?.onMain === false && b.entryOnly, blind = !f.pulls && (later || !!b?.fresh), since = !!pr && b?.onMain === false && !later, shaped = !pr && b?.onMain === true && b.ahead > 0, on = blind || since || shaped ? null : b ? (later && pr ? true : b.onMain) : pr ? true : null; // `since`: merged once, with work on the branch after: whether the item is in what merged cannot be told. `shaped`: nothing would change on main, and no pull request brought it. An entry brought up to date on the branch after its merge does not unmerge it; without the pull requests it cannot be told
    const merged = on === null ? null : on === true && (!b?.fresh || !!pr), v = e?.checked; // a branch that stands on main is merged if a pull request brought it there, and not begun if none did
    const verified = !v ? null : { tests: v.tests, review: !v.reviewed ? 'none recorded' : !v.commit ? 'names no commit' : v.on === false ? `of ${v.commit}, which is not on its branch` : v.covers === null ? 'could not be looked up' : !v.covers ? `of ${v.commit}, and the code changed after it` : v.form ? `covers the code (${v.commit})` : `of ${v.commit}, which the code has not left; the row is not in its form, and does not say who read it` };
    const accepted = q.state === 'complete', open = !TERMINAL.includes(q.state);
    const stage = accepted ? 'accepted' : !open ? q.state : merged ? 'merged, awaiting acceptance' : merged === null && (since || shaped || ['review', 'merged'].includes(q.state)) ? 'unknown' : q.state === 'merged' ? 'said to be merged, and is not' : q.state;
    return { id: q.id, mode: q.mode, reported: q.state, branch, workstream: e?.id ?? null, implemented: b ? (b.onMain === null ? null : !b.fresh) : pr ? true : null, merged, pull: pr?.number ?? null, commit: pr?.sha ?? null, verified, accepted, stage, since };
  });
}

/** What `--strict` fails on: a record that conflicts, and whatever could not be looked up, which is no pass */
export const failing = (findings) => findings.some((x) => ['conflict', 'unknown'].includes(x.kind));

/** The findings, { kind, area, text, fix }. `f` is what facts.mjs gathers; null in it means it could not be looked up. */
export function audit(f) {
  const out = [], add = (kind, area, text, fix) => out.push({ kind, area, text, fix }), at = new Map(f.branches.map((b) => [b.name, b])), n0 = () => out.filter((x) => x.kind !== 'verified').length;
  /** says that an area holds, if nothing was found in it */
  const area = (name, ok, body) => { const before = n0(); body((kind, text, fix) => add(kind, name, text, fix)); if (n0() === before && ok) add('verified', name, ok); };
  // In a shallow clone it cannot be told whether a branch's own copy of its entry or main's is the newer one. Of such a workstream
  // nothing is said: not that it is unfinished, not that it owns a file, not that it lags behind the queue.
  const unsure = (e) => !!e && at.get(e.branch)?.related === null;
  const open = f.entries.filter((e) => !e.done && !unsure(e)), id = (e) => e.id;
  /** all of it is on main, and it is more than a branch that was made from main and has nothing yet */
  const landed = (name) => { const b = at.get(name); return !!b?.onMain && (!b.fresh || (f.pulls ?? []).some((p) => p.head === name && p.merged)); };

  // ---- main, the branches and the register ----
  /** a branch that is not here may only not have been fetched: GitHub is asked before it is called gone */
  const gone = (b) => !at.has(b) && b !== 'main' && !!f.heads && !f.heads.has(b), hidden = (names) => names.filter((b) => !at.has(b) && b !== 'main' && !gone(b));
  const veiled = f.entries.some(unsure) || f.branches.some((b) => b.related === null && b.onMain === null); // a shallow clone hides a branch: nothing that rests on the branches is then called verified
  area('workstreams', veiled ? null : `${plural(f.entries.length, 'entry', 'entries')}, and each names a branch that exists and says of main what is so`, (say) => {
    const away = hidden(f.entries.map((e) => e.branch).filter(Boolean)); if (away.length) say('unknown', `Not fetched here: ${list(away.map(tick))}.`, 'git fetch origin');
    for (const e of f.entries) if (e.branch && gone(e.branch)) say(e.done ? 'stale' : 'conflict', `${e.id} names the branch ${tick(e.branch)}, which is not on GitHub.`, 'find out whether it was renamed, deleted or never pushed.');
    const none = f.entries.filter((e) => landed(e.branch) && /^none\b/i.test(e.f['on main'] ?? ''));
    if (none.length) say('stale', `"On main: none", but every commit of the branch is on main: ${list(none.map(id))}.`, 'each brings its own entry up to date when it next works, or the user has it done.');
    const lag = f.entries.filter((e) => e.done && at.get(e.branch)?.onMain === false);
    for (const e of lag) say('conflict', `${e.id} is ${e.status}, but ${tick(e.branch)} has ${plural(at.get(e.branch).ahead, 'commit')} that main lacks${at.get(e.branch).docsOnly ? ', documents only: main still has the older entry' : ''}.`, 'the user says whether that is still to reach main.');
    const live = open.filter((e) => landed(e.branch));
    if (live.length) say('decision', `All that these have pushed is on main, and none is marked complete: ${list(live.map((e) => `${e.id} (${e.status.split(/[;:,]/)[0]})`))}.`, 'say for each whether the task is finished or goes on. That its commits are on main does not say so.');
    // merged, and the entry still waits for the merge: the record of what is next is out of date, and nobody may be acting on it
    for (const e of open) { const p = landed(e.branch) && (f.pulls ?? []).filter((x) => x.head === e.branch && x.merged).at(-1), next = e.f['next action'] ?? ''; if (p && cited(next).includes(p.number) && /\bmerge/i.test(next)) say('stale', `${e.id} still gives the merge of pull request ${p.number} as its next action. It was merged${p.sha ? `, as ${tick(short(p.sha))}` : ''}.`, 'its entry says what is so now: the pull request and commit under On main, and what is left: the user\'s acceptance, or what is still to do. Merged is not accepted.'); }
    for (const s of f.standing) { const b = at.get(s.branch); if (b && !b.sha.startsWith(s.sha)) say('stale', `"Where things stand" in the register has ${tick(s.branch)} at ${s.sha}. It is at ${short(b.sha)}.`, 'read it as of its date, or bring it up to date.'); }
  });
  area('ownership', 'no file has two owners, and every owned file exists', (say) => {
    open.forEach((a, i) => { for (const b of open.slice(i + 1)) for (const p of a.owns) { const q = b.owns.find((x) => overlap(p, x)); if (q) say('conflict', `${a.id} and ${b.id} both own ${tick(p)}.`, 'the user says which.'); } });
    const by = new Map(); for (const [bid, branch] of f.claims) by.set(branch, (by.get(branch) ?? new Set()).add(bid)); for (const [branch, ids] of by) if (ids.size > 1) say('conflict', `${[...ids].join(' and ')} both name the branch ${tick(branch)}.`, 'one branch belongs to one workstream.');
    for (const e of open) { const lost = e.owns.filter((p) => !(f.trees.get(e.branch) ?? f.tree).some((x) => matches(x, p)) && !f.tree.some((x) => matches(x, p))); if (lost.length) say('stale', `${e.id} owns ${list(lost.map(tick))}, which does not exist.`, 'correct the row Owns.'); }
    for (const [role, who] of Object.entries(f.roles)) { const e = f.entries.find((x) => x.id === who); if (e?.done || (who && !e)) say('decision', `The role "${role === 'tiles' ? 'map-release owner' : 'integration owner'}" is with ${who}, which is ${e ? e.status : 'no workstream'}. The hooks still give that branch the role.`, 'name the next one under "Roles" in the register, or write that nobody has it.'); }
  });
  const classes = branches(f);
  area('branches', `each of the ${plural(classes.length, 'branch', 'branches')} has a class`, (say) => {
    const hid = classes.filter((b) => b.shallow); if (hid.length) say('unknown', `This clone is shallow, and hides where ${plural(hid.length, 'branch', 'branches')} left main: ${list(hid.map((b) => tick(b.name)))}. Nothing is said here of what they hold, of the queue items and workstreams on them, or of their handovers.`, 'git fetch --unshallow origin, and run this again.');
    for (const b of classes) if (b.ask) say('decision', `${tick(b.name)}: ${b.why}.`, `${b.ask} Then ${b.id ? 'its entry, or ' : ''}the table of branches in the register says so.`);
    const away = hidden([...f.recorded.keys()]); if (away.length) say('unknown', `Not fetched here: ${list(away.map(tick))}.`, 'git fetch origin');
    for (const name of f.recorded.keys()) if (gone(name)) say('stale', `The register's table of branches lists ${tick(name)}, which is not on GitHub.`, 'take the row out, if the user deleted it.');
  });

  // ---- pull requests, issues and the queue ----
  area('pull requests', f.pulls && `${f.pulls.length} looked at, ${f.pulls.filter((p) => p.state === 'open').length} open; those that entries name were merged`, (say) => {
    if (!f.pulls) return say('unknown', 'GitHub did not say which pull requests there are.', 'run this where `gh` or GITHUB_TOKEN works.');
    const by = new Map(f.pulls.map((p) => [p.number, p]));
    for (const p of f.pulls) if (p.state === 'open') { if (!f.entries.some((e) => e.branch === p.head)) say('missing', `Pull request ${p.number} comes from ${tick(p.head)}, which no workstream has.`, `register it in ${WORKSTREAMS}/.`); if (!p.draft && !p.labels.includes(HOLD)) say('decision', `Pull request ${p.number} is ready${p.labels.includes(APPROVED) ? ' and approved' : ` and waits for the user's approval ("${APPROVED}")`}.`, 'approve it, or leave it.'); }
    for (const e of f.entries) for (const n of cited(e.f['on main'])) { const p = by.get(n); if (!p?.merged) say('conflict', `${e.id} says it reached main by pull request ${n}, which ${p ? 'was not merged' : 'does not exist'}.`, 'correct the row On main.'); }
  });
  const stages = new Map(lifecycle(f).map((x) => [x.id, x]));
  area('work queue', veiled ? null : `${plural(f.queue.length, 'item')}, in step with the workstreams, main and the issues`, (say) => {
    for (const q of f.queue) {
      const branch = /branch `([^`]+)`/.exec(q.authorisation)?.[1], e = f.entries.find((x) => x.branch === branch), b = at.get(branch), life = stages.get(q.id);
      if (q.state === 'complete' && !/^nothing\b/.test(q.waits ?? '')) say('stale', `${q.id} is complete, and still "waits for ${q.waits ?? 'nothing written there'}".`, 'the workstream that did it, or the user, puts "nothing" there.');
      if (q.state === 'complete' && q.mode === 'implementation' && b?.onMain === false && !b.docsOnly) say('conflict', `${q.id} is complete, but ${tick(branch)} is not on main.`, 'an implementation is complete when it is merged.');
      if (q.state === 'complete' && e && !e.done && !unsure(e)) say('stale', `${q.id} is complete, but its workstream ${e.id} is "${e.status}".`, `${e.id} says that it is complete, or what is left.`);
      if (q.state === 'complete' && !q.result && q.mode === 'implementation') say('missing', `${q.id} is complete without a result.`, 'write what came of it in its section.');
      if (['in_progress', 'review', 'merged'].includes(q.state) && !e) say('missing', `${q.id} is ${q.state}, and no workstream has its branch${branch ? ` ${tick(branch)}` : ''}.`, 'register it, or put the state right.');
      if (['in_progress', 'review'].includes(q.state) && life.merged) say('stale', `${q.id} is ${q.state}, and all of ${tick(branch)} is on main${life.pull ? `, by pull request ${life.pull}` : ''}.`, 'its row says `merged`, with the pull request and the commit. Whether it is complete is the user\'s word.');
      if (q.state === 'merged' && life.merged === false) say('conflict', `${q.id} is merged, but ${tick(branch)} is not on main.`, 'put the state back to what is so.');
      for (const n of q.issues) {
        const i = f.issues?.find((x) => x.number === n); if (!i) { if (f.issues) say('conflict', `${q.id} names the issue ${n}, which does not exist.`, 'correct its row Issue.'); continue; }
        // an issue follows what its title names: a backlog item, which several queue items may serve, or this queue item
        const item = /^\W*(MAP-\d+)\b/i.exec(i.title ?? '')?.[1].toUpperCase(), named = /^\W*(Q\d{3})\b/i.exec(i.title ?? '')?.[1].toUpperCase(), own = named ? f.queue.find((x) => x.id === named) : q;
        const state = item ? f.backlog?.get(item) : own?.state, what = item ? `the backlog item ${item}` : own?.id ?? named;
        if (!state) say('unknown', `Issue ${n} follows ${what}, which is not in the ${item ? 'backlog' : 'queue'}.`, 'correct the issue\'s title, or the row Issue that names it.');
        else if ( (i.state === 'closed') !== TERMINAL.includes(state)) say('conflict', `Issue ${n} is ${i.state}, and ${what}, which it follows, is ${state}.`, 'the user says which is right: the issue is not closed or opened again without them.');
      }
    }
    const wait = [...stages.values()].filter((x) => x.reported === 'merged' && x.merged);
    const odd = [...stages.values()].filter((x) => x.since && x.stage === 'unknown'); // counted, so that the audit's numbers and the acceptance list say the same
    if (odd.length) say('decision', `${plural(odd.length, 'item')} whose branch was merged once and has work since, so that it cannot be told here whether each is on main: ${list(odd.map((x) => x.id), 60)}.`, 'each one\'s workstream says which it is, and writes `merged` in its row or leaves it. `npm run governance -- acceptance` lists them apart.');
    if (wait.length) say('decision', `${plural(wait.length, 'item')} merged and waiting for the user's acceptance: ${list(wait.map((x) => x.id), 60)}.`, '`npm run governance -- acceptance` lists them with what was checked. The user accepts each, or says what is to change; no agent marks them complete.');
    if (!f.issues && f.queue.some((q) => q.issues.length)) say('unknown', 'GitHub did not say how the issues stand.');
  });

  // ---- validation and handovers ----
  area('handovers', veiled ? null : 'every workstream with work outside main has one', (say) => { // not said where a branch is hidden
    const out = open.filter((e) => at.get(e.branch)?.onMain === false), no = out.filter((e) => HANDOVER.some((k) => blank(e.f[k.toLowerCase()])));
    if (no.length) say('missing', `Work outside main without a complete handover: ${list(no.map(id))}.`, 'each writes it when it next stops. Entries from before these rows existed have none; `npm run governance -- handover <branch>` puts together what is known.');
  });
  area('validation', 'every finished workstream says what was run', (say) => { const no = f.entries.filter((e) => e.done && empty(e.f.tests)); if (no.length) say('missing', `Finished without a word on what was tested: ${list(no.map(id))}.`, 'the workstream, or whoever knows, adds it.'); });

  // ---- the release ----
  area('release', null, (say) => {
    const { file, version, onTiles, live } = f.release;
    if (onTiles === null) say('unknown', 'Whether the released map is on `tiles` could not be looked up.', '`git fetch origin tiles`, or run this where GitHub answers.');
    else if (!onTiles) say('conflict', `main asks for the map ${tick(file)}, which is not on \`tiles\`: the next build of the site fails.`, 'the map-release owner publishes it, or tiles.env goes back.');
    else add('verified', 'release', `main asks for the map ${tick(file)}, and it is on \`tiles\``);
    if (live === null) say('unknown', 'Which map the live site shows: it did not answer.', 'it sleeps when nobody visits. Try again in a minute.');
    else if (live !== version) say('stale', `The live site shows the map ${tick(live)}, and main has ${tick(version)}.`, 'see on Render whether the last deployment failed or is under way.');
    else add('verified', 'release', `the live site shows the same map, ${tick(live)}`);
    if (f.release.sum === false) say('conflict', 'tiles.env on main gives no SHA-256 for the released map, so nothing holds the file that is downloaded against the one that was released.', 'the map-release owner writes CITY_SHA256, as tools/pack-city.sh does.');
    if (!f.release.told) say('missing', `No document but tiles.env names the released map ${tick(version)}.`, 'the workstream that released it says so in its entry or item.');
  });

  // ---- how work reaches main ----
  area('merge policy', `the automation on main asks for "${APPROVED}" and is switched on, and each document on merging names that label and "${HOLD}". Whether their sentences agree takes reading`, (say) => {
    for (const [doc, text] of f.policy) { const lacks = [APPROVED, HOLD].filter((w) => !new RegExp(`(?<![\\w-])${w}(?![\\w-])`).test(text ?? '')); if (lacks.length) say('conflict', `${doc} does not mention ${list(lacks.map((w) => `"${w}"`))}, which the automation goes by.`, 'say the same there as in "Integration" in the protocol.'); }
    if (!f.mainApproves) say('decision', `On main, the automation still merges a ready pull request without the user's approval on it. The rule with "${APPROVED}" counts from when it is merged.`, 'merge it by hand, or say that the old rule stays.');
    if (f.workflow === null) say('unknown', 'Whether the workflow auto-merge is switched on could not be looked up.'); else if (f.workflow !== 'active') say('conflict', `The documents describe the workflow auto-merge, and on GitHub it is ${f.workflow}.`, 'switch it on, or say in the protocol that it is off.');
  });
  for (const [branch, want] of Object.entries(f.rulesets)) area(`protection of ${branch}`, `GitHub enforces what .github/rulesets/${branch}.json asks for: ${list(want.map((r) => r.type))}`, (say) => {
    const have = f.protection?.[branch]; if (!have) return say('unknown', `GitHub did not say how ${tick(branch)} is protected.`);
    const lacks = want.filter((r) => !have.some((h) => h.type === r.type)); if (lacks.length === want.length && !have.length) say('decision', `${tick(branch)} is not protected on GitHub. Nothing but the hooks and good will stops a direct push, a forced push or its deletion.`, `the owner imports .github/rulesets/${branch}.json: Settings > Rules > Rulesets > New ruleset > Import a ruleset.`);
    else if (lacks.length) say('conflict', `GitHub's rules for ${tick(branch)} lack: ${list(lacks.map((r) => r.type))}.`, `compare them with .github/rulesets/${branch}.json.`);
    for (const r of want) for (const [k, v] of Object.entries(r.parameters ?? {})) { const h = have.find((x) => x.type === r.type)?.parameters?.[k]; if (h !== undefined && k !== 'required_status_checks' && JSON.stringify(h) !== JSON.stringify(v)) say('conflict', `GitHub's rule ${r.type} for ${tick(branch)} has ${k} ${JSON.stringify(h)}, not ${JSON.stringify(v)}.`, `change it there, or in .github/rulesets/${branch}.json.`); }
    for (const r of want) { const h = have.find((x) => x.type === r.type), names = (x) => (x?.parameters?.required_status_checks ?? []).map((c) => c.context); const off = h ? names(r).filter((c) => !names(h).includes(c)) : []; if (off.length) say('conflict', `GitHub does not require the check ${list(off.map(tick))} on ${tick(branch)}.`, `compare the rule with .github/rulesets/${branch}.json.`); }
  });
  return { findings: out, branches: classes, lifecycle: [...stages.values()] };
}
