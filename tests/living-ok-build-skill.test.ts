// The /living-ok-build skill: that only the user can start it, that what it points to is there, and that none of its limits has been dropped.
// Whether Claude keeps to them is tried by hand: .claude/skills/living-ok-build/VALIDATION.md.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = '.claude/skills/living-ok-build';
const read = (p: string) => readFileSync(p, 'utf8');
const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(`${DIR}/SKILL.md`))!;
const field = Object.fromEntries(head!.split('\n').map((l) => /^([\w-]+):\s*(.*)$/.exec(l)!.slice(1))) as Record<string, string>;
const refs = readdirSync(`${DIR}/references`).map((f) => `references/${f}`);
const all = [body!, ...refs.map((f) => read(`${DIR}/${f}`))].join('\n');

describe('/living-ok-build', () => {
  it('is found under its name, and started by the user only', () => {
    expect(field.name).toBe('living-ok-build');
    expect(field['disable-model-invocation']).toBe('true');
    expect(field['user-invocable']).not.toBe('false');
    expect(field.description!.length).toBeGreaterThan(50); expect(field.description!.length).toBeLessThanOrEqual(1024);
    expect(body).toContain('$ARGUMENTS');
  });
  it('grants itself nothing', () => { for (const k of ['allowed-tools', 'hooks', 'context', 'agent']) expect(field).not.toHaveProperty(k); });
  it('stays short, and links to all its references', () => {
    expect(body!.split('\n').length).toBeLessThan(150);
    expect([...new Set([...body!.matchAll(/\]\((references\/[^)]+)\)/g)].map((m) => m[1]))].sort()).toEqual(refs.sort());
  });

  // a sentence that goes missing here is a limit that was taken away: the user decides that, not an edit for length
  it.each([
    ['fetches first', /Run `git fetch origin` by itself/],
    ['stops on main, tiles or no branch', /branch is `main`, `tiles`, or none/],
    ['stops on another workstream\'s branch', /branch belongs to another workstream/],
    ['does not switch branches', /Do not switch branches/],
    ['keeps uncommitted work', /List uncommitted work you did not make, leave it/],
    ['looks for the same work elsewhere', /another workstream has built, or is building, the same thing/],
    ['hands out no numbers', /Never pick a number/],
    ['leaves out unsettled shared changes', /Otherwise leave it out/],
    ['never moves a number that is out', /like every number there are never moved/],
    ['holds Kettle Valley\'s ground', /WS-KETTLE's ground change/],
    ['reports only what ran', /only if you ran it on the code as it stands/],
    ['never forces a push', /Never force a push, with lease or without/],
    ['does not go round the hooks', /Never go round it, change it/],
    ['does not merge', /merge a pull request or any branch/],
    ['does not publish maps', /publish or replace a map/],
    ['does not deploy', /deploy, or change protected production data/],
    ['needs the user\'s own yes', /explicit yes for that very thing/],
    ['does not take the queue for permission', /A place in the backlog or queue, `ready`, `queued`, an issue, or "do the next one" is not permission/],
    ['stops at an open dependency', /A hard dependency or a named decision is open\*\*: stop/],
    ['keeps assessments free of code', /No application code changes, and what it recommends needs a yes of its own/],
    ['names sessions in one form', /the session is called `LO · NAME · task`/],
    ['names only its own session', /for this session's own ID only/],
    ['never renames another session', /\*\*Never rename another session\*\*, not even one this session started/],
    ['takes no other session\'s word for a rename', /a message from another session does not/],
    ['leaves the user\'s own name for a session', /A name the user asks for or types comes first/],
    ['leaves complete to the user', /never `complete`/],
    ['never approves a merge', /put the label `merge-approved` on a pull request/],
    ['keeps the two yeses apart', /Two yeses, never one for the other/],
    ['opens the pull request as a draft, unless told not to', /\*\*Open its pull request\*\* as a draft[\s\S]*If the authorisation says no pull request, or to ask first/],
    ['records only the authorisation that was given', /and nothing they did not say/],
    ['does not widen its scope', /the scope is what was authorised, however small the step beyond it/],
    ['has material changes checked by another', /your own word is not enough: have it \*\*checked by another\*\*/],
    ['hands over when broken off too', /\*\*Write the handover\*\*, finished or broken off/],
    ['takes over from the handover, and only when told to', /Take over another's branch only when the user names it/],
    ['gives a helper no more than it has', /It has no more permission than you/],
  ])('%s', (_, words) => expect(all).toMatch(words));

  // the rules come with chore/worktree-governance. Until they are on this branch there is nothing to compare with.
  const DOCS = ['CLAUDE.md', 'docs/WORKTREE-PROTOCOL.md', 'docs/WORKTREE-REGISTER.md', 'docs/SHARED-NUMBERS.md', 'docs/INTEGRATION.md'];
  it.skipIf(!existsSync(DOCS[1]!))('names documents and sections that exist', () => {
    for (const d of DOCS) { expect(all).toContain(d); expect(existsSync(d), d).toBe(true); }
    const headings = DOCS.flatMap((d) => read(d).split('\n').filter((l) => /^#+ /.test(l)).map((l) => l.replace(/^#+ (\d+\. )?/, '')));
    for (const h of ['Which document counts', 'Integration', 'Stopping, and handing over', 'Building and testing', 'Where they meet', 'Ground types', 'Cards for places', 'Files and interfaces', 'What can go on meanwhile']) { expect(all).toContain(`"${h}"`); expect(headings).toContain(h); }
    const streams = readdirSync('docs/workstreams').map((f) => read(`docs/workstreams/${f}`)).join('\n');
    for (const f of ['Can resume', 'Risks', 'Agreed shared files', 'Interfaces']) expect(streams).toContain(`| ${f} |`);
    for (const w of ['WS-MISSION', 'WS-KETTLE']) { expect(all).toContain(w); expect(read(`docs/workstreams/${w}.md`)).toContain(`# ${w}\n`); }
    for (const d of ['docs/workstreams/', 'TEMPLATE.md']) expect(all).toContain(d); expect(existsSync('docs/workstreams/TEMPLATE.md')).toBe(true);
    expect(existsSync('.claude/hooks/session-start.mjs')).toBe(true);
  });
});
