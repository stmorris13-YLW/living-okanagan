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

/** What may change after a review without putting it out of date: words and pictures. Not the register, which holds the roles, nor
 *  CONTRIBUTING.md and what is under .github/, which carry the rules out, nor anything under docs/ that a program could run. */
export const words = (file) => riskOf(file) === 'docs' && /\.(md|txt|png|jpe?g|webp|gif)$/i.test(file) && !/^(docs\/WORKTREE-REGISTER\.md$|CONTRIBUTING\.md$|\.github\/)/.test(file);

/** What the row Reviewed says: `commit`, by whom: what came out. The commit is the one that was read, so that a later change shows.
 *  `other`: the row says in so many words that it was another: a second agent, the user, a person, a comparison by a program.
 *  `self`: it names the builder. Whoever is neither is nobody, and does not count. Whether the one it names really was another is
 *  not something a program can see: it sees what was signed. */
const NOT_SELF = /\b(other than|not|independent of|apart from)\s+(its|the|their)?\s*(builders?|authors?|owners?)\b|\b(built|wrote) (none|nothing) of it\b/gi;
const SELF = /\b(builders?|authors?|implementers?|me|myself|my own|self[- ]?(review|check)\w*|(the same|this) (agent|session)|(agent|session|one) that (built|wrote|made) it|(its|the) owner|nobody|no one|none)\b/i;
const OTHER = /\b(second|another|other|separate|different|independent)\s+(agent|session|person|reviewer|model|sub-?agent)\b|\bsub-?agent\b|\bthe user\b|\ba person\b|\b(comparison|compared|program|script)\b/i;
export function review(s, owner = '') {
  if (empty(s)) return { commit: null, by: null, self: false, other: false };
  const commit = ticked(s).find((x) => /^[0-9a-f]{7,40}$/.test(x)) ?? null, raw = /\bby\s+([^:;]+?)\s*(?=[:;]|$)/i.exec(s)?.[1] ?? null, by = raw?.replace(/`/g, '').replace(/\s+/g, ' ').trim() || null;
  const mine = [...new Set(ticked(owner).concat(owner.match(/\bsession_\w+/g) ?? []))], same = (a, b) => a.replace(/[`\s]+/g, ' ').trim().toLowerCase() === b.replace(/[`\s]+/g, ' ').trim().toLowerCase();
  const said = (by ?? '').replace(NOT_SELF, (m) => (/built|wrote/.test(m) ? ' ' : ' another agent ')), named = !!by && mine.some((m) => by.toLowerCase().startsWith(m.toLowerCase()) || same(by, m));
  const self = !!by && (SELF.test(said) || named || /^(the )?session\b/i.test(by) || same(by, owner));
  return { commit, by, self, other: !!by && !self && OTHER.test(said) };
}

/** The classes a branch can be in. The last is never given by a program: it stands in the register, on the user's word */
export const BRANCH = { active: 'Active', awaiting: 'Awaiting integration', merged: 'Merged and retained', archive: 'Recovery/archive', abandoned: 'Abandoned, awaiting approval to delete', unknown: 'No class: for the user to say' };
