// The governance checks: that each finds what it is for, lets through what is right, and says what to do. And that the documents, the
// workflows and the template say what the programs go by.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, without types
import { audit, branches, cited, failing, lifecycle } from '../tools/governance/audit.mjs';
// @ts-expect-error a plain script, without types
import { check, overlap, recorded, reviewed } from '../tools/governance/check.mjs';
// @ts-expect-error a plain script, without types
import { POLICY, backlog, changedAfter, covered, differing, queue, recorded as table, standing } from '../tools/governance/facts.mjs';
// @ts-expect-error a plain script, without types
import { BRANCH, HANDOVER, REVIEW_FORM, RISK, classify, commands, empty, filled, review, riskOf, words } from '../tools/governance/policy.mjs';
// @ts-expect-error a plain script, without types
import { holder, parseRegister } from '../.claude/hooks/lib/repo.mjs';

const read = (p: string) => readFileSync(p, 'utf8');
const YES = 'the user, 29 December 2026: a bridge over the creek, without a map release';
const ROWS = { Task: 'a bridge', Status: 'ready for validation', Branch: '`feature/bridge`', Owner: 'a session', Owns: 'none', Interfaces: 'none', 'On main': 'none', Kind: 'new', 'Queue item': 'none: a small feature', Authorisation: YES,
  Tests: 'types and all tests pass; looked at in the browser', 'Stopped at': '`abc1234`', Done: 'the bridge', 'Not done': 'none', Reviewed: '`abc1234`, by second-agent: given the diff and not the conclusions, it found nothing', Defects: 'none known', Decisions: 'none', 'Ready to integrate': 'yes' };
const text = (id: string, rows: Record<string, string | undefined>, h = '###') => `${h} ${id}\n\n| Field | Value |\n|---|---|\n${Object.entries(rows).filter(([, v]) => v !== undefined).map(([k, v]) => `| ${k} | ${v} |`).join('\n')}\n`;
const entry = (id: string, rows: Record<string, string | undefined> = {}) => ({ ...parseRegister(text(id, { ...ROWS, ...rows })).entries[0], file: `docs/workstreams/${id}.md` });

const change = (over: any = {}) => { const e = 'entry' in over ? over.entry : entry('WS-BRIDGE', over.rows); return { branch: 'feature/bridge', files: ['web/src/ui/bridge.ts'], deleted: [], entries: e ? [e] : [], roles: {}, queue: { main: new Map(), here: new Map() }, since: [], known: true, review: { known: true, since: [], docs: [] }, skips: [], register: [], ...over, entry: e }; };
const found = (over?: any, o = { pr: true }) => check(change(over), o).map((x: any) => { expect(x.fix, x.text).toBeTruthy(); return `${x.level} ${x.rule}`; });

describe('how much a change is checked', () => {
  it.each([
    ['docs/KELOWNA.md', 'docs'], ['README.md', 'docs'], ['.github/ISSUE_TEMPLATE/bug.yml', 'docs'], ['tests/golf.test.ts', 'small'], ['cities/kelowna/adapters/buses.ts', 'small'],
    ['cities/kelowna/places/vernon.json', 'data'], ['cities/kelowna/bake/penticton.py', 'data'], ['registry/trails.json', 'data'], ['web/src/ui/app.ts', 'feature'], ['web/src/live/layers.ts', 'feature'],
    ['web/src/engine/ground.ts', 'shared'], ['server/src/main.ts', 'shared'], ['shared/city.ts', 'shared'], ['tools/bake/bake.py', 'shared'], ['package.json', 'shared'], ['something/new.xyz', 'shared'],
    ['cities/kelowna/tiles.env', 'release'], ['render.yaml', 'release'], ['.github/workflows/check.yml', 'release'], ['CLAUDE.md', 'release'], ['docs/WORKTREE-PROTOCOL.md', 'release'], ['.claude/hooks/worktree-guard.mjs', 'release'], ['tools/governance/check.mjs', 'release'], ['Dockerfile', 'release'],
  ])('%s is %s', (f, risk) => expect(riskOf(f)).toBe(risk));
  it('asks nothing by hand for documents, and Boston too for what is shared', () => {
    expect(commands(['docs/KELOWNA.md'])).toEqual([]); expect(commands(['cities/kelowna/adapters/a.ts'])).not.toContain('npm test'); expect(commands(['shared/city.ts'])).toContain('npm test'); expect(commands(['web/src/ui/app.ts'])).toContain('npm run build');
    expect(commands(['cities/kelowna/bake/x.py']).join()).toContain('test_*.py'); expect(classify(['docs/a.md', 'shared/a.ts']).map((c: any) => c.risk)).toEqual(['shared', 'docs']);
  });
  it('is the same in the protocol', () => { const p = read('docs/WORKTREE-PROTOCOL.md'); for (const [k, v] of Object.entries(RISK) as [string, any][]) { const row = p.split('\n').find((l) => l.startsWith(`| ${k} |`)); expect(row, k).toBeTruthy(); expect(/checked by another/.test(row!), k).toBe(v.review); } });
});

