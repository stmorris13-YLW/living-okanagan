// The governance checks: that each finds what it is for, lets through what is right, and says what to do. And that the documents, the
// workflows and the template say what the programs go by.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, without types
import { audit, branches, cited } from '../tools/governance/audit.mjs';
// @ts-expect-error a plain script, without types
import { check, overlap, recorded } from '../tools/governance/check.mjs';
// @ts-expect-error a plain script, without types
import { POLICY, queue, recorded as table, standing } from '../tools/governance/facts.mjs';
// @ts-expect-error a plain script, without types
import { BRANCH, HANDOVER, RISK, classify, commands, empty, filled, riskOf } from '../tools/governance/policy.mjs';
// @ts-expect-error a plain script, without types
import { parseRegister } from '../.claude/hooks/lib/repo.mjs';

const read = (p: string) => readFileSync(p, 'utf8');
const YES = 'the user, 29 December 2026: a bridge over the creek, without a map release';
const ROWS = { Task: 'a bridge', Status: 'ready for validation', Branch: '`feature/bridge`', Owner: 'a session', Owns: 'none', Interfaces: 'none', 'On main': 'none', Kind: 'new', 'Queue item': 'none: a small feature', Authorisation: YES,
  Tests: 'types and all tests pass; looked at in the browser', 'Stopped at': '`abc1234`', Done: 'the bridge', 'Not done': 'none', Reviewed: 'a second agent read the diff and found nothing', Defects: 'none known', Decisions: 'none', 'Ready to integrate': 'yes' };
const text = (id: string, rows: Record<string, string | undefined>, h = '###') => `${h} ${id}\n\n| Field | Value |\n|---|---|\n${Object.entries(rows).filter(([, v]) => v !== undefined).map(([k, v]) => `| ${k} | ${v} |`).join('\n')}\n`;
const entry = (id: string, rows: Record<string, string | undefined> = {}) => ({ ...parseRegister(text(id, { ...ROWS, ...rows })).entries[0], file: `docs/workstreams/${id}.md` });

const change = (over: any = {}) => { const e = 'entry' in over ? over.entry : entry('WS-BRIDGE', over.rows); return { branch: 'feature/bridge', files: ['web/src/ui/bridge.ts'], deleted: [], entries: e ? [e] : [], roles: {}, queue: { main: new Map(), here: new Map() }, since: [], known: true, skips: [], register: [], ...over, entry: e }; };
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
  it('is only noted for work from before the register', () => { expect(found({ rows: { Kind: 'transition', Authorisation: undefined, 'Stopped at': undefined, Tests: undefined, Reviewed: undefined }, files: ['shared/a.ts'] }).filter((x: string) => x.startsWith('error'))).toEqual([]); });
});

