// Whether one branch keeps to the rules: who builds it, on whose word, whose files it changes, what was checked, and whether
// someone else could go on from its handover. It judges facts handed to it, reads nothing itself, and changes nothing.
import { matches, isTilesEnv, WORKSTREAMS, REGISTER } from '../../.claude/hooks/lib/repo.mjs';
import { HANDOVER, blank, byHand, classify, empty, review } from './policy.mjs';

const some = (f, n = 5) => f.slice(0, n).map((x) => `\`${x}\``).join(', ') + (f.length > n ? ` and ${f.length - n} more` : '');
export const overlap = (a, b) => a === b || matches(a, b) || matches(b, a);

/** Whether a row records the user's yes: who, when, and to what */
export const recorded = (s) => !empty(s) && /\buser\b/i.test(s) && /\b20\d\d\b/.test(s) && s.trim().length > 40;
const ROW = 'write the row Reviewed as "`commit`, by <a second agent, another session, a reviewer, the user, a person, or a program>: <what came out>".';
/** What is wrong with a review that is written down: [text, what to do, whether it is only a note]. `r` is what git knows of the commit it names */
export function reviewed(e, r) {
  const said = review(e.f.reviewed, `${e.f.owner ?? ''} ${e.f.session ?? ''}`), out = [];
  if (said.self) out.push([`${e.id} names its builder as the one who checked it${said.by ? ` ("${said.by}")` : ''}: what the builder ran belongs in the row Tests.`, `have someone or something else check it. ${ROW}`]);
  else if (!said.other) out.push([`${e.id} does not say who, other than its builder, checked it${said.by ? `: "${said.by}" does not begin by naming a second agent, another session, a reviewer, the user, a person or a program` : ''}.`, ROW]);
  if (!said.commit) out.push([`${e.id} does not say which commit was reviewed, so nothing shows whether the review covers the code as it is.`, ROW]);
  else if (!r?.known) out.push([`The commit that was reviewed (\`${said.commit}\`) is not on this branch.`, 'write the commit that the reviewer read, in backticks.']);
  else if (r.since.length) out.push([`${r.since.length} ${r.since.length === 1 ? 'file' : 'files'} changed after the commit that was reviewed (\`${said.commit}\`): ${some(r.since)}. The review does not cover them.`, 'have the change since then reviewed, and write the new commit in the row Reviewed. Only the workstreams\' entries may change after a review.']);
  else if (r.docs.length && !out.length) out.push([`Other workstreams' entries changed after the review of \`${said.commit}\`, which it still covers: ${some(r.docs)}.`, 'nothing, if they are what they seem. Entries are the one thing that may change after a review.', true]); // the exception, said aloud: a note, never a failure
  return out;
}
const YES = ['authorised', 'in_progress', 'review', 'merged', 'complete'];

/** `pr`: it is up for integration, so what may still be open while one works has to be there.
 *  c: { branch, files, deleted, reverts, entry, entries, roles, queue: { main, here }, since, known, review: { known, since, docs }, skips, register }
 *  Returns findings, { level: 'error' | 'warn', rule, text, fix }. */