describe('a branch that is up for integration', () => {
  it('passes when everything is written down', () => { expect(found()).toEqual([]); expect(found({ files: [] , entry: null })).toEqual([]); });
  it('has a workstream; for a word in a document that is only noted', () => {
    expect(found({ entry: null })).toEqual(['error registered']); expect(found({ entry: null, files: ['docs/KELOWNA.md'] })).toEqual(['warn registered']); expect(found({ entry: null, files: ['CLAUDE.md'] })).toContain('error registered');
    expect(found({ rows: { Interfaces: undefined } })).toEqual(['error registered']);
  });
  it('records the user\'s yes: who, when and to what', () => {
    for (const Authorisation of [undefined, 'none', 'yes', 'authorised', 'WS-OTHER said on 29 December 2026 that this may go ahead', 'the user said that it is fine to go ahead with it']) expect(found({ rows: { Authorisation } }), Authorisation).toEqual(['error authorised']);
    expect(recorded(YES)).toBe(true);
  });
  it('does not take a place in the queue for permission, nor its own word', () => {
    const rows = { 'Queue item': '`Q004`' }, q = (main?: string, here = main) => ({ rows, queue: { main: new Map(main ? [['Q004', main]] : []), here: new Map(here ? [['Q004', here]] : []) } });
    for (const s of ['proposed', 'ready', 'queued', 'blocked']) expect(found(q(s)), s).toEqual(['error authorised']);
    expect(found(q('authorised'))).toEqual([]); expect(found(q('authorised', 'review'))).toEqual([]);
    const at = (b: string) => { const x = q('authorised'); return { ...x, queue: { ...x.queue, branch: new Map([['Q004', b]]) } }; }; expect(found(at('feature/bridge'))).toEqual([]); expect(found(at('feature/other'))).toEqual(['warn authorised']);
    expect(found(q('proposed', 'authorised'))).toEqual(['warn authorised']); expect(found(q())).toEqual(['error authorised']); expect(found({ rows: { 'Queue item': undefined } })).toEqual(['warn authorised']);
  });
  it('has a handover, of the commit that it is', () => {
    for (const k of HANDOVER) expect(found({ rows: { [k]: undefined } }), k).toEqual(['error handover']);
    expect(found({ since: ['web/src/ui/bridge.ts'] })).toEqual(['error handover']); expect(found({ known: false })).toEqual(['error handover']); expect(found({ rows: { 'Ready to integrate': 'no: the look is missing' } })).toEqual(['warn handover']);
    expect(found({ rows: { Done: undefined } }, { pr: false })).toEqual(['warn handover']); // while one still works, a reminder
  });
  it('shows what was tested, and by another where much can go wrong', () => {
    expect(found({ rows: { Tests: undefined } })).toEqual(['error validated']); expect(found({ rows: { Tests: 'none yet' } })).toEqual(['error validated']);
    for (const f of ['shared/city.ts', 'cities/kelowna/places/a.json']) for (const Reviewed of [undefined, 'none yet', 'not reviewed']) expect(found({ files: [f], rows: { Reviewed } }), f).toEqual(['error validated']);
    for (const f of ['web/src/ui/a.ts', 'tests/a.test.ts', 'docs/KELOWNA.md']) expect(found({ files: [f], rows: { Reviewed: undefined } }), f).toEqual([]);
    expect(found({ files: ['docs/KELOWNA.md'], rows: { Tests: undefined } })).toEqual([]);
    expect(found({ rows: { Tests: 'types and all tests pass', Reviewed: undefined } })).toEqual(['warn validated']);
  });
  // The review is of one commit. These are the ways a pull request used to get through with a review that did not cover it.
  describe('with a review that has to cover the code as it is', () => {
    const shared = { files: ['shared/city.ts'] }, after = (since: string[], docs: string[] = []) => ({ ...shared, review: { known: true, since, docs } });
    it('passes with a review by another, of the last commit that changed the code', () => { expect(found(shared)).toEqual([]); expect(found({ ...shared, rows: { Reviewed: '`abc1234`, by user: looked right' } })).toEqual([]); });
    it('fails when the code changed after the commit that was reviewed', () => {
      expect(found(after(['shared/city.ts']))).toEqual(['error reviewed']); expect(check(change(after(['shared/city.ts'])), { pr: true })[0].text).toMatch(/1 file changed after the commit that was reviewed \(`abc1234`\): `shared\/city.ts`/);
      // none of these is "only a document" that may change after a review: the rules, the roles, what carries the rules out, what a program runs
      for (const f of ['CLAUDE.md', 'AGENTS.md', 'docs/WORKTREE-PROTOCOL.md', '.claude/hooks/worktree-guard.mjs', 'tests/a.test.ts', 'web/src/ui/a.ts', 'docs/WORKTREE-REGISTER.md', 'CONTRIBUTING.md', '.github/PULL_REQUEST_TEMPLATE.md', '.github/ISSUE_TEMPLATE/bug.yml', 'docs/run.mjs', 'docs/data.json', 'LICENSE']) expect(words(f), f).toBe(false);
      for (const f of ['docs/KELOWNA.md', 'README.md', 'docs/SEARCH-QUERIES.md', 'docs/WORK-QUEUE.md', 'docs/workstreams/TEMPLATE.md', 'docs/changes/2026-12-29-bridge.md', 'docs/media/a.png', 'cities/kelowna/notes.md']) expect(words(f), f).toBe(false); // a test or a program may read any of them
      for (const f of ['docs/workstreams/WS-BRIDGE.md.mjs', 'x/docs/workstreams/WS-BRIDGE.md', 'docs/workstreams/sub/WS-BRIDGE.md']) expect(words(f), f).toBe(false);
      for (const f of ['docs/workstreams/WS-BRIDGE.md', 'docs/workstreams/WS-OTHER.md']) expect(words(f), f).toBe(true); // where the review is written down
    });
    it('fails for a review of a commit that is not on the branch, or of none', () => {
      expect(found({ ...shared, review: { known: false, since: [], docs: [] } })).toEqual(['error reviewed']);
      for (const Reviewed of ['a second agent read the diff and found nothing', 'by second-agent: read it all, nothing found', 'by second-agent, on abc1234: fine']) expect([...new Set(found({ ...shared, rows: { Reviewed } }))], Reviewed).toEqual(['error reviewed']);
    });
    it('reads the row by its one form, and takes nothing else for a review', () => {
      // every one of these passed, or failed wrongly, when the row was read as free text
      for (const Reviewed of ['`abc1234`, by its builder: nothing found', '`abc1234`, by me: fine', '`abc1234`, by a second agent: nothing found', '`abc1234`, by a third review agent: nothing', '`abc1234`, by a script: npm test passed', '`abc1234`, by Sam: fine', '`abc1234`: read again, nothing found',
        'not yet reviewed by a second agent `abc1234`', '`abc1234`, to be reviewed by second-agent: pending', '`abc1234`, review by second-agent was skipped: the user said go', '`abc1234`, not by second-agent: only the tests', '`abc1234`, by second-agent or user: one of them', '`abc1234`, by second-agent', '`abc1234`, by second-agent:', '`abc1234` by second-agent: no comma',
        '`abc1234`, by second-agents: plural', '`abc1234`, by the second-agent: an article', 'abc1234, by second-agent: no backticks', '`commit` that was read, by second-agent, user, person or program: what came out', '`abc12`, by user: too short to be a commit', 'Pending. `abc1234`, by user: fine', '`abc1234`, by builder: fine', '`' + 'a'.repeat(41) + '`, by user: too long to be a commit'])
        expect(found({ ...shared, rows: { Reviewed } }).filter((x: string) => /^error (reviewed|validated)$/.test(x)), Reviewed).toHaveLength(1); // "not yet …" is no review at all, and fails as that
      for (const who of ['second-agent', 'user', 'person', 'program', 'Second-Agent']) expect(found({ ...shared, rows: { Reviewed: `\`abc1234\`, by ${who}: nothing found` } }), who).toEqual([]);
      expect(review('`ABC1234`, by user: fine')).toEqual({ commit: 'abc1234', by: 'user', form: true }); expect(review('  `abc1234`, by program: the same tiles  ')).toMatchObject({ form: true }); expect(review('`abc1234`, by hand: fine')).toEqual({ commit: 'abc1234', by: null, form: false }); expect(review('none yet')).toEqual({ commit: null, by: null, form: false });
      expect(check(change({ ...shared, rows: { Reviewed: '`abc1234`, by its builder: fine' } }), { pr: true })[0]).toMatchObject({ rule: 'reviewed', level: 'error', text: expect.stringContaining('is not in its form'), fix: expect.stringContaining(REVIEW_FORM) });
    });
    it('lets only the entries change after a review, and says so each time', () => {
      expect(found(after([], ['docs/workstreams/WS-OTHER.md']))).toEqual(['warn reviewed']); expect(check(change(after([], ['docs/workstreams/WS-OTHER.md'])), { pr: true })[0].text).toMatch(/Other workstreams' entries changed after the review[^\n]*`docs\/workstreams\/WS-OTHER.md`/);
      expect(found(after(['shared/city.ts'], ['docs/workstreams/WS-OTHER.md']))).toEqual(['error reviewed']); expect(found(after(['docs/KELOWNA.md'], []))).toEqual(['error reviewed']); // any other document is read again with the rest
    });
    it('holds every class that needs a review to it, and only notes it where none is needed', () => {
      for (const f of ['shared/city.ts', 'cities/kelowna/places/a.json', 'tools/governance/check.mjs', 'server/src/main.ts']) expect(found({ files: [f], rows: { Modifies: `\`${f}\`` }, review: { known: true, since: [f], docs: [] } }), f).toEqual(['error reviewed']);
      expect(found({ review: { known: true, since: ['web/src/ui/bridge.ts'], docs: [] } })).toEqual(['warn reviewed']); expect(found({ files: ['docs/KELOWNA.md'], rows: { Reviewed: 'by its builder' } })).toEqual([]);
      expect(found({ ...after(['shared/city.ts']), rows: { Kind: 'transition' } }).filter((x: string) => x.startsWith('error'))).toEqual([]); expect(found(after(['shared/city.ts']), { pr: false })).toEqual(['warn reviewed']); // while one still works, a reminder
      expect(reviewed(entry('WS-BRIDGE'), { known: true, since: [], docs: [] })).toEqual([]);
    });
  });
  it('tells an answer from none', () => {
    for (const s of [undefined, '', '-', 'none', 'none yet', 'no', 'no: nobody could', 'not run', 'nobody yet', 'no one yet', 'no tests run', 'no review yet', 'unknown']) expect(empty(s), s).toBe(true);
    for (const s of ['No faults found: read by a second agent', 'No failures: 492 passed', 'No tests failed', 'a second agent']) expect(empty(s), s).toBe(false);
  });
  it('does not take the template for an answer', () => {
    const t = parseRegister(read('docs/workstreams/TEMPLATE.md').replace(/^# /, '### ')).entries[0], e = filled({ ...t, f: { ...t.f, branch: '`feature/bridge`', authorisation: YES } }, t);
    expect(e.missing).toEqual(expect.arrayContaining(['Task', 'Owner', 'Owns', 'Interfaces'])); expect(found({ entry: e, files: ['server/src/main.ts'] })).toEqual(expect.arrayContaining(['error registered', 'error handover', 'error validated']));
  });
  it('lets what GitHub\'s Revert button makes through', () => { const branch = 'revert-36-claude/wind-off'; expect(found({ entry: null, branch, reverts: true })).toEqual(['warn registered']); expect(found({ entry: null, branch, reverts: false })).toEqual(['error registered']); });
  it('leaves the files of others alone, unless it was agreed', () => {
    const other = entry('WS-OTHER', { Branch: '`feature/other`', Owns: '`web/src/ui/`' }), e = entry('WS-BRIDGE');
    expect(found({ entry: e, entries: [e, other] })).toEqual(['error ownership']);
    const agreed = entry('WS-BRIDGE', { 'Agreed shared files': '`web/src/ui/bridge.ts` (WS-OTHER, the user, 29 December 2026)' }); expect(found({ entry: agreed, entries: [agreed, other] })).toEqual([]);
    expect(found({ entry: e, entries: [e, { ...other, done: true }] })).toEqual([]); // finished work holds nothing
    const both = entry('WS-BRIDGE', { Owns: '`web/src/ui/bridge.ts`', 'Agreed shared files': '`web/src/ui/bridge.ts`' }); expect(found({ entry: both, entries: [both, other] })).toEqual(['error ownership']);
    expect(overlap('web/src/', 'web/src/ui/a.ts')).toBe(true); expect(overlap('web/src/a.ts', 'web/src/b.ts')).toBe(false);
  });
  it('says so when it changes the rules, and leaves the map to its owner', () => {
    expect(found({ files: ['CLAUDE.md'] })).toEqual(['error shared rules']); expect(found({ files: ['CLAUDE.md'], rows: { Modifies: '`CLAUDE.md`' } })).toEqual([]);
    const map = { files: ['cities/kelowna/tiles.env'] }; expect(found(map)).toEqual(['error map release']); expect(found({ ...map, roles: { tiles: 'WS-OTHER' } })).toEqual(['error map release']); expect(found({ ...map, roles: { tiles: 'WS-BRIDGE' } })).toEqual([]);
  });
  it('keeps the conventions', () => {
    expect(found({ register: ['WS-BRIDGE'] })).toEqual(['error conventions']); expect(found({ files: ['docs/workstreams/WS-OTHER.md'] })).toEqual(['warn conventions']); expect(found({ deleted: ['tests/golf.test.ts'] })).toEqual(['warn conventions']); expect(found({ skips: ['tests/golf.test.ts'] })).toEqual(['warn conventions']);
  });
  it('does not let a branch call itself work from before the register', () => { expect(found({ entry: { ...entry('WS-BRIDGE', { Kind: 'new' }), claims: true } })).toEqual(['error registered']); });
  it('is only noted for work from before the register', () => { expect(found({ rows: { Kind: 'transition', Authorisation: undefined, 'Stopped at': undefined, Tests: undefined, Reviewed: undefined }, files: ['shared/a.ts'] }).filter((x: string) => x.startsWith('error'))).toEqual([]); });
});

const branch = (name: string, over: any = {}) => ({ name, sha: 'abc1234567', date: '2026-12-25', related: true, ahead: 0, behind: 3, onMain: true, fresh: false, docsOnly: false, ...over });
const hidden = { related: null, ahead: null, behind: null, onMain: null }; // what a shallow clone leaves of a branch
const out = { onMain: false, ahead: 2 };
const world = (over: any = {}) => ({
  branches: [branch('feature/bridge')], entries: [entry('WS-BRIDGE', { Status: 'complete', 'On main': 'all of it (pull request 7)' })], roles: {}, heads: new Set(['feature/bridge']), standing: [], recorded: new Map(), claims: [], queue: [], tree: ['web/src/ui/bridge.ts'], trees: new Map(),
  pulls: [{ number: 7, state: 'closed', draft: false, merged: true, sha: 'fed9876543', at: '2026-12-26T00:00:00Z', head: 'feature/bridge', labels: [] }], issues: [], backlog: new Map(), shallow: false, release: { file: 'm-1.tar', version: '1', sum: true, live: '1', onTiles: true, told: true },
  policy: [['CLAUDE.md', 'hold, merge-approved']], mainApproves: true, workflow: 'active', rulesets: { main: [{ type: 'deletion' }] }, protection: { main: [{ type: 'deletion' }] }, ...over,
});
const finds = (over?: any) => audit(world(over)).findings.filter((x: any) => x.kind !== 'verified').map((x: any) => `${x.kind} ${x.area}`);

describe('the audit', () => {
  it('finds nothing where everything is in step, and says what it verified', () => { expect(finds()).toEqual([]); expect(new Set(audit(world()).findings.map((x: any) => x.kind))).toEqual(new Set(['verified'])); });
  it('holds the workstreams against the branches', () => {
    const e = (rows: any) => [entry('WS-BRIDGE', rows)];
    expect(finds({ entries: e({ Status: 'active', 'On main': 'none' }) })).toEqual(['stale workstreams', 'decision workstreams']);
    expect(finds({ branches: [], heads: new Set() })).toEqual(['stale workstreams']); expect(finds({ branches: [], heads: new Set(), entries: e({ 'On main': 'all' }) })).toEqual(['conflict workstreams']);
    for (const heads of [null, new Set(['feature/bridge'])]) expect(finds({ branches: [], heads })).toEqual(['unknown workstreams']); // not fetched is not gone
    const row = new Map([['tiles', { class: BRANCH.archive, why: 'maps' }]]); expect(finds({ recorded: row })).toEqual(['stale branches']); expect(finds({ recorded: row, heads: new Set(['feature/bridge', 'tiles']) })).toEqual(['unknown branches']);
    expect(finds({ branches: [branch('feature/bridge', out)] })).toEqual(['conflict workstreams', 'decision branches']);
    expect(finds({ standing: [{ branch: 'feature/bridge', sha: 'def4567' }] })).toEqual(['stale workstreams']); expect(finds({ standing: [{ branch: 'feature/bridge', sha: 'abc1234' }] })).toEqual([]);
  });
  it('finds two owners, two workstreams on a branch, and a role that outlived its task', () => {
    const at = [branch('a', out), branch('b', out)], two = [entry('WS-A', { Branch: '`a`', Owns: '`web/`' }), entry('WS-B', { Branch: '`b`', Owns: '`web/src/ui/bridge.ts`' })];
    expect(finds({ branches: at, entries: two })).toEqual(['conflict ownership']); expect(finds({ claims: [['WS-A', 'a'], ['WS-B', 'a']] })).toEqual(['conflict ownership']); expect(finds({ claims: [['WS-A', 'a'], ['WS-A', 'a']] })).toEqual([]);
    expect(finds({ branches: at, entries: [entry('WS-A', { Branch: '`a`', Owns: '`gone.ts`' })] })).toContain('stale ownership'); expect(finds({ roles: { tiles: 'WS-BRIDGE' } })).toEqual(['decision ownership']);
  });
  it('holds the entries against the pull requests', () => {
    expect(finds({ pulls: [] })).toEqual(['conflict pull requests']); expect(finds({ pulls: null })).toEqual(['unknown pull requests']); // what cannot be looked up is not called verified
    expect(finds({ pulls: [...world().pulls, { number: 8, state: 'open', draft: false, merged: false, head: 'stray', labels: [] }] })).toEqual(['missing pull requests', 'decision pull requests']);
    expect(cited('pull requests 23, 25 and 26')).toEqual([23, 25, 26]); expect(cited('the cards (pull request 27), the role (31)')).toEqual([27]); expect(cited('pull requests 32 (sharper) and 34 (smoother)')).toEqual([32, 34]);
  });
  const q = (o: any) => [{ id: 'Q001', mode: 'implementation', state: 'complete', authorisation: 'x; branch `feature/bridge`', waits: 'nothing', issues: [], result: 'a bridge', ...o }];
  it('holds the queue against the workstreams, main and the issues', () => {
    expect(finds({ queue: q({}) })).toEqual([]); expect(finds({ queue: q({ waits: 'the user\'s merge' }) })).toEqual(['stale work queue']); expect(finds({ queue: q({ waits: undefined }) })).toEqual(['stale work queue']); expect(finds({ queue: q({ result: null }) })).toEqual(['missing work queue']);
    expect(finds({ queue: q({ state: 'review' }) })).toEqual(['stale work queue']); expect(finds({ queue: q({ state: 'in_progress', authorisation: 'branch `nowhere`' }) })).toEqual(['missing work queue']);
    expect(finds({ queue: q({ issues: [9] }), issues: [{ number: 9, state: 'open', title: 'Q001: a bridge' }] })).toEqual(['conflict work queue']); expect(finds({ queue: q({ issues: [9] }), issues: null })).toEqual(['unknown work queue']); expect(finds({ queue: q({ issues: [9] }), issues: [] })).toEqual(['conflict work queue']);
    expect(finds({ queue: q({}), branches: [branch('feature/bridge', out)] })).toContain('conflict work queue');
  });
  it('lets an issue follow what its title names: a backlog item outlives the queue item that assessed it', () => {
    const at = (state: string, item: string) => ({ queue: q({ issues: [9, 11] }), issues: [{ number: 9, state: 'closed', title: 'Q001: a bridge' }, { number: 11, state, title: 'MAP-050: freshness' }], backlog: new Map([['MAP-050', item]]) });
    expect(finds(at('open', 'in_progress'))).toEqual([]); expect(finds(at('closed', 'complete'))).toEqual([]); expect(finds(at('closed', 'in_progress'))).toEqual(['conflict work queue']); expect(finds(at('open', 'complete'))).toEqual(['conflict work queue']);
    const cite = (title: string, o: any = {}) => finds({ queue: [...q({ issues: [9] }), { ...q({})[0], id: 'Q007', state: 'review', authorisation: 'x', issues: [] }], issues: [{ number: 9, state: 'closed', title }], backlog: new Map([['MAP-050', 'in_progress']]), ...o }).filter((x: string) => !x.startsWith('missing'));
    expect(cite('Q001: a bridge')).toEqual([]); expect(cite('Q007: another')).toEqual(['conflict work queue']); expect(cite('[MAP-050] freshness')).toEqual(['conflict work queue']); expect(cite('map-050: freshness')).toEqual(['conflict work queue']); expect(cite('MAP-999: nothing')).toEqual(['unknown work queue']); expect(cite('Q999: nothing')).toEqual(['unknown work queue']);
    expect(queue('\n## The queue\n\n| Q002 | w | MAP-049 | assessment | complete | yes | nothing |\n\n## Items\n\n### Q002\n\n| Issue | [#10](https://github.com/o/r/issues/10) (MAP-049), [#11](https://github.com/o/r/issues/11) |\n')[0]).toMatchObject({ id: 'Q002', issues: [10, 11] });
    expect(backlog('| [MAP-050](#map-050--x) | Freshness | P0 | M | autonomous | in_progress |\n| Priority and effort | P0, M |').get('MAP-050')).toBe('in_progress'); expect(backlog(read('docs/PRODUCT-BACKLOG.md')).size).toBeGreaterThan(50);
  });
  // Merged, verified and accepted are three things. None is read into another, and no program sets the last.
  it('keeps merged apart from accepted: what is on main waits for the user, and is never called complete', () => {
    const open = { entries: [entry('WS-BRIDGE', { Status: 'ready for validation', 'On main': 'all of it (pull request 7)', 'Next action': 'the user accepts it' })] }, kinds = (o: any) => finds({ ...open, ...o }).filter((x: string) => x.endsWith('work queue'));
    expect(kinds({ queue: q({ state: 'review' }) })).toEqual(['stale work queue']); // merged, and the row does not say so
    expect(kinds({ queue: q({ state: 'merged', waits: 'the user\'s acceptance' }) })).toEqual(['decision work queue']); // in step, and the user's to accept
    expect(kinds({ queue: q({ state: 'merged' }), branches: [branch('feature/bridge', out)], pulls: [] })).toContain('conflict work queue'); // said to be merged, and is not
    // its own entry brought up to date on the branch after the merge, or the branch moved up to main: merged all the same
    expect(kinds({ queue: q({ state: 'merged' }), branches: [branch('feature/bridge', { ...out, docsOnly: true, entryOnly: true })] })).toEqual(['decision work queue']); { const more = { queue: q({ state: 'merged' }), branches: [branch('feature/bridge', { ...out, docsOnly: true })] }; // merged once, and a document that is no entry on the branch since: is the item in what merged? Not told, and not guessed
      expect(lifecycle(world(more))[0]).toMatchObject({ merged: null, stage: 'unknown' }); expect(kinds(more)).toEqual(['decision work queue']); expect(audit(world(more)).findings.find((x: any) => x.kind === 'decision' && x.area === 'work queue').text).toMatch(/1 item whose branch was merged once and has work since[^\n]*Q001/); for (const state of ['authorised', 'in_progress']) expect(lifecycle(world({ ...more, queue: q({ state }) }))[0].stage, state).toBe('unknown'); expect(kinds({ ...more, pulls: [] })).toContain('conflict work queue'); } // with no pull request ever merged, it is plainly not on main
    for (const state of ['review', 'in_progress', 'authorised']) expect(lifecycle(world({ queue: q({ state }), branches: [branch('feature/bridge', { onMain: true, ahead: 2 })], pulls: [] }))[0], state).toMatchObject({ merged: null, stage: 'unknown' }); // merging it would change nothing, and nothing brought it: that is not "merged"
    for (const b of [{ ...out, docsOnly: true, entryOnly: true }, { fresh: true }]) { const blind = { queue: q({ state: 'merged' }), branches: [branch('feature/bridge', b)], pulls: null }; expect(kinds(blind)).not.toContain('conflict work queue'); expect(lifecycle(world(blind))[0].merged).toBeNull(); } // without the pull requests it cannot be told, and is not guessed expect(kinds({ queue: q({ state: 'merged' }), branches: [branch('feature/bridge', { fresh: true })] })).toEqual(['decision work queue']);
    expect(kinds({ queue: q({ state: 'merged' }), branches: [branch('feature/bridge', { fresh: true })], pulls: [] })).toContain('conflict work queue'); // made from main, and no pull request ever brought it there
    expect(failing([{ kind: 'unknown' }])).toBe(true); expect(failing([{ kind: 'conflict' }])).toBe(true); expect(failing([{ kind: 'stale' }, { kind: 'decision' }, { kind: 'missing' }, { kind: 'verified' }])).toBe(false);
    const life = (o: any, w: any = {}) => lifecycle(world({ ...open, queue: q(o), ...w }))[0];
    expect(life({ state: 'merged' })).toMatchObject({ reported: 'merged', merged: true, pull: 7, commit: 'fed9876543', accepted: false, stage: 'merged, awaiting acceptance' });
    expect(life({ state: 'review' })).toMatchObject({ merged: true, accepted: false, stage: 'merged, awaiting acceptance' }); expect(life({ state: 'complete' })).toMatchObject({ accepted: true, stage: 'accepted' });
    expect(life({ state: 'review' }, { branches: [branch('feature/bridge', out)], pulls: [] })).toMatchObject({ merged: false, accepted: false, stage: 'review' }); expect(life({ state: 'merged' }, { branches: [branch('feature/bridge', hidden)], pulls: [] })).toMatchObject({ merged: null, stage: 'unknown' });
    for (const tool of ['tools/governance.mjs', 'tools/governance/audit.mjs', 'tools/governance/check.mjs', 'tools/governance/facts.mjs']) expect(read(tool), tool).not.toMatch(/writeFile|appendFile|\brmSync\b|unlink/); // it reports, and marks nothing
  });
  it('says what was verified, and never more than the entry and its branch show', () => {
    const v = (checked: any) => lifecycle(world({ entries: [{ ...entry('WS-BRIDGE'), checked }], queue: q({ state: 'merged' }) }))[0].verified;
    const ok = { tests: true, reviewed: true, commit: 'abc1234', form: true, on: true, covers: true };
    expect(v(ok)).toEqual({ tests: true, review: 'covers the code (abc1234)' }); expect(v({ ...ok, covers: false }).review).toMatch(/code changed after it/); expect(v({ ...ok, on: false, covers: false }).review).toBe('of abc1234, which is not on its branch'); expect(v({ ...ok, on: null, covers: null }).review).toBe('could not be looked up'); expect(v({ ...ok, form: false }).review).toMatch(/does not say who read it/);
    expect(v({ tests: false, reviewed: false, commit: null, form: false, covers: false })).toEqual({ tests: false, review: 'none recorded' }); expect(v({ tests: true, reviewed: true, commit: null, form: false, covers: false }).review).toBe('names no commit');
    expect(lifecycle(world({ entries: [], queue: q({ state: 'merged' }) }))[0].verified).toBeNull();
  });
  it('finds a workstream that still waits for a merge that has happened', () => {
    const e = (next: string, main = 'none') => ({ entries: [entry('WS-BRIDGE', { Status: 'ready for validation', 'On main': main, 'Next action': next })] });
    expect(finds(e('the user merges pull request 7, or says what is to change'))).toEqual(['stale workstreams', 'decision workstreams', 'stale workstreams']);
    expect(audit(world(e('the user merges pull request 7'))).findings.map((x: any) => x.text).join()).toMatch(/still gives the merge of pull request 7 as its next action. It was merged, as `fed9876`/);
    expect(finds(e('the user accepts it, or says what is to change', 'all of it (pull request 7), merged as `fed9876`'))).toEqual(['decision workstreams']); // merged, and still open until they accept it
    expect(finds({ ...e('the user merges pull request 7'), branches: [branch('feature/bridge', out)], pulls: [{ number: 7, state: 'open', draft: false, merged: false, head: 'feature/bridge', labels: ['hold'] }] })).not.toContain('stale workstreams'); // not merged yet: nothing is out of date
  });
  it('gives what a shallow clone hides as unknown, and builds nothing on it', () => {
    const w = { shallow: true, branches: [branch('feature/bridge', hidden)] };
    expect(finds(w)).toEqual(['unknown branches']); expect(finds({ ...w, entries: [entry('WS-BRIDGE', { Status: 'active', 'On main': 'none', 'Stopped at': undefined })] })).toEqual(['unknown branches']);
    const told = (o: any) => audit(world(o)).findings.filter((x: any) => x.kind === 'verified').map((x: any) => x.area); for (const a of ['handovers', 'workstreams', 'work queue']) { expect(told({}), a).toContain(a); expect(told(w), a).not.toContain(a); } // it cannot vouch for a handover it cannot see
    expect(finds({ ...w, queue: q({}) })).toEqual(['unknown branches']); expect(finds({ ...w, queue: q({ state: 'merged' }) })).toEqual(['unknown branches']); // neither "not on main" nor "on main"
    expect(branches(world(w))[0]).toMatchObject({ shallow: true, class: BRANCH.unknown, candidate: false, work: false });
    // its entry may be an old copy from its branch: nothing is built on what that says of status or of files
    const old = [entry('WS-BRIDGE', { Status: 'active', Owns: '`web/`' }), entry('WS-OTHER', { Branch: '`feature/other`', Status: 'active', Owns: '`web/src/ui/bridge.ts`' })], two = [branch('feature/bridge', hidden), branch('feature/other', out)];
    expect(finds({ shallow: true, branches: two, entries: old, queue: q({}) })).toEqual(['unknown branches']); expect(finds({ branches: [branch('feature/bridge', out), two[1]], entries: old, queue: q({}) })).toEqual(expect.arrayContaining(['conflict ownership', 'stale work queue']));
    expect(finds({ shallow: true, branches: [branch('feature/bridge')] })).toEqual([]); // a branch whose newest commit is on main is on main, there too
  });
  it('finds a map that is not there, and a site that shows another', () => {
    const r = world().release; expect(finds({ release: { ...r, onTiles: false } })).toEqual(['conflict release']); expect(finds({ release: { ...r, sum: false } })).toEqual(['conflict release']); expect(finds({ release: { ...r, live: '0' } })).toEqual(['stale release']); expect(finds({ release: { ...r, live: null, onTiles: null } })).toEqual(['unknown release', 'unknown release']);
  });
  it('holds the documents against the automation, and GitHub\'s protection against what it should be', () => {
    expect(finds({ policy: [['CLAUDE.md', 'a ready one merges by itself']] })).toEqual(['conflict merge policy']); expect(finds({ policy: [['CLAUDE.md', 'the threshold is merge-approved']] })).toEqual(['conflict merge policy']); expect(finds({ mainApproves: false })).toEqual(['decision merge policy']); expect(finds({ workflow: 'disabled_manually' })).toEqual(['conflict merge policy']); expect(finds({ workflow: null })).toEqual(['unknown merge policy']);
    expect(finds({ protection: { main: [] } })).toEqual(['decision protection of main']); expect(finds({ protection: { main: null } })).toEqual(['unknown protection of main']);
    const pr = (n: number) => [{ type: 'pull_request', parameters: { required_approving_review_count: n } }]; expect(finds({ rulesets: { main: pr(0) }, protection: { main: pr(0) } })).toEqual([]); expect(finds({ rulesets: { main: pr(0) }, protection: { main: pr(1) } })).toEqual(['conflict protection of main']);
    // a branch that lacks some of main may not merge: what is asked for, and what is found when GitHub does not ask for it
    const strict = (on: boolean) => [{ type: 'required_status_checks', parameters: { strict_required_status_checks_policy: on, required_status_checks: [{ context: 'passed' }] } }]; expect(finds({ rulesets: { main: strict(true) }, protection: { main: strict(true) } })).toEqual([]); expect(finds({ rulesets: { main: strict(true) }, protection: { main: strict(false) } })).toEqual(['conflict protection of main']);
    const want = [{ type: 'deletion' }, { type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'passed' }] } }]; expect(finds({ rulesets: { main: want } })).toEqual(['conflict protection of main']);
    expect(finds({ rulesets: { main: want }, protection: { main: [want[0], { type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'old' }] } }] } })).toEqual(['conflict protection of main']);
  });
});