const branch = (name: string, over: any = {}) => ({ name, sha: 'abc1234567', date: '2026-12-25', related: true, ahead: 0, behind: 3, onMain: true, fresh: false, docsOnly: false, ...over });
const out = { onMain: false, ahead: 2 };
const world = (over: any = {}) => ({
  branches: [branch('feature/bridge')], entries: [entry('WS-BRIDGE', { Status: 'complete', 'On main': 'all of it (pull request 7)' })], roles: {}, heads: new Set(['feature/bridge']), standing: [], recorded: new Map(), claims: [], queue: [], tree: ['web/src/ui/bridge.ts'], trees: new Map(),
  pulls: [{ number: 7, state: 'closed', draft: false, merged: true, head: 'feature/bridge', labels: [] }], issues: [], release: { file: 'm-1.tar', version: '1', live: '1', onTiles: true, told: true },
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
  it('holds the queue against the workstreams, main and the issues', () => {
    const q = (o: any) => [{ id: 'Q001', mode: 'implementation', state: 'complete', authorisation: 'x; branch `feature/bridge`', waits: 'nothing', issue: null, result: 'a bridge', ...o }];
    expect(finds({ queue: q({}) })).toEqual([]); expect(finds({ queue: q({ waits: 'the user\'s merge' }) })).toEqual(['stale work queue']); expect(finds({ queue: q({ result: null }) })).toEqual(['missing work queue']);
    expect(finds({ queue: q({ state: 'review' }) })).toEqual(['stale work queue']); expect(finds({ queue: q({ state: 'in_progress', authorisation: 'branch `nowhere`' }) })).toEqual(['missing work queue']);
    expect(finds({ queue: q({ issue: 9 }), issues: [{ number: 9, state: 'open' }] })).toEqual(['conflict work queue']); expect(finds({ queue: q({ issue: 9 }), issues: null })).toEqual(['unknown work queue']);
    expect(finds({ queue: q({}), branches: [branch('feature/bridge', out)] })).toContain('conflict work queue');
  });
  it('finds a map that is not there, and a site that shows another', () => {
    const r = world().release; expect(finds({ release: { ...r, onTiles: false } })).toEqual(['conflict release']); expect(finds({ release: { ...r, live: '0' } })).toEqual(['stale release']); expect(finds({ release: { ...r, live: null, onTiles: null } })).toEqual(['unknown release', 'unknown release']);
  });
  it('holds the documents against the automation, and GitHub\'s protection against what it should be', () => {
    expect(finds({ policy: [['CLAUDE.md', 'a ready one merges by itself']] })).toEqual(['conflict merge policy']); expect(finds({ policy: [['CLAUDE.md', 'the threshold is merge-approved']] })).toEqual(['conflict merge policy']); expect(finds({ mainApproves: false })).toEqual(['decision merge policy']); expect(finds({ workflow: 'disabled_manually' })).toEqual(['conflict merge policy']); expect(finds({ workflow: null })).toEqual(['unknown merge policy']);
    expect(finds({ protection: { main: [] } })).toEqual(['decision protection of main']); expect(finds({ protection: { main: null } })).toEqual(['unknown protection of main']);
    const pr = (n: number) => [{ type: 'pull_request', parameters: { required_approving_review_count: n } }]; expect(finds({ rulesets: { main: pr(0) }, protection: { main: pr(0) } })).toEqual([]); expect(finds({ rulesets: { main: pr(0) }, protection: { main: pr(1) } })).toEqual(['conflict protection of main']);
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
  it('is "abandoned" on the user\'s word only', () => {
    expect(cls(out, undefined, { recorded: new Map([['feature/bridge', { class: BRANCH.abandoned, why: 'the user, 29 December 2026' }]]) }).class).toBe(BRANCH.abandoned);
    expect(read('tools/governance/audit.mjs').match(/as\('abandoned'/g)).toHaveLength(1); expect(cls(out, { Status: 'abandoned' }).ask).toMatch(/may it be deleted/);
  });
});

describe('what the programs go by', () => {
  const register = read('docs/WORKTREE-REGISTER.md'), protocol = read('docs/WORKTREE-PROTOCOL.md');
  it('is in the documents as they are', () => {
    expect(standing(register).length).toBeGreaterThan(5); expect([...table(register).keys()]).toContain('tiles'); for (const { class: c } of table(register).values()) expect(Object.values(BRANCH)).toContain(c);
    const items = queue(read('docs/WORK-QUEUE.md')); expect(items.length).toBeGreaterThan(15); expect(items.find((q: any) => q.id === 'Q001')).toMatchObject({ state: 'complete', issue: 9 });
    for (const c of Object.values(BRANCH).slice(0, 5)) expect(protocol).toContain(`| ${c} |`);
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
    // everything is opened under the owner's name, and nobody can approve their own: one required review would stop all merging
    expect(rules.find((r: any) => r.type === 'pull_request').parameters).toMatchObject({ required_approving_review_count: 0, allowed_merge_methods: ['merge'] });
  });
});

describe('in a repository', () => {
  const TOOL = resolve('tools/governance.mjs'); let root: string, work: string;
  const env = { ...process.env, GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@example.com', GIT_CONFIG_GLOBAL: '/dev/null', GITHUB_ACTIONS: '' };
  const git = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const put = (p: string, s: string) => { mkdirSync(dirname(join(work, p)), { recursive: true }); writeFileSync(join(work, p), s); };
  const save = (m: string) => { git(work, 'add', '-A'); git(work, 'commit', '-qm', m); return git(work, 'rev-parse', 'HEAD'); };
  const tool = (...a: string[]) => { const r = spawnSync(process.execPath, [TOOL, ...a], { cwd: work, env, encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr }; };
  const mine = (rows: any) => put('docs/workstreams/WS-BRIDGE.md', text('WS-BRIDGE', { ...ROWS, ...rows }, '#'));
  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'governance-')); const hub = join(root, 'stmorris13-YLW/living-okanagan.git'); work = join(root, 'work'); mkdirSync(hub, { recursive: true }); git(hub, 'init', '-q', '--bare', '-b', 'main'); git(root, 'clone', '-q', hub, work); git(work, 'switch', '-q', '-c', 'main');
    put('docs/WORK-QUEUE.md', '# Q\n'); put('docs/WORKTREE-REGISTER.md', '# R\n'); put('shared/a.ts', '1\n'); save('first'); git(work, 'push', '-q', 'origin', 'main'); git(work, 'fetch', '-q', 'origin'); git(work, 'switch', '-q', '-c', 'feature/bridge');
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  it('a branch goes from failing to passing, and to out of date when it changes again', () => {
    put('shared/a.ts', '2\n'); const built = save('build'); let r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('No workstream has the branch');
    mine({ 'Stopped at': `\`${built.slice(0, 7)}\``, Reviewed: 'none yet' }); save('register'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('nobody but its builder');
    mine({ 'Stopped at': `\`${built.slice(0, 7)}\`` }); save('hand over'); r = tool('check', '--pr'); expect(r.text).toContain('0 to put right'); expect(r.code).toBe(0);
    git(work, 'push', '-q', 'origin', 'feature/bridge'); git(work, 'switch', '-q', '--detach', 'origin/main'); expect(tool('check', '--pr', '--branch', 'feature/bridge').code).toBe(0); // as GitHub runs it
    const h = JSON.parse(tool('handover', 'feature/bridge', '--json').text); expect(h).toMatchObject({ workstream: 'WS-BRIDGE', branch: 'feature/bridge', describes: built.slice(0, 7), changedSince: [], risk: ['shared', 'docs'], done: 'the bridge', readyToIntegrate: 'yes' }); expect(h.files).toEqual(['docs/workstreams/WS-BRIDGE.md', 'shared/a.ts']); expect(h.task.authorisation).toBe(YES);
    git(work, 'switch', '-q', '-c', 'revert-1-thing', 'origin/main'); put('shared/a.ts', '9\n'); save('Revert "A thing"'); expect(tool('check', '--pr').code).toBe(0); put('shared/b.ts', '1\n'); save('New feature'); expect(tool('check', '--pr').code).toBe(1);
    git(work, 'switch', '-q', 'feature/bridge'); put('shared/a.ts', '3\n'); save('one more thing'); r = tool('check', '--pr'); expect(r.code).toBe(1); expect(r.text).toContain('changed after the commit'); expect(r.text).toContain('shared/a.ts');
    expect(tool('handover', '--json').text).toContain('"changedSince": [\n    "shared/a.ts"\n  ]'); expect(git(work, 'status', '--porcelain')).toBe(''); // it only reads
  });
  it('says what it does not know, and leaves other repositories alone', () => {
    expect(tool('nonsense').code).toBe(2); expect(tool('check', '--branch', 'nowhere').text).toContain('git fetch origin'); const other = join(root, 'other'); mkdirSync(other); git(other, 'init', '-q');
    expect(spawnSync(process.execPath, [TOOL, 'check'], { cwd: other, env, encoding: 'utf8' })).toMatchObject({ status: 0, stdout: expect.stringContaining('not a checkout') });
  });
});
