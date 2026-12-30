// What the governance checks go by. The rules themselves, and why, are in docs/WORKTREE-PROTOCOL.md; this is the part of them
// that can be looked up. tests/governance.test.ts holds the two together.
import { byHand } from '../../.github/auto-merge.mjs';
import { blank, ticked } from '../../.claude/hooks/lib/repo.mjs';

/** How much can go wrong, and so what has to be shown. A file belongs to the first that fits; one that fits none counts as shared. */
export const RISK = {
  release: { what: 'the release, or the rules and checks', review: true, needs: 'the user merges it by hand' },
  shared: { what: 'what every city uses', review: true, needs: 'Boston\'s tests and build too' },
  data: { what: 'a city\'s data, places and map', review: true, needs: 'a source and licence for each; what was baked is compared with the map before it' },
  feature: { what: 'what visitors see and use', review: false, needs: 'Boston\'s tests and build too, and a look on screen: day and night, summer and winter, a phone\'s size' },
  small: { what: 'one city\'s code, or tests', review: false, needs: 'types, tests and build' },
  docs: { what: 'documents only', review: false, needs: 'nothing by hand: GitHub\'s checks are enough' },
};
const PLACE = [
  ['release', /^(Dockerfile$|\.dockerignore$|compose\.yaml$|deploy\/|\.github\/(?!ISSUE_TEMPLATE\/|.*\.md$))/],
  ['docs', /\.md$|^docs\/|^LICENSE$|^\.github\/ISSUE_TEMPLATE\//],
  ['small', /^tests\/|^cities\/[^/]+\/tests\/|^cities\/[^/]+\/(adapters\/.*|[^/]+\.ts)$/],
  ['data', /^registry\/|^cities\//],
  ['feature', /^web\/(?!src\/engine\/|vite\.config)/],
];
export const riskOf = (file) => (byHand([file]) ? 'release' : PLACE.find(([, re]) => re.test(file))?.[0] ?? 'shared');
/** The classes a change falls in, the gravest first, each with its files */
export function classify(files) {
  const by = Object.fromEntries(Object.keys(RISK).map((k) => [k, []])); for (const f of files) by[riskOf(f)].push(f);
  return Object.entries(by).filter(([, f]) => f.length).map(([risk, f]) => ({ risk, files: f, ...RISK[risk] }));
}
/** What to run by hand before a handover. The same list as "Building and testing" in the protocol. */
export function commands(files) {
  const has = (...k) => files.some((f) => k.includes(riskOf(f))), out = [];
  if (!files.length || files.every((f) => riskOf(f) === 'docs')) return out;
  out.push('npm run typecheck', 'CITY=kelowna npm test', 'CITY=kelowna npm run build');
  if (has('shared', 'feature') || files.some((f) => /^(web|server|shared|tools|\.github\/workflows)\//.test(f))) out.push('npm test', 'npm run build');
  if (files.some((f) => /^(tools|cities\/[^/]+)\/bake/.test(f))) out.push('for t in tools/bake/test_*.py cities/kelowna/bake/test_*.py; do python3 "$t" || break; done');
  return out;
}

/** What a handover adds to a workstream's entry. Everything else it needs stands there already, or git knows it. */
export const HANDOVER = ['Stopped at', 'Done', 'Not done', 'Defects', 'Decisions', 'Ready to integrate'];
/** nothing there, or a word for nothing. For rows where "none" is no answer */
export const empty = (s) => blank(s) || !/\w/.test(s) || /^((none|nobody|not|no[- ]one)\b|no\s*($|[.,;:(])|no (tests?|reviews?|reviewer)( (was|were))?( (run|done|yet))*[.]?$)/i.test(s.trim());
/** An entry without what still stands there from the template: that was never filled in */
export function filled(e, template) {
  const left = Object.entries(e.f).filter(([k, v]) => !['status', 'kind'].includes(k) && !empty(v) && v === template?.f[k]).map(([k]) => k); if (!left.length) return e;
  const f = Object.fromEntries(Object.entries(e.f).filter(([k]) => !left.includes(k)));
  return { ...e, f, missing: [...new Set([...e.missing, ...['Task', 'Branch', 'Owner', 'Owns', 'Interfaces'].filter((k) => left.includes(k.toLowerCase()))])] };
}
export { blank, byHand };

/** What may change after a review without putting it out of date: the workstreams' entries, and nothing else. That is where the
 *  review itself is written down. Any other document may be one that a test or a program reads, and is read again with the rest. */
export const words = (file) => /^docs\/workstreams\/WS-[\w-]+\.md$/.test(file);

/** The row Reviewed has one form, and is read by it and by nothing else: `commit`, by <who>: <what came out>. Who is one of four
 *  words. Free text was tried and read wrongly both ways: "not yet reviewed by a second agent" passed, and an honest row failed.
 *  `commit` is the one that was read, so that a later change shows. `form`: the row is in the form. Whether the one it names
 *  really was another is not something a program can see: it sees what was signed, and holds the signer to it. */
export const REVIEWERS = { 'second-agent': 'an agent or session that built none of it', user: 'the user', person: 'another person', program: 'a comparison by a program, of what it makes with what was there before' };
export const REVIEW_FORM = '`commit`, by second-agent | user | person | program: what came out';
export function review(s) {
  if (empty(s)) return { commit: null, by: null, form: false };
  const m = /^`([0-9a-f]{7,40})`, by (second-agent|user|person|program): \S/i.exec(s.trim());
  return m ? { commit: m[1].toLowerCase(), by: m[2].toLowerCase(), form: true } : { commit: ticked(s).find((x) => /^[0-9a-f]{7,40}$/i.test(x))?.toLowerCase() ?? null, by: null, form: false };
}

/** The classes a branch can be in. The last is never given by a program: it stands in the register, on the user's word */
export const BRANCH = { active: 'Active', awaiting: 'Awaiting integration', merged: 'Merged and retained', archive: 'Recovery/archive', abandoned: 'Abandoned, awaiting approval to delete', unknown: 'No class: for the user to say' };