describe('the class of a branch', () => {
  const cls = (b: any, rows?: any, over: any = {}) => branches(world({ branches: [branch('feature/bridge', b)], entries: rows ? [entry('WS-BRIDGE', rows)] : [], pulls: [], ...over }))[0];
  it('comes from what is so', () => {
    expect(cls({}).class).toBe(BRANCH.merged); expect(cls(out, { Status: 'active', 'Ready to integrate': 'no: not finished' }).class).toBe(BRANCH.active); expect(cls(out, { Status: 'checkpointed, paused', 'Ready to integrate': undefined }).class).toBe(BRANCH.active);
    expect(cls(out, { Status: 'ready for validation' }).class).toBe(BRANCH.awaiting); expect(cls({ fresh: true }, { Status: 'active' }).class).toBe(BRANCH.active);
  });
  it('is a question where nobody has said, however old the branch', () => {
    for (const b of [cls(out), cls({ ...out, date: '2020-01-01' }), cls({ related: false, onMain: false, ahead: null }), cls(out, { Status: 'complete' })]) { expect(b.class).toBe(BRANCH.unknown); expect(b.ask).toBeTruthy(); }
    expect(cls({ related: null, onMain: false }).shallow).toBe(true); // what a shallow clone hides is not guessed
  });
  it('is proposed for deletion only where nothing speaks against it, and by no program deleted', () => {
    const may = (b: any, rows?: any, over: any = {}) => cls(b, rows, over).candidate;
    expect(may({})).toBe(true); expect(may({}, { Status: 'complete' })).toBe(true);
    expect(may(out, { Status: 'active' })).toBe(false); expect(cls(out, { Status: 'active' }).work).toBe(true); expect(may(out)).toBe(false); expect(may({ ...out, docsOnly: true }, { Status: 'complete' })).toBe(false); // work that main lacks
    expect(may({}, { Status: 'ready for validation' })).toBe(false); expect(may({ related: false, onMain: false, ahead: null })).toBe(false); expect(may(hidden)).toBe(false); expect(may({}, undefined, { pulls: null })).toBe(false); // unfinished, unexplained, hidden, or not looked up
    const kept = new Map([['feature/bridge', { class: BRANCH.merged, why: 'the user said to keep it' }]]); expect(may(hidden, undefined, { recorded: kept })).toBe(false); expect(may(out, undefined, { recorded: kept })).toBe(false); // whatever the register calls it
    expect(may({}, undefined, { shallow: true })).toBe(false); // a shallow clone proposes nothing: it cannot tell a branch on main from one made from it
    expect(may({ ahead: 1 })).toBe(false); // joined in another shape: what it once held may be nowhere else
    expect(may({ fresh: true }, undefined, { pulls: [] })).toBe(false); expect(cls({ fresh: true }, undefined, { pulls: [] }).why).toMatch(/may be a session that has not begun/); expect(may({ fresh: true })).toBe(false); expect(may({ fresh: true }, undefined, { pulls: world().pulls })).toBe(true); // on main itself: only a merged pull request tells it from a session not begun
    expect(cls({ fresh: true }, { Status: 'active' }, { pulls: world().pulls }).class).toBe(BRANCH.merged); expect(() => branches(world({ recorded: new Map([['feature/bridge', { class: undefined, why: undefined }]]) }))).not.toThrow();
    expect(may({}, undefined, { pulls: [{ number: 8, state: 'open', draft: true, merged: false, head: 'feature/bridge', labels: [] }] })).toBe(false); expect(may({}, undefined, { recorded: new Map([['feature/bridge', { class: BRANCH.archive, why: 'kept' }]]) })).toBe(false);
    for (const f of ['tools/governance.mjs', ...readdirSync('tools/governance').map((x) => `tools/governance/${x}`)]) expect(read(f), f).not.toMatch(/--delete|branch['", ]+-[dD]\b|push['", ]+.*:refs|update-ref|method: 'DELETE'|-X', 'DELETE/);
  });
  it('is "abandoned" on the user\'s word only', () => {
    expect(cls(out, undefined, { recorded: new Map([['feature/bridge', { class: BRANCH.abandoned, why: 'the user, 29 December 2026' }]]) }).class).toBe(BRANCH.abandoned);
    expect(read('tools/governance/audit.mjs').match(/as\('abandoned'/g)).toHaveLength(1); expect(cls(out, { Status: 'abandoned' }).ask).toMatch(/may it be deleted/);
  });
});

describe('what the programs go by', () => {
  const register = read('docs/WORKTREE-REGISTER.md'), protocol = read('docs/WORKTREE-PROTOCOL.md');
  it('is in the documents as they are', () => {
    expect(standing(register).length).toBeGreaterThan(5); expect([...table(register).keys()]).toContain('tiles'); for (const { class: c } of table(register).values()) expect(Object.values(BRANCH)).toContain(c);
    const items = queue(read('docs/WORK-QUEUE.md')); expect(items.length).toBeGreaterThan(15); expect(items.find((q: any) => q.id === 'Q001')).toMatchObject({ state: 'complete', issues: [9] }); expect(items.find((q: any) => q.id === 'Q002').issues).toEqual([10, 11, 12]); for (const x of items) expect(x.waits, x.id).toBeTruthy();
    for (const c of Object.values(BRANCH).slice(0, 5)) expect(protocol).toContain(`| ${c} |`);
  });
  it('gives a role only to the workstream that its row begins with', () => {
    expect(holder('`WS-BRIDGE`, for the release of 26 December')).toBe('WS-BRIDGE'); expect(holder('nobody, since 30 December 2026. `WS-HAIRLINES` had it last, live with the map `ec19c44a2e`')).toBeNull(); expect(holder('`ec19c44a2e`')).toBeNull(); expect(holder('not designated')).toBeNull(); expect(holder(undefined)).toBeNull();
    expect(parseRegister(register).roles).toEqual({ integration: null, tiles: 'WS-BRIDGE' }); // as the register stands: for one release. Who is given one is named here too
    const roles = (who: string) => parseRegister(`## Roles\n\n| Role | Who |\n|---|---|\n| Integration owner | ${who} |\n| Map-release owner | ${who} |\n`).roles; expect(roles('`WS-BRIDGE`')).toEqual({ integration: 'WS-BRIDGE', tiles: 'WS-BRIDGE' }); expect(roles('nobody; `WS-BRIDGE` had it')).toEqual({ integration: null, tiles: null });
  });
  it('says what a review is bound to, and keeps merged, verified and accepted apart, in the documents too', () => {
    expect(protocol).toMatch(/A review counts for the commit that was read, and for nothing after it \[check\]/); expect(protocol).toMatch(/Merged, verified and accepted are three things/); expect(protocol).toContain(REVIEW_FORM); const row = /\| Reviewed \| ([^\n]*) \|/.exec(read('docs/workstreams/TEMPLATE.md'))![1], example = '`abc1234`, by second-agent: what came out'; expect(row).toContain(example); expect(review(example).form).toBe(true); expect(review(row).form).toBe(false); // the template, left as it is, is no review
    const states = read('docs/WORK-QUEUE.md'); expect(states).toContain('in_progress → review → merged → complete'); expect(states).toMatch(/\| `merged` \|[^\n]*\*\*Not accepted\*\*/); expect(states).toMatch(/No agent sets `complete` from a merge/);
    const ready = read('docs/RELEASE-READINESS.md'); for (const l of ['The checks passed', 'Verified', 'Seen working', 'Accepted']) expect(ready).toContain(`. ${l} |`); expect(ready).toMatch(/"CI passed" is never written as "tested"/);
  });
  it('is one merge policy, everywhere', () => {
    for (const p of [...POLICY, '.github/workflows/auto-merge.yml', '.github/auto-merge.mjs', 'docs/WORKTREE-REGISTER.md']) { expect(read(p), p).toContain('merge-approved'); expect(read(p), p).not.toMatch(/ready (one|pull request)( is merged)? by itself|that is ready is merged by itself/); }
  });
  it('gives the pull request with the work, and never the merge, everywhere', () => {
    for (const p of ['CLAUDE.md', 'AGENTS.md', 'CONTRIBUTING.md', 'docs/WORKTREE-PROTOCOL.md', '.claude/skills/living-ok-build/SKILL.md']) { expect(read(p), p).toMatch(/yes to the work[\s\S]{0,20}covers|covered by the yes to the work/); expect(read(p), p).not.toMatch(/[Tt]hree (separate )?yeses|Open a pull request only (when|if) the user|Open a pull request(, take one| to `main`, take one)|covers\s+(its pull request,?\s+and\s+)?(its|the) merge/); expect(read(p), p).toMatch(/`hold`/); }
    for (const p of ['CLAUDE.md', 'docs/WORKTREE-PROTOCOL.md']) expect(read(p), p).toMatch(/`merge-approved` is on it already/);
    expect(protocol).toContain('| the merge |'); expect(read('CLAUDE.md')).toMatch(/It is\s+no yes to the merge/);
  });
  it('is in the template, which is itself complete', () => {
    const t = parseRegister(read('docs/workstreams/TEMPLATE.md').replace(/^# /, '### ')).entries[0]; for (const k of [...HANDOVER, 'Authorisation', 'Queue item', 'Reviewed', 'Tests', 'Next action']) expect(t.f, k).toHaveProperty(k.toLowerCase()); expect(t.missing).toEqual([]);
  });
  it('is in workflows that GitHub can read: in a command on one line, ": " and " #" end it', () => {
    for (const f of readdirSync('.github/workflows')) for (const l of read(`.github/workflows/${f}`).split('\n')) { const v = /^\s*(?:- )?(?:run|name): (?!["'|>])(.*)$/.exec(l)?.[1]; if (v) expect(v, `${f}: ${l.trim()}`).not.toMatch(/: |:$/); }
  });
  it('is checked on every pull request, and all checks meet in the one that protection asks for', () => {
    const yml = read('.github/workflows/check.yml'), jobs = [...yml.split('\njobs:\n')[1]!.matchAll(/^ {2}([\w-]+):$/gm)].map((m) => m[1]);
    expect(yml).toContain('node tools/governance.mjs check $AS --branch "$BRANCH"'); expect(yml).toContain("!github.event.pull_request.draft && '--pr'"); expect(yml).toContain("github.event_name == 'workflow_dispatch' && github.ref != 'refs/heads/main'"); expect(/\n {2}passed:[\s\S]*?needs: \[([^\]]+)\]/.exec(yml)![1]!.split(', ').sort()).toEqual(jobs.filter((j) => j !== 'passed').sort());
    const rules = JSON.parse(read('.github/rulesets/main.json')).rules; expect(rules.find((r: any) => r.type === 'required_status_checks').parameters.required_status_checks[0].context).toBe('passed');
    expect(rules.find((r: any) => r.type === 'required_status_checks').parameters.strict_required_status_checks_policy).toBe(true); expect(rules.map((r: any) => r.type)).toEqual(expect.arrayContaining(['deletion', 'non_fast_forward', 'pull_request'])); expect(JSON.parse(read('.github/rulesets/main.json')).bypass_actors).toEqual([]); expect(read('docs/DEPLOY.md')).toMatch(/Require branches to be up to date before merging/);
    // everything is opened under the owner's name, and nobody can approve their own: one required review would stop all merging
    expect(rules.find((r: any) => r.type === 'pull_request').parameters).toMatchObject({ required_approving_review_count: 0, allowed_merge_methods: ['merge'] });
  });
});

describe('in a repository', () => {
  const TOOL = resolve('tools/governance.mjs'); let root: string, work: string, root0: string;
  const env = { ...process.env, GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@example.com', GIT_CONFIG_GLOBAL: '/dev/null', GITHUB_ACTIONS: '' };
  const git = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const put = (p: string, s: string) => { mkdirSync(dirname(join(work, p)), { recursive: true }); writeFileSync(join(work, p), s); };
  const save = (m: string) => { git(work, 'add', '-A'); git(work, 'commit', '-qm', m); return git(work, 'rev-parse', 'HEAD'); };
  const tool = (...a: string[]) => { const r = spawnSync(process.execPath, [TOOL, ...a], { cwd: work, env, encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };
  const mine = (rows: any) => put('docs/workstreams/WS-BRIDGE.md', text('WS-BRIDGE', { ...ROWS, ...rows }, '#'));
  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'governance-')); const hub = join(root, 'stmorris13-YLW/living-okanagan.git'); work = join(root, 'work'); mkdirSync(hub, { recursive: true }); git(hub, 'init', '-q', '--bare', '-b', 'main'); git(root, 'clone', '-q', hub, work); git(work, 'switch', '-q', '-c', 'main');
    put('docs/WORK-QUEUE.md', '# Q\n'); put('docs/WORKTREE-REGISTER.md', '# R\n'); put('shared/a.ts', '1\n'); root0 = save('first'); git(work, 'push', '-q', 'origin', 'main'); git(work, 'fetch', '-q', 'origin'); git(work, 'switch', '-q', '-c', 'feature/bridge');
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  it('a branch goes from failing to passing, and to out of date when it changes again', () => {
    put('shared/a.ts', '2\n'); let built = save('build'); let r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('No workstream has the branch');
    let at = `\`${built.slice(0, 7)}\``; const by = (sha: string, who = 'second-agent') => `\`${sha.slice(0, 7)}\`, by ${who}: nothing found`;
    mine({ 'Stopped at': at, Reviewed: 'none yet' }); save('register'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('nobody but its builder');
    mine({ 'Stopped at': at, Reviewed: 'a second agent read the diff and found nothing' }); save('a review of no commit'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('is not in its form');
    mine({ 'Stopped at': at, Reviewed: by('0123456789abcdef') }); save('a review of a commit that is not here'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('is not on this branch');
    mine({ 'Stopped at': at, Reviewed: by(built, 'its builder') }); save('a review by the builder'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('is not in its form');
    mine({ 'Stopped at': at, Reviewed: by(root0) }); save('a review of what was there before'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toMatch(/1 file changed after the commit that was reviewed[^\n]*`shared\/a.ts`/);
    mine({ 'Stopped at': at, Reviewed: by(built) }); save('hand over'); r = tool('check', '--pr'); expect(r.text).toContain('0 to put right'); expect(r.code).toBe(0); expect(JSON.parse(tool('handover', '--json').text).review).toMatchObject({ commit: built.slice(0, 7), by: 'second-agent', form: true, onBranch: true, changedSince: [], covers: true });
    // taken out again after the review, or moved to where documents are: both change what was reviewed
    put('shared/guard.ts', 'guard\n'); put('tests/x.test.ts', 'it\n'); const guarded = save('with a guard'); mine({ 'Stopped at': `\`${guarded.slice(0, 7)}\``, Reviewed: by(guarded) }); save('reviewed with it'); expect(tool('check', '--pr').code).toBe(0);
    rmSync(join(work, 'shared/guard.ts')); const bare = save('the guard taken out'); mine({ 'Stopped at': `\`${bare.slice(0, 7)}\``, Reviewed: by(guarded) }); save('handed over without it'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toMatch(/FAILS reviewed: 1 file changed after the commit that was reviewed[^\n]*`shared\/guard.ts`/);
    git(work, 'mv', 'tests/x.test.ts', 'docs/x.md'); const moved = save('a test moved among the documents'); mine({ 'Stopped at': `\`${moved.slice(0, 7)}\``, Reviewed: by(bare) }); save('handed over'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toMatch(/FAILS reviewed: 2 files changed after[^\n]*`docs\/x.md`, `tests\/x.test.ts`/);
    mine({ 'Stopped at': `\`${moved.slice(0, 7)}\``, Reviewed: 'none yet', Kind: 'transition' }); save('calls itself transition'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('a branch cannot give itself the easier rules'); expect(r.text).toContain('FAILS validated');
    built = moved; at = `\`${built.slice(0, 7)}\``;
    mine({ 'Stopped at': at, Reviewed: by(built) }); save('reviewed as it is now'); expect(tool('check', '--pr').code).toBe(0);
    put('docs/notes.md', 'a word\n'); built = save('a document, after the review'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toMatch(/FAILS reviewed: 1 file changed after[^\n]*`docs\/notes.md`/); // a document that is no entry is read again too
    at = `\`${built.slice(0, 7)}\``; mine({ 'Stopped at': at, Reviewed: by(built) }); save('reviewed with the document'); expect(tool('check', '--pr').code).toBe(0);
    expect(covered(work, 'refs/remotes/origin/main', built, 'HEAD')).toEqual({ on: true, covers: true }); expect(covered(work, 'refs/remotes/origin/main', bare, 'HEAD')).toEqual({ on: true, covers: false }); expect(covered(work, 'refs/remotes/origin/main', null, 'HEAD')).toEqual({ on: null, covers: false }); expect(covered(work, 'refs/remotes/origin/main', built, null)).toEqual({ on: null, covers: null }); expect(covered(work, 'refs/remotes/origin/main', git(work, 'rev-parse', 'origin/main'), 'HEAD').covers).toBe(false);
    git(work, 'push', '-q', 'origin', 'feature/bridge'); git(work, 'switch', '-q', '--detach', 'origin/main'); expect(tool('check', '--pr', '--branch', 'feature/bridge').code).toBe(0); // as GitHub runs it
    const h = JSON.parse(tool('handover', 'feature/bridge', '--json').text); expect(h).toMatchObject({ workstream: 'WS-BRIDGE', branch: 'feature/bridge', describes: built.slice(0, 7), changedSince: [], risk: ['shared', 'docs'], done: 'the bridge', readyToIntegrate: 'yes' }); expect(h.files).toEqual(['docs/notes.md', 'docs/workstreams/WS-BRIDGE.md', 'docs/x.md', 'shared/a.ts']); expect(h.task.authorisation).toBe(YES);
    git(work, 'switch', '-q', '-c', 'revert-1-thing', 'origin/main'); put('shared/a.ts', '9\n'); save('Revert "A thing"'); expect(tool('check', '--pr').code).toBe(0); put('shared/b.ts', '1\n'); save('New feature'); expect(tool('check', '--pr').code).toBe(1);
    git(work, 'switch', '-q', 'feature/bridge'); put('shared/a.ts', '3\n'); save('one more thing'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('changed after the commit'); expect(r.text).toContain('shared/a.ts');
    // one new commit of code: the handover is out of date, and so is the review. A new handover alone does not bring the review back
    expect(r.text).toMatch(/FAILS reviewed: 1 file changed after the commit that was reviewed/); const more = git(work, 'rev-parse', 'HEAD'); mine({ 'Stopped at': `\`${more.slice(0, 7)}\``, Reviewed: by(built) }); save('hand over again, with the old review');
    r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).not.toContain('FAILS handover'); expect(r.text).toContain('FAILS reviewed'); expect(JSON.parse(tool('handover', '--json').text).review).toMatchObject({ covers: false, changedSince: ['shared/a.ts'] });
    mine({ 'Stopped at': `\`${more.slice(0, 7)}\``, Reviewed: by(more) }); save('reviewed anew'); expect(tool('check', '--pr').code).toBe(0);
    expect(git(work, 'status', '--porcelain')).toBe(''); // it only reads
  });
  // What the check and the acceptance report both go by: the branch's own changes since a commit, however they came
  it('sees what a branch changed after a commit: added, taken out, moved, or brought in by a merge of another branch, and not what main brought', () => {
    const M = 'refs/remotes/origin/main', after = (rev: string) => changedAfter(work, M, rev, 'HEAD').sort();
    git(work, 'switch', '-q', '-c', 'feature/after', 'origin/main'); put('shared/one.ts', '1\n'); put('shared/two.ts', '2\n'); const x = save('two files'); expect(after(x)).toEqual([]);
    git(work, 'switch', '-q', '-c', 'feature/side', 'origin/main'); put('shared/side.ts', '1\n'); save('aside'); git(work, 'switch', '-q', 'feature/after'); git(work, 'merge', '-q', '--no-ff', '-m', 'Merge feature/side', 'feature/side'); expect(after(x)).toEqual(['shared/side.ts']);
    rmSync(join(work, 'shared/two.ts')); git(work, 'mv', 'shared/one.ts', 'docs/one.md'); save('one moved, two gone'); expect(after(x)).toEqual(['docs/one.md', 'shared/one.ts', 'shared/side.ts', 'shared/two.ts']);
    const seed = join(root, 'mover'); git(root, 'clone', '-q', join(root, 'stmorris13-YLW/living-okanagan.git'), seed); const w = work; work = seed; try { put('shared/main-only.ts', '1\n'); save('main moves'); git(seed, 'push', '-q', 'origin', 'HEAD:main'); } finally { work = w; }
    const y = git(work, 'rev-parse', 'HEAD'); git(work, 'fetch', '-q', 'origin'); git(work, 'merge', '-q', '--no-ff', '-m', 'Merge main', 'origin/main'); expect(after(y)).toEqual([]); expect(changedAfter(work, M, 'nowhere', 'HEAD')).toBeNull();
    // main and the branch change the same file in different places: git joins them by itself, and that is no change of the branch's
    const main = (file: string, text: string) => { const w2 = work; work = seed; try { put(file, text); save(`main: ${file}`); git(seed, 'push', '-q', 'origin', 'HEAD:main'); } finally { work = w2; } git(work, 'fetch', '-q', 'origin'); };
    main('shared/long.ts', 'a\nb\nc\nd\ne\nf\ng\n'); git(work, 'merge', '-q', '--no-ff', '-m', 'Merge main', 'origin/main'); put('shared/long.ts', 'A\nb\nc\nd\ne\nf\ng\n'); const z = save('the first line');
    main('shared/long.ts', 'a\nb\nc\nd\ne\nf\nG\n'); git(work, 'merge', '-q', '--no-ff', '-m', 'Merge main', 'origin/main'); expect(after(z)).toEqual([]);
    // a join that keeps the branch's side where main moved on undoes main's work, and is the branch's change
    main('shared/main-only.ts', '2\n'); main('shared/more.ts', '1\n'); git(work, 'merge', '-q', '-s', 'ours', '-m', 'Merge main, keeping ours', 'origin/main'); expect(after(z)).toEqual(['shared/main-only.ts', 'shared/more.ts']);
    // and so is a conflict settled by hand, whichever way
    const k = git(work, 'rev-parse', 'HEAD'); put('shared/long.ts', 'A\nb\nc\nD\ne\nf\nG\n'); const c1 = save('the middle'); expect(after(k)).toEqual(['shared/long.ts']); main('shared/long.ts', 'a\nb\nc\nX\ne\nf\nG\n');
    try { git(work, 'merge', '-q', '--no-ff', '-m', 'Merge main', 'origin/main'); } catch { /* it conflicts */ } git(work, 'checkout', '--ours', 'shared/long.ts'); git(work, 'add', '-A'); git(work, 'commit', '-q', '-m', 'Merge main, ours'); expect(after(c1)).toEqual(['shared/long.ts']);
    // main and the branch both changed a file that git cannot join (here a binary one), and main deleted one the branch changed: whoever settled it chose
    const raw = (file: string, bytes: number[]) => { mkdirSync(dirname(join(work, file)), { recursive: true }); writeFileSync(join(work, file), Buffer.from(bytes)); };
    raw('shared/icon.bin', [0, 1, 2, 0, 255]); put('shared/gone.ts', 'mine\n'); const b0 = save('a picture, and a change to a file'); expect(after(b0)).toEqual([]);
    { const w2 = work; work = seed; try { git(seed, 'pull', '-q', 'origin', 'main'); raw('shared/icon.bin', [0, 9, 9, 0, 255]); put('shared/gone.ts', 'x\n'); save('main: its own'); git(seed, 'push', '-q', 'origin', 'HEAD:main'); } finally { work = w2; } git(work, 'fetch', '-q', 'origin'); }
    try { git(work, 'merge', '-q', '--no-ff', '-m', 'Merge main', 'origin/main'); } catch { /* it conflicts */ } git(work, 'checkout', '--ours', 'shared/icon.bin', 'shared/gone.ts'); git(work, 'add', '-A'); git(work, 'commit', '-q', '-m', 'Merge main, ours'); expect(after(b0)).toEqual(['shared/gone.ts', 'shared/icon.bin']);
    // a submodule that its own settings say to ignore counts all the same, and no answer from git is not "nothing changed"
    const link = (sha: string) => git(work, 'update-index', '--add', '--cacheinfo', `160000,${sha},vendor/lib`); put('.gitmodules', '[submodule "lib"]\n\tpath = vendor/lib\n\turl = ./lib\n\tignore = all\n'); git(work, 'add', '.gitmodules'); link(b0); git(work, 'commit', '-q', '-m', 'a submodule'); const s0 = git(work, 'rev-parse', 'HEAD');
    link(git(work, 'rev-parse', 'HEAD')); git(work, 'commit', '-q', '-m', 'the submodule moved'); expect(after(s0)).toEqual(['vendor/lib']); expect(differing(work, s0, 'HEAD')).toEqual(['vendor/lib']); expect(() => differing(work, 'nowhere', 'HEAD')).toThrow(/nothing can be said/);
    // a .gitattributes of the branch's own does not get to say that a conflict is none
    put('.gitattributes', 'shared/u.ts merge=union\n'); put('shared/u.ts', 'a\nmine\nc\n'); const u0 = save('a file that joins by union');
    { const w2 = work; work = seed; try { git(seed, 'pull', '-q', 'origin', 'main'); put('shared/u.ts', 'a\ntheirs\nc\n'); save('main: the same file'); git(seed, 'push', '-q', 'origin', 'HEAD:main'); } finally { work = w2; } git(work, 'fetch', '-q', 'origin'); }
    git(work, 'merge', '-q', '--no-ff', '-m', 'Merge main, by union', 'origin/main'); expect(after(u0)).toEqual(['shared/u.ts']);
    expect(changedAfter(work, M, git(work, 'rev-parse', 'feature/bridge'), 'HEAD')).toBeNull(); // a commit that is not on this branch: nothing is said of it, least of all "nothing changed"
    expect(covered(work, M, git(work, 'rev-parse', 'feature/bridge'), 'HEAD')).toEqual({ on: false, covers: false }); expect(covered(work, M, 'abcdef1234', 'HEAD')).toEqual({ on: false, covers: false });
    // "transition" is what main says of that workstream, not of whatever sits on a branch that one once had
    main('docs/workstreams/WS-OLD.md', text('WS-OLD', { ...ROWS, Branch: '`feature/taken`', Kind: 'transition', Status: 'active' }, '#')); git(work, 'switch', '-q', '-c', 'feature/taken', 'origin/main');
    put('docs/workstreams/WS-NEW.md', text('WS-NEW', { ...ROWS, Branch: '`feature/taken`', Kind: 'transition', Reviewed: 'none yet', Modifies: '`shared/t.ts`' }, '#')); git(work, 'rm', '-q', 'docs/workstreams/WS-OLD.md'); put('shared/t.ts', '1\n'); save('a new workstream on an old branch');
    const t = tool('check', '--pr'); expect(t.code).toBe(1); expect(t.text).toContain('a branch cannot give itself the easier rules');
    main('docs/workstreams/WS-OLD.md', text('WS-OLD', { ...ROWS, Branch: '`feature/taken`', Kind: 'transition', Status: 'complete' }, '#')); main('docs/workstreams/WS-ELSE.md', text('WS-ELSE', { ...ROWS, Branch: '`feature/else`', Kind: 'transition', Status: 'active' }, '#'));
    git(work, 'switch', '-q', '-c', 'feature/again', 'origin/main'); git(work, 'branch', '-q', '-D', 'feature/taken'); git(work, 'switch', '-q', '-c', 'feature/taken'); put('docs/workstreams/WS-OLD.md', text('WS-OLD', { ...ROWS, Branch: '`feature/taken`', Kind: 'transition', Status: 'active', Reviewed: 'none yet', Modifies: '`shared/t.ts`' }, '#')); put('shared/t.ts', '1\n'); save('a finished workstream, taken up again under its old name');
    const t2 = tool('check', '--pr'); expect(t2.code).toBe(1); expect(t2.text).toContain('a branch cannot give itself the easier rules');
    // and an unfinished one's name is good on its own branch only
    git(work, 'switch', '-q', '-c', 'feature/third', 'origin/main'); put('docs/workstreams/WS-ELSE.md', text('WS-ELSE', { ...ROWS, Branch: '`feature/third`', Kind: 'transition', Status: 'active', Reviewed: 'none yet', Modifies: '`shared/t.ts`' }, '#')); put('shared/t.ts', '1\n'); save('another branch under its name'); expect(tool('check', '--pr').text).toContain('a branch cannot give itself the easier rules');
    git(work, 'switch', '-q', 'feature/bridge');
  });
  // A new cloud container is a shallow clone. Whatever the audit says there has to be so in the whole repository too.
  it('says in a shallow clone nothing that the whole repository does not bear out', () => {
    const hub = join(root, 'stmorris13-YLW/living-okanagan.git'), seed = join(root, 'seed'), env2 = { ...env, GIT_CONFIG_GLOBAL: '/dev/null' }; git(root, 'clone', '-q', hub, seed); const w = work; work = seed;
    try {
      git(seed, 'switch', '-q', '-c', 'feature/old', 'origin/main'); put('shared/old.ts', '1\n'); put('docs/workstreams/WS-OLD.md', text('WS-OLD', { ...ROWS, Branch: '`feature/old`', Status: 'complete', 'On main': 'all of it' }, '#')); save('old work'); git(seed, 'push', '-q', 'origin', 'feature/old');
      git(seed, 'switch', '-q', '-c', 'feature/open', 'origin/main'); put('shared/open.ts', '1\n'); put('docs/workstreams/WS-OPEN.md', text('WS-OPEN', { ...ROWS, Branch: '`feature/open`', Status: 'complete', 'On main': 'none' }, '#')); save('open work'); git(seed, 'push', '-q', 'origin', 'feature/open');
      git(seed, 'switch', '-q', 'main'); git(seed, 'pull', '-q', 'origin', 'main'); git(seed, 'merge', '-q', '--no-ff', '-m', 'Merge feature/old', 'feature/old');
      const row = (id: string, b: string) => `| ${id} | work | MAP-001 | implementation | complete | authorised by the user, 29 December 2026: it; branch \`${b}\` | nothing |`;
      put('docs/WORK-QUEUE.md', `# Q\n\n## The queue\n\n| Queue ID | Work | Backlog | Mode | State | Authorisation | Waits for |\n|---|---|---|---|---|---|---|\n${row('Q001', 'feature/old')}\n${row('Q002', 'feature/open')}\n\n## Items\n\n### Q001\n\n| Result | done |\n\n### Q002\n\n| Result | done |\n`);
      save('the queue'); for (let i = 0; i < 3; i++) { put('docs/later.md', `${i}\n`); save(`later ${i}`); } git(seed, 'push', '-q', 'origin', 'main');
    } finally { work = w; }
    const clone = (name: string, ...how: string[]) => { const d = join(root, name); execFileSync('git', ['clone', '-q', ...how, `file://${hub}`, d], { env: env2, stdio: 'ignore' }); git(d, 'fetch', '-q', 'origin', '+refs/heads/*:refs/remotes/origin/*'); return d; };
    const run = (d: string, ...a: string[]) => spawnSync(process.execPath, [TOOL, ...a, '--offline'], { cwd: d, env, encoding: 'utf8' }), say = (d: string) => (JSON.parse(run(d, 'audit', '--json').stdout) as any[]).filter((x) => !['verified', 'unknown'].includes(x.kind)).map((x) => `${x.kind} ${x.area}: ${x.text}`);
    const full = clone('full'), shallow = clone('shallow', '--depth', '1'); expect(git(shallow, 'rev-parse', '--is-shallow-repository')).toBe('true'); expect(git(full, 'rev-parse', '--is-shallow-repository')).toBe('false');
    const whole = say(full), part = say(shallow);
    expect(whole.join('\n')).toMatch(/conflict work queue: Q002 is complete, but `feature\/open` is not on main/); expect(whole.join('\n')).not.toMatch(/Q001|WS-OLD|feature\/old/); // what is so: one is merged, one is not
    for (const x of part) expect(whole, x).toContain(x); expect(part.join('\n')).not.toMatch(/shares no history|Q001|Q002/); // nothing of its own invention, and no verdict on what it cannot see
    const cls = (d: string) => Object.fromEntries((JSON.parse(run(d, 'branches', '--json').stdout) as any[]).map((b) => [b.name, b.key]));
    expect(cls(full)).toMatchObject({ 'feature/old': 'merged', 'feature/open': 'unknown' }); expect(cls(shallow)).toMatchObject({ 'feature/old': 'unknown', 'feature/open': 'unknown' });
    const hid = (JSON.parse(run(shallow, 'audit', '--json').stdout) as any[]).find((x) => x.kind === 'unknown' && x.area === 'branches'); expect(hid.text).toMatch(/This clone is shallow/); expect(hid.text).toContain('feature/old'); expect(hid.fix).toContain('git fetch --unshallow origin');
    expect(run(shallow, 'audit').stdout).toContain('**This clone is shallow.**'); expect(run(shallow, 'audit', '--strict').status).toBe(1); // what could not be looked up is not a pass
    execFileSync('git', ['fetch', '-q', '--unshallow', 'origin'], { cwd: shallow, env: env2, stdio: 'ignore' }); expect(say(shallow)).toEqual(whole); expect(cls(shallow)).toEqual(cls(full)); // and made whole, it says the same
  });
  it('says what it does not know, and leaves other repositories alone', () => {
    expect(tool('nonsense').code).toBe(2); expect(tool('check', '--branch', 'nowhere').text).toContain('git fetch origin'); const other = join(root, 'other'); mkdirSync(other); git(other, 'init', '-q');
    expect(spawnSync(process.execPath, [TOOL, 'check'], { cwd: other, env, encoding: 'utf8' })).toMatchObject({ status: 0, stdout: expect.stringContaining('not a checkout') });
  });
});