export function check(c, { pr = false } = {}) {
  const out = [], e = c.entry, add = (level, rule, text, fix) => out.push({ level, rule, text, fix }), late = pr ? 'error' : 'warn';
  const classes = classify(c.files), docsOnly = classes.every((k) => k.risk === 'docs');
  if (!c.files.length) return out;

  // GitHub's Revert button names its branch so. Taking something back must not wait for paperwork, and it is still the user who merges
  if (!e && c.reverts && /^revert-\d+-/.test(c.branch)) { add('warn', 'registered', `\`${c.branch}\` says that it takes a pull request back, which needs no workstream. Whether it does only that was not looked at.`, 'compare it with that pull request before merging.'); return out; }
  if (!e) {
    add(docsOnly ? 'warn' : 'error', 'registered', `No workstream has the branch \`${c.branch}\`.`, `copy ${WORKSTREAMS}/TEMPLATE.md to ${WORKSTREAMS}/WS-NAME.md, fill it in, and push it.`);
    if (docsOnly) return out; // a word put right in a document needs no more than this
  } else {
    const old = e.transition ? 'warn' : 'error'; // work from before the register: what is unknown may stay unknown
    if (e.claims) add('error', 'registered', `${e.id} calls itself "transition", which is for work from before the register. On main it is not, and a branch cannot give itself the easier rules.`, 'write "new" in the row Kind.');
    if (e.missing.length) add(old, 'registered', `${e.id} does not give its ${e.missing.join(', ')}.`, `fill that in, in ${e.file}.`);

    if (!recorded(e.f.authorisation)) add(old, 'authorised', `${e.id} records no authorisation${blank(e.f.authorisation) ? '' : ': the row has to say that it was the user, when, and what they said yes to'}.`, 'write "the user, <date>: <what they said yes to>" in the row Authorisation. If they have not said yes, ask them. Do not write one that was not given.');
    const item = /\bQ\d{3}\b/.exec(e.f['queue item'] ?? '')?.[0];
    if (item) {
      const main = c.queue.main.get(item), here = c.queue.here.get(item);
      if (!main && !here) add('error', 'authorised', `${item} is not in docs/WORK-QUEUE.md.`, 'name the right item, or write "none" and why.');
      else if (!YES.includes(main) && YES.includes(here)) add('warn', 'authorised', `${item} is authorised in this branch's queue, but not on main (${main ?? 'no such row'}). A branch cannot authorise itself: whoever merges this confirms it.`, 'say so in the pull request.');
      else if (YES.includes(main) && c.queue.branch?.get(item) && c.queue.branch.get(item) !== c.branch) add('warn', 'authorised', `${item} is authorised for the branch \`${c.queue.branch.get(item)}\`, not for this one.`, 'make sure that the user meant this work too, and say so under Authorisation.');
      else if (!YES.includes(main ?? here)) add('error', 'authorised', `${item} is \`${main ?? here}\` in the queue, which is no permission.`, 'ask the user for their yes to that item and its scope.');
    } else if (blank(e.f['queue item'])) add('warn', 'authorised', `${e.id} does not say which queue item it belongs to.`, 'write its Q number in the row Queue item, or "none" and why.');

    const lacks = HANDOVER.filter((k) => blank(e.f[k.toLowerCase()]));
    if (lacks.length) add(e.transition ? 'warn' : late, 'handover', `${e.id} has no complete handover: ${lacks.join(', ')} ${lacks.length > 1 ? 'are' : 'is'} missing.`, `fill in the rows that ${WORKSTREAMS}/TEMPLATE.md lists for stopping.`);
    if (!lacks.includes('Stopped at')) {
      if (!c.known) add(late, 'handover', `The commit under "Stopped at" (${e.f['stopped at']}) is not on this branch.`, 'write the commit that the handover describes, in backticks.');
      else if (c.since.length) add(late, 'handover', `${c.since.length} ${c.since.length === 1 ? 'file' : 'files'} changed after the commit that the handover and its tests describe: ${some(c.since)}.`, 'check again what those changes concern, then bring Tests, Done and "Stopped at" up to date.');
    }
    if (pr && /^no\b/i.test(e.f['ready to integrate'] ?? '')) add('warn', 'handover', `${e.id} says it is not ready to integrate: ${e.f['ready to integrate']}`, 'keep the pull request a draft until it is.');

    if (!docsOnly && empty(e.f.tests)) add(e.transition ? 'warn' : late, 'validated', `${e.id} does not say what was run and what came out.`, 'run what `npm run governance -- risk` lists, and write the results in the row Tests.');
    const grave = classes.filter((k) => k.review), what = grave.map((k) => `${k.what} (${some(k.files, 2)})`).join('; ');
    if (grave.length && empty(e.f.reviewed)) add(e.transition ? 'warn' : late, 'validated', `This changes ${what}, and nobody but its builder is said to have checked it.`, 'have a second agent or a person read it, or compare what it makes with what was there before, and write the commit that was read, who read it and the result in the row Reviewed.');
    // A review counts for the commit that was read, and for nothing after it. Where none is required it is still held to that, as a note
    else if (!docsOnly && !empty(e.f.reviewed)) for (const [text, fix, note] of reviewed(e, c.review)) add(note || e.transition || !grave.length ? 'warn' : late, 'reviewed', grave.length && !note ? `${text} This changes ${what}.` : text, fix);
    if (classes.some((k) => k.risk === 'feature') && empty(e.f.tests) === false && !/\b(look|looked|screen|seen|browser|picture|pictures|chromium)\b/i.test(`${e.f.tests} ${e.f.reviewed ?? ''}`)) add('warn', 'validated', 'This changes what visitors see, and no look on screen is recorded.', 'look at it, and say in the row Tests what you saw and what you did not look at.');

    for (const o of c.entries) if (o.branch !== c.branch && !o.done) for (const p of e.owns) { const q = o.owns.find((x) => overlap(p, x)); if (q) add('error', 'ownership', `${e.id} and ${o.id} both own \`${p}\`${q === p ? '' : ` (\`${q}\`)`}.`, 'ask the user which of them it is, and correct the other.'); }
    const rules = c.files.filter((f) => byHand([f]) && !isTilesEnv(f)), said = [...e.owns, ...e.agreed, ...e.modifies], unsaid = rules.filter((f) => !said.some((p) => matches(f, p)));
    if (unsaid.length) add('error', 'shared rules', `This changes the rules, the checks or the deployment, and ${e.id} does not list it: ${some(unsaid)}.`, 'list them under Modifies, so that others see it, and settle them with the user.');
  }

  const agreed = (f) => (e?.agreed ?? []).some((p) => matches(f, p));
  for (const o of c.entries) if (o.branch !== c.branch && !o.done) { const hit = c.files.filter((f) => !agreed(f) && o.owns.some((p) => matches(f, p))); if (hit.length) add('error', 'ownership', `${o.id} owns ${some(hit)}, and no agreement is recorded.`, 'ask the user to settle it, then list the files under "Agreed shared files" with the date.'); }

  const map = c.files.filter(isTilesEnv); if (map.length && (!c.roles.tiles || c.roles.tiles !== e?.id)) add('error', 'map release', `${some(map)} is the released map, and only the map-release owner changes it: ${c.roles.tiles ?? 'nobody has that role'}.`, 'take the change out, and say in the handover that a map release is needed.');
  if (c.register.length) add('error', 'conventions', `${REGISTER} holds the entries of ${some(c.register)}.`, `an entry has its own file in ${WORKSTREAMS}/: move it there.`);
  const theirs = c.files.filter((f) => f.startsWith(`${WORKSTREAMS}/WS-`) && f !== e?.file); if (theirs.length) add('warn', 'conventions', `This edits what other workstreams say of themselves: ${some(theirs)}.`, 'leave it to them, unless the user asked for it; then say so in the handover.');
  const gone = c.deleted.filter((f) => /(^|\/)(tests\/|test_)/.test(f)); if (gone.length) add('warn', 'conventions', `Tests are deleted: ${some(gone)}.`, 'say in the handover why each may go.');
  if (c.skips.length) add('warn', 'conventions', `Tests are newly switched off or narrowed: ${some(c.skips)}.`, 'say in the handover why. A test is not skipped to get past it.');
  return out;
}
