import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, without types
import { byHand, judge, roles, sweep } from '../.github/auto-merge.mjs';

const REPO = { full_name: 'me/town', owner: { login: 'me' } };
const world = (over: any = {}) => {
  const w = {
    pr: { number: 1, title: 'A bridge', state: 'open', draft: false, base: { ref: 'main', repo: REPO }, head: { sha: 'abc', repo: REPO }, user: { login: 'me' }, labels: [], changed_files: 1, mergeable: true, ...over.pr },
    files: over.files ?? ['web/src/a.ts'], run: over.run === null ? [] : [{ status: 'completed', conclusion: 'success', created_at: '2026-12-25T10:00:00Z', ...over.run }],
    main: over.main ?? '2026-12-25T09:00:00Z', behind: over.behind ?? 0, register: over.register ?? {}, statuses: over.statuses ?? [], wrote: [] as [string, any][],
  };
  const api = async (path: string, { method = 'GET', body }: any = {}) => {
    if (method !== 'GET') { if (over.refuse?.test(path)) throw new Error('409'); w.wrote.push([`${method} ${path}`, body]); return null; }
    if (path.startsWith('pulls?')) return over.none ? [] : [w.pr];
    if (path.includes('/files')) { const page = Number(/&page=(\d+)/.exec(path)![1]); return w.files.slice((page - 1) * 100, page * 100).map((f: any) => (typeof f === 'string' ? { filename: f } : f)); }
    if (path.startsWith('pulls/')) return w.pr;
    if (path.includes('/runs')) { expect(path).toContain('head_sha=abc'); return { workflow_runs: w.run }; }
    if (path.endsWith('/status')) return { statuses: w.statuses };
    if (path === 'commits/main') return { sha: 'tip', commit: { committer: { date: w.main } } };
    if (path.startsWith('compare/')) return { behind_by: w.behind, merge_base_commit: { sha: 'base' } };
    if (path.startsWith('contents/')) return w.register[path.split('ref=')[1]];
    throw new Error(path);
  };
  return { api, w };
};
const why = async (over?: any) => { const r = await judge(world(over).api, 1, { wait: 0 }); return r.merge ? 'merge' : r.why; };
const run = async (over?: any, o?: any) => { const { api, w } = world(over); return { out: await sweep(api, { wait: 0, log: () => {}, ...o }), wrote: w.wrote }; };

describe('what is merged by itself', () => {
  it('merges one that is ready and passed', async () => { expect(await why()).toBe('merge'); });
  it('waits for the checks, and for them to pass', async () => {
    expect(await why({ run: null })).toMatch(/no checks have run/);
    expect(await why({ run: { status: 'in_progress', conclusion: null } })).toMatch(/running/);
    for (const conclusion of ['failure', 'cancelled', 'timed_out', 'skipped', 'action_required']) expect(await why({ run: { conclusion } })).toMatch(/did not pass/);
  });
  it('leaves drafts, held ones, conflicts and other branches alone', async () => {
    expect(await why({ pr: { draft: true } })).toMatch(/draft/);
    expect(await why({ pr: { labels: [{ name: 'Hold' }] } })).toMatch(/label/);
    expect(await why({ pr: { mergeable: false } })).toMatch(/conflicts/);
    expect(await why({ pr: { mergeable: null } })).toMatch(/has not said/);
    expect(await why({ pr: { state: 'closed' } })).toMatch(/closed/);
    expect(await why({ pr: { base: { ref: 'tiles', repo: REPO } } })).toMatch(/does not go to main/);
  });
  it('never merges a stranger\'s', async () => {
    for (const repo of [{ full_name: 'them/town', owner: { login: 'them' } }, null]) expect(await why({ pr: { head: { sha: 'abc', repo } } })).toMatch(/not from the owner/);
    expect(await why({ pr: { user: { login: 'them' } } })).toMatch(/not from the owner/);
  });
  it('does not merge what was tested with an older main', async () => {
    expect(await why({ behind: 2, main: '2026-12-25T10:30:00Z' })).toMatch(/main has moved/);
    expect(await why({ behind: 2 })).toBe('merge'); // behind, but the checks joined it with the main of today
    expect(await why({ behind: 0, main: '2026-12-25T10:30:00Z' })).toBe('merge'); // holds all of main itself
  });
});

describe('what only the user merges', () => {
  it('holds rules, checks, deployment and map releases', async () => {
    for (const f of ['.github/workflows/check.yml', '.github/auto-merge.mjs', '.claude/hooks/worktree-guard.mjs', 'CLAUDE.md', 'docs/WORKTREE-PROTOCOL.md', 'render.yaml', 'cities/kelowna/tiles.env']) expect(await why({ files: ['web/src/a.ts', f] }), f).toMatch(/by hand/);
    expect(byHand(['cities/kelowna/city.json', 'docs/KELOWNA.md', '.github/ISSUE_TEMPLATE/bug.yml', 'tools/render.yaml', 'docs/CLAUDE.md'])).toBeNull();
  });
  it('finds them on a later page, and where a file was moved away', async () => {
    expect(await why({ files: [...Array.from({ length: 150 }, (_, i) => `a${i}`), 'render.yaml'] })).toMatch(/by hand/);
    expect(await why({ files: [{ filename: 'old.env', previous_filename: 'cities/kelowna/tiles.env' }] })).toMatch(/by hand/);
  });
  it('holds a change to the roles, and lets other entries in the register through', async () => {
    const files = ['docs/WORKTREE-REGISTER.md'], text = (role: string, rest: string) => `# R\n\n## Roles\n\n| ${role} |\n\n## Workstreams\n\n${rest}\n`;
    expect(await why({ files, register: { base: text('nobody', 'a'), abc: text('nobody', 'b') } })).toBe('merge');
    expect(await why({ files, register: { base: text('nobody', 'a'), abc: text('`WS-ME`', 'a') } })).toMatch(/roles/);
  });
  it('can read the roles in the register as it is', () => {
    const r = roles(readFileSync('docs/WORKTREE-REGISTER.md', 'utf8'));
    expect(r).toContain('Integration owner'); expect(r).not.toContain('## ');
    expect(roles('## Roles\nlast')).toBe('last');
  });
});

describe('when it runs', () => {
  const yml = (f: string) => readFileSync(`.github/workflows/${f}.yml`, 'utf8').replace(/^\s*#.*$/gm, '');
  it('follows the checks, which run again when a draft is ready or let go', () => {
    expect(yml('auto-merge')).toMatch(/workflow_run:\s+workflows: \[check\]/);
    for (const t of ['opened', 'synchronize', 'reopened', 'ready_for_review', 'unlabeled']) expect(yml('check')).toMatch(new RegExp(`types: \\[.*\\b${t}\\b.*\\]`));
  });
  it('does not count on an event GitHub blocks in public repositories', () => { expect(yml('auto-merge')).not.toContain('pull_request_target'); });
});

describe('a round', () => {
  it('merges the commit it judged, says so, and starts the checks on main', async () => {
    const { out, wrote } = await run();
    expect(out[0].merged).toBe(true);
    expect(wrote.map((x) => x[0])).toEqual(['PUT pulls/1/merge', 'POST statuses/abc', 'POST actions/workflows/check.yml/dispatches']);
    expect(wrote[0][1]).toEqual({ merge_method: 'merge', sha: 'abc' }); expect(wrote[2][1]).toEqual({ ref: 'main' });
  });
  it('says why it left one, once, in the length GitHub takes', async () => {
    const files = ['.github/workflows/' + 'x'.repeat(200)], { wrote } = await run({ files });
    expect(wrote).toHaveLength(1); expect(wrote[0][1].state).toBe('pending'); expect(wrote[0][1].description).toHaveLength(140);
    expect((await run({ files, statuses: [wrote[0][1]] })).wrote).toEqual([]);
  });
  it('writes nothing in a dry run', async () => { const { out, wrote } = await run({}, { dry: true }); expect(out[0].merge).toBe(true); expect(wrote).toEqual([]); });
  it('reports a merge GitHub refuses, and starts nothing after it', async () => {
    const { out, wrote } = await run({ refuse: /merge$/ }); expect(out[0].failed).toBe(true); expect(wrote).toEqual([]);
  });
  it('has nothing to do when nothing is open', async () => { expect((await run({ none: true })).out).toEqual([]); });
});
