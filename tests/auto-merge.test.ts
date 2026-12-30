import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, without types
import { byHand, judge, keepUp, main, report, resume, roles, stale, sweep, work } from '../.github/auto-merge.mjs';

const REPO = { full_name: 'me/town', owner: { login: 'me' } };
/** GitHub's record of a label: who put it on, and through which app. null is the person's own hand */
const label = (over: any = {}) => ({ event: 'labeled', label: { name: 'merge-approved' }, actor: { login: 'me' }, performed_via_github_app: null, created_at: '2026-12-25T10:05:00Z', ...over });
const world = (over: any = {}) => {
  const w = {
    pr: { number: 1, title: 'A bridge', state: 'open', draft: false, base: { ref: 'main', repo: REPO }, head: { sha: 'abc', ref: 'feature/bridge', repo: REPO }, user: { login: 'me' }, labels: [{ name: 'merge-approved' }], changed_files: 1, mergeable: true, ...over.pr },
    files: over.files ?? ['web/src/a.ts'], run: over.run === null ? [] : [...(over.newer ?? []), { event: 'pull_request', status: 'completed', conclusion: 'success', created_at: '2026-12-25T10:06:00Z', head_branch: 'feature/bridge', head_repository: { full_name: 'me/town' }, pull_requests: [], ...over.run }],
    events: over.events ?? [label()], pushed: over.pushed ?? '2026-12-25T10:00:00Z',
    main: over.main ?? '2026-12-25T09:00:00Z', behind: over.behind ?? 0, register: over.register ?? {}, statuses: over.statuses ?? [], wrote: [] as [string, any][],
  };
  let seen = 0;
  const api = async (path: string, { method = 'GET', body }: any = {}) => {
    if (method !== 'GET') { if (over.refuse?.test(path)) throw new Error('409'); w.wrote.push([`${method} ${path}`, body]); return null; }
    if (path.startsWith('pulls?')) return over.none ? [] : [w.pr];
    if (path.includes('/files')) { const page = Number(/&page=(\d+)/.exec(path)![1]); return w.files.slice((page - 1) * 100, page * 100).map((f: any) => (typeof f === 'string' ? { filename: f } : f)); }
    if (path.includes('/events')) { const page = Number(/&page=(\d+)/.exec(path)![1]); return w.events.slice((page - 1) * 100, page * 100); }
    if (path.startsWith('activity')) { expect(path).toContain('ref=refs%2Fheads%2Ffeature%2Fbridge&'); return w.pushed === 'unknown' ? [] : [...(over.since ?? []), { activity_type: 'push', actor: { login: 'me' }, after: 'abc', timestamp: w.pushed }].map((p: any, i: number) => (i || over.lags ? p : { ...p, after: 'abc' })); }
    if (path.startsWith('pulls/')) return seen++ ? { ...w.pr, ...over.later } : w.pr;
    if (path.includes('/runs')) { expect(path).toContain('head_sha=abc'); return { workflow_runs: w.run }; }
    if (path.endsWith('/status')) return { statuses: w.statuses };
    if (over.commits?.[path]) return over.commits[path];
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
  it('merges one that the user approved and that passed', async () => { expect(await why()).toBe('merge'); });
  it('waits for the checks, and for them to pass', async () => {
    expect(await why({ run: null })).toMatch(/no checks have run/);
    expect(await why({ run: { status: 'in_progress', conclusion: null } })).toMatch(/running/);
    for (const conclusion of ['failure', 'cancelled', 'timed_out', 'skipped', 'action_required']) expect(await why({ run: { conclusion } })).toMatch(/did not pass/);
  });
  it('goes by its own checks, not by those of another pull request with the same commit', async () => {
    const other = (o: any) => ({ event: 'pull_request', status: 'completed', conclusion: 'success', created_at: '2026-12-25T10:09:00Z', head_branch: 'feature/bridge', head_repository: { full_name: 'me/town' }, pull_requests: [], ...o });
    for (const o of [{ head_branch: 'feature/else' }, { head_repository: { full_name: 'them/town' } }, { head_repository: null }, { pull_requests: [{ number: 2 }] }]) {
      expect(await why({ run: { conclusion: 'failure' }, newer: [other(o)] })).toMatch(/did not pass/); // a green one does not stand in for it
      expect(await why({ newer: [other({ ...o, conclusion: 'action_required' })] })).toBe('merge'); // and a stranger's does not hold it up
    }
    expect(await why({ newer: [other({ pull_requests: [{ number: 1 }], conclusion: 'failure' })] })).toMatch(/did not pass/);
  });
  it('leaves drafts, held ones, conflicts and other branches alone', async () => {
    expect(await why({ pr: { draft: true } })).toMatch(/draft/);
    expect(await why({ pr: { labels: [{ name: 'Hold' }, { name: 'merge-approved' }] } })).toMatch(/label/);
    expect(await why({ pr: { mergeable: false } })).toMatch(/conflicts/);
    expect(await why({ pr: { mergeable: null } })).toMatch(/has not said/);
    expect(await why({ pr: { state: 'closed' } })).toMatch(/closed/);
    expect(await why({ pr: { base: { ref: 'tiles', repo: REPO } } })).toMatch(/does not go to main/);
  });
  it('never merges a stranger\'s', async () => {
    for (const repo of [{ full_name: 'them/town', owner: { login: 'them' } }, null]) expect(await why({ pr: { head: { sha: 'abc', ref: 'feature/bridge', repo } } })).toMatch(/not from the owner/);
    expect(await why({ pr: { user: { login: 'them' } } })).toMatch(/not from the owner/);
  });
  it('does not merge a branch that lacks some of main', async () => {
    expect(await why({ behind: 2 })).toMatch(/main has moved: it is brought in/); expect(await why({ behind: 0 })).toBe('merge');
    expect(await why({ behind: 2, pr: { mergeable: false } })).toMatch(/conflicts/); // and says so where main cannot be brought in
  });
  it('goes by checks it started itself, and by nobody else\'s', async () => {
    const own = (login: string) => ({ event: 'workflow_dispatch', actor: { login }, conclusion: 'success' });
    expect(await why({ run: own('github-actions[bot]') })).toBe('merge'); expect(await why({ run: { ...own('github-actions[bot]'), head_branch: 'feature/else' } })).toMatch(/no checks/);
    expect(await why({ run: own('me') })).toMatch(/no checks have run/); expect(await why({ run: { event: 'push' } })).toMatch(/no checks have run/);
  });
});

describe('the user\'s approval', () => {
  it('is needed: a ready pull request that passed is not merged without it', async () => {
    expect(await why({ pr: { labels: [] } })).toMatch(/waits for your approval/); expect(await why({ pr: { labels: [{ name: 'enhancement' }] } })).toMatch(/waits for your approval/);
  });
  it('counts from the owner\'s own hand only', async () => {
    expect(await why({ events: [label({ performed_via_github_app: { slug: 'claude' } })] })).toMatch(/an agent put on/);
    expect(await why({ events: [label({ performed_via_github_app: undefined })] })).toMatch(/an agent put on/); // what cannot be told is no approval
    expect(await why({ events: [label({ actor: { login: 'github-actions[bot]' } })] })).toMatch(/an agent put on/);
    expect(await why({ events: [] })).toMatch(/does not say who/);
    // taken off, and put on again by an agent: the last one counts
    expect(await why({ events: [label(), { event: 'unlabeled', label: { name: 'merge-approved' } }, label({ created_at: '2026-12-25T10:06:00Z', performed_via_github_app: { slug: 'claude' } })] })).toMatch(/an agent put on/);
    // another label of the owner's is no approval
    expect(await why({ events: [label({ label: { name: 'enhancement' } })] })).toMatch(/does not say who/);
    expect(await why({ events: [...Array.from({ length: 150 }, () => ({ event: 'renamed' })), label()] })).toBe('merge');
  });
  it('covers what the pull request was then, and nothing pushed since', async () => {
    expect(await why({ pushed: '2026-12-25T10:05:30Z' })).toMatch(/changed after you approved/); expect(await why({ pushed: '2026-12-25T10:05:00Z' })).toMatch(/changed after you approved/); // the same second: cannot be told
    // a commit that was checked long ago, taken back, and pushed again after the approval: what counts is the push, not the commit's age
    expect(await why({ pushed: '2026-12-25T10:05:30Z', run: { created_at: '2026-12-25T10:07:00Z' } })).toMatch(/changed after you approved/);
    expect(await why({ pushed: 'unknown' })).toMatch(/does not say when/);
    const turned = (created_at: string) => ({ event: 'base_ref_changed', created_at, performed_via_github_app: { slug: 'claude' } });
    expect(await why({ events: [label(), turned('2026-12-25T10:05:30Z')] })).toMatch(/changed after you approved/); expect(await why({ events: [turned('2026-12-25T10:04:00Z'), label()] })).toBe('merge');
  });
  it('outlives main, brought in by this workflow, and nothing that only looks like it', async () => {
    const push = (o: any = {}) => ({ activity_type: 'push', actor: { login: 'github-actions[bot]' }, before: 'seen', after: 'abc', timestamp: '2026-12-25T10:05:30Z', ...o });
    const commits = (o: any = {}) => ({ 'commits/abc': { parents: [{ sha: 'seen' }, { sha: 'm1' }] }, 'compare/m1...main?per_page=1': { behind_by: 0 }, ...o });
    expect(await why({ since: [push()], commits: commits() })).toBe('merge');
    expect(await why({ since: [push({ before: 'joined', timestamp: '2026-12-25T10:05:50Z' }), push({ after: 'joined' })], commits: commits({ 'commits/abc': { parents: [{ sha: 'joined' }, { sha: 'm1' }] }, 'commits/joined': { parents: [{ sha: 'seen' }, { sha: 'm1' }] } }) })).toBe('merge');
    for (const over of [
      { since: [push({ actor: { login: 'me' } })], commits: commits() }, // someone's own merge of main: what else is in it, nobody looked at
      { since: [push({ actor: null })], commits: commits() }, { since: [push({ activity_type: 'force_push' })], commits: commits() },
      { since: [push()], commits: commits({ 'commits/abc': { parents: [{ sha: 'seen' }] } }) }, // an ordinary commit
      { since: [push()], commits: commits({ 'commits/abc': { parents: [{ sha: 'm1' }, { sha: 'seen' }] } }) }, // not joined to what was approved
      { since: [push()], commits: commits({ 'compare/m1...main?per_page=1': { behind_by: 1 } }) }, // joined with a commit that is not main's
      { since: [push(), push({ actor: { login: 'me' }, after: 'seen', before: 'x' })], commits: commits() }, // main, on top of someone's push
    ]) expect(await why(over)).toMatch(/changed after you approved/);
  });
  it('is not taken on trust where the push it saw is not in GitHub\'s list', async () => {
    const many = Array.from({ length: 100 }, () => ({ activity_type: 'push', actor: { login: 'github-actions[bot]' }, before: 'seen', after: 'joined', timestamp: '2026-12-25T10:05:30Z' }));
    expect(await why({ pushed: '2026-12-25T10:05:30Z', since: many, commits: Object.fromEntries([...['abc', 'joined'].map((c) => [`commits/${c}`, { parents: [{ sha: 'seen' }, { sha: 'm1' }] }]), ['compare/m1...main?per_page=1', { behind_by: 0 }]]) })).toMatch(/changed after you approved/);
  });
  it('is not judged before GitHub has recorded the last push', async () => { expect(await why({ lags: true, since: [{ activity_type: 'push', actor: { login: 'me' }, after: 'old', timestamp: '2026-12-25T09:00:00Z' }] })).toMatch(/not recorded its last push/); });
  it('ends when the user takes it back while it is judged', async () => {
    expect(await why({ later: { labels: [] } })).toMatch(/taken off/); expect(await why({ later: { labels: [{ name: 'hold' }, { name: 'merge-approved' }] } })).toMatch(/label "hold"/);
    expect(await why({ later: { draft: true } })).toMatch(/draft/); expect(await why({ later: { base: { ref: 'tiles', repo: REPO } } })).toMatch(/does not go to main/); expect(await why({ later: { head: { sha: 'new', ref: 'feature/bridge', repo: REPO } } })).toMatch(/new commits/);
  });
  it('waits for the checks it sets off, which join the branch with main as it is', async () => {
    expect(await why({ run: { created_at: '2026-12-25T10:04:00Z' } })).toMatch(/checks that your approval sets off/); expect(await why({ run: { created_at: '2026-12-25T10:05:00Z' } })).toBe('merge');
  });
  it('does not open what is left to the user, or what is held', async () => {
    expect(await why({ files: ['render.yaml'] })).toMatch(/by hand/); expect(await why({ pr: { draft: true } })).toMatch(/draft/); expect(await why({ run: { conclusion: 'failure' } })).toMatch(/did not pass/);
  });
});

describe('what only the user merges', () => {
  it('holds rules, checks, deployment and map releases', async () => {
    for (const f of ['.github/workflows/check.yml', '.github/auto-merge.mjs', '.claude/hooks/worktree-guard.mjs', 'CLAUDE.md', 'AGENTS.md', 'docs/WORKTREE-PROTOCOL.md', 'tools/governance.mjs', 'tools/governance/check.mjs', '.github/rulesets/main.json', 'render.yaml', 'cities/kelowna/tiles.env']) expect(await why({ files: ['web/src/a.ts', f] }), f).toMatch(/by hand/);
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
    for (const t of ['opened', 'synchronize', 'reopened', 'ready_for_review', 'labeled', 'unlabeled']) expect(yml('check')).toMatch(new RegExp(`types: \\[.*\\b${t}\\b.*\\]`));
  });
  it('follows a merge by the user\'s hand too, and has time to wait for the checks it starts', () => {
    expect(yml('auto-merge')).toMatch(/push:\s+branches: \[main\]/); expect(Number(/timeout-minutes: (\d+)/.exec(yml('auto-merge'))![1])).toBeGreaterThanOrEqual(30);
    for (const p of ['contents', 'statuses', 'actions', 'pull-requests']) expect(yml('auto-merge')).toMatch(new RegExp(`${p}: write`)); expect(yml('check')).toContain('workflow_dispatch:');
  });
  it('runs as it stands on main, one at a time, never cut short by the next, and by the clock too', () => {
    const y = yml('auto-merge'); expect(y).toMatch(/actions\/checkout@v\d+\s+with:\s+ref: main\s/); expect(y).toMatch(/group: auto-merge\b[^\n]*\s+cancel-in-progress: false/); expect(y).toMatch(/schedule:\s+- cron:/); expect(y).toContain('DRY_RUN: ${{ inputs.dry_run }}');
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
  it('reports a merge GitHub refuses, says so on it, and starts nothing after it', async () => {
    const { out, wrote } = await run({ refuse: /merge$/ }); expect(out[0].failed).toBe(true); expect(out[0].merged).toBeUndefined();
    expect(wrote).toHaveLength(1); expect(wrote[0][1]).toMatchObject({ context: 'auto-merge', state: 'pending' }); expect(wrote[0][1].description).toMatch(/GitHub refused it/); // said on it, and no checks on main
  });
  it('has nothing to do when nothing is open', async () => { expect((await run({ none: true })).out).toEqual([]); });
});

/** Several pull requests on a GitHub that remembers: what is merged moves main, and checks that are started end by themselves. */
const town = (prs: any[], { fail = [] as string[], refuse = /^$/, status = 403, times = 1e9, after = false } = {}) => {
  const held: string[] = [], did: string[] = [], statuses: Record<string, any[]> = {}, pushes: Record<string, any[]> = {}, commits: Record<string, any> = {}, runs: any[] = [];
  let tip = 1, clock = Date.parse('2026-12-25T11:00:00Z'); const now = () => new Date((clock += 1000)).toISOString();
  const all = prs.map((o, i) => {
    const n = i + 1, ref = `feature/${n}`, sha = `s${n}`;
    pushes[ref] = [{ activity_type: 'push', actor: { login: 'me' }, before: '0', after: sha, timestamp: '2026-12-25T10:00:00Z' }];
    runs.push({ event: 'pull_request', status: 'completed', conclusion: o.checks ?? 'success', created_at: '2026-12-25T10:06:00Z', head_sha: sha, head_branch: ref, head_repository: REPO, pull_requests: [] });
    return { number: n, title: ref, state: 'open', draft: !!o.draft, base: { ref: 'main', repo: REPO }, head: { sha, ref, repo: REPO }, user: { login: 'me' }, labels: [o.approved && 'merge-approved', o.hold && 'hold'].filter(Boolean).map((name) => ({ name })), changed_files: 1, mergeable: !o.conflict, files: o.files ?? ['web/src/a.ts'], has: o.has ?? 1 };
  });
  const api = async (path: string, o: any = {}): Promise<any> => { // `refuse`: GitHub says no so many times, or does it and the answer is lost (`after`)
    const no = o.method && refuse.test(path) && times-- > 0; if (no && !after) throw Object.assign(new Error(`${path}: ${status}`), { status });
    const r = await does(path, o); if (no) throw new Error('timed out'); return r;
  };
  const does = async (path: string, { method = 'GET', body }: any = {}): Promise<any> => {
    const n = Number(/^(?:pulls|issues)\/(\d+)/.exec(path)?.[1]), pr = all.find((p) => p.number === n)!, sha = /head_sha=(\w+)/.exec(path)?.[1];
    if (path === 'merges') { const p = all.find((x) => x.head.ref === body.base)!, to = `${p.head.sha}m${tip}`; commits[to] = { sha: to, author: { login: 'github-actions[bot]' }, parents: [{ sha: p.head.sha }, { sha: `main${tip}` }] }; pushes[body.base].unshift({ activity_type: 'push', actor: { login: 'github-actions[bot]' }, before: p.head.sha, after: to, timestamp: now() }); p.head.sha = to; p.has = tip; held.push(to); did.push(`main into ${p.number}`); return commits[to]; }
    if (path.startsWith('statuses/')) { (statuses[path.slice(9)] ??= []).unshift(body); if (body.context === 'passed') did.push(`${path.slice(9)} ${body.state}`); return null; }
    if (path.endsWith('/dispatches')) { if (body.ref === 'main') return null; const p = all.find((x) => x.head.ref === body.ref)!; runs.unshift({ event: 'workflow_dispatch', actor: { login: 'github-actions[bot]' }, status: 'completed', conclusion: fail.includes(body.ref) ? 'failure' : 'success', created_at: now(), head_sha: p.head.sha, head_branch: p.head.ref, head_repository: REPO, html_url: 'https://run' }); return null; }
    if (path.endsWith('/merge')) { // as the protection of main has it: all of main, and "passed" from the checks of a pull request or as a status
      const told = statuses[pr.head.sha]?.find((x) => x.context === 'passed'); if (pr.has !== tip || (told ? told.state !== 'success' : !runs.some((r) => r.head_sha === pr.head.sha && r.event === 'pull_request' && r.conclusion === 'success'))) throw new Error('405');
      pr.state = 'closed'; tip++; did.push(`merged ${n}`); return null;
    }
    if (path.startsWith('pulls?')) return all.filter((p) => p.state === 'open').map((p) => ({ ...p, head: { ...p.head } }));
    if (path.includes('/files')) return pr.files.map((filename: string) => ({ filename }));
    if (path.includes('/events')) return [label()];
    if (path.startsWith('pulls/')) return { ...pr, head: { ...pr.head } };
    if (path.startsWith('activity')) return pushes[decodeURIComponent(/ref=([^&]+)/.exec(path)![1]).slice(11)];
    if (path.includes('/runs?event=workflow_dispatch')) return { workflow_runs: runs.filter((r) => r.event === 'workflow_dispatch') };
    // for a push of a workflow's, GitHub notes a run for the pull request that it never starts, newer than the one asked for
    if (sha) return { workflow_runs: [...held.filter((x) => x === sha).map(() => ({ event: 'pull_request', actor: { login: 'github-actions[bot]' }, status: 'completed', conclusion: 'action_required', created_at: '2026-12-25T23:00:00Z', head_sha: sha, head_branch: all.find((p) => sha.startsWith(`s${p.number}m`))!.head.ref, head_repository: REPO, pull_requests: [] })), ...runs.filter((r) => r.head_sha === sha)] };
    if (path.endsWith('/status')) return { statuses: statuses[path.split('/')[1]] ?? [] };
    if (path === 'commits/main') return { sha: `main${tip}` };
    if (path.startsWith('commits/')) return commits[path.slice(8)] ?? { author: { login: 'me' }, parents: [] };
    if (path.startsWith('compare/')) { const to = /\.\.\.(\w+)/.exec(path)![1]; return to === 'main' ? { behind_by: 0 } : { behind_by: tip - all.find((p) => p.head.sha === to)!.has, merge_base_commit: { sha: 'base' } }; }
    throw new Error(path);
  };
  return { api, did, all, runs, statuses, move: () => { tip++; }, o: { wait: 0, every: 0, tries: 3, log: () => {} } };
};

describe('main is brought into what is ready', () => {
  it('so that several approved at once are merged one after the other, with one approval each', async () => {
    const t = town([{ approved: true }, { approved: true }, { approved: true }]); expect(await work(t.api, t.o)).toBe(true);
    expect(t.did.filter((x) => x.startsWith('merged'))).toEqual(['merged 1', 'merged 2', 'merged 3']); expect(t.did.filter((x) => x === 'main into 3')).toHaveLength(2);
  });
  it('also where it is not approved yet, or is the user\'s to merge by hand, and those are not merged', async () => {
    const t = town([{}, { approved: true, files: ['render.yaml'] }]); t.move(); await work(t.api, t.o);
    expect(t.did).toEqual(['main into 1', 's1m2 pending', 'main into 2', 's2m2 pending', 's1m2 success', 's2m2 success']);
  });
  it('and not into a draft, one on hold, one in conflict, one whose checks failed, or one that holds it already', async () => {
    const t = town([{ draft: true }, { hold: true }, { conflict: true }, { checks: 'failure' }, { has: 2 }]); t.move(); await work(t.api, t.o); expect(t.did).toEqual([]);
    for (const n of [1, 2, 3, 4, 5]) expect(await stale(t.api, n, t.o)).toBeNull();
  });
  it('says so when the checks fail with it, does not merge, and does not try again and again', async () => {
    const t = town([{ approved: true }], { fail: ['feature/1'] }); t.move(); await work(t.api, t.o); expect(t.did).toEqual(['main into 1', 's1m2 pending', 's1m2 failure']);
  });
  it('asks for the button where GitHub refuses, and goes on with the rest', async () => {
    const t = town([{}, { approved: true, has: 2 }], { refuse: /^merges$/ }); t.move(); expect(await work(t.api, t.o)).toBe(true);
    expect(t.did).toEqual(['merged 2']); expect(t.statuses.s1[0].description).toMatch(/press "Update branch"/);
  });
  it('takes up what was cut off: checks never told, checks never started, and a verdict that newer checks changed', async () => {
    const t = town([{ approved: true }]); t.move(); await keepUp(t.api, t.o); expect(t.did.at(-1)).toBe('s1m2 pending'); await work(t.api, t.o); expect(t.did.slice(2)).toEqual(['s1m2 success', 'merged 1']);
    const u = town([{ approved: true }]); u.move(); await keepUp(u.api, u.o); u.runs.shift(); await work(u.api, u.o); expect(u.did.slice(2)).toEqual(['s1m2 pending', 's1m2 success', 'merged 1']);
    const v = town([{}], { fail: ['feature/1'] }); v.move(); await work(v.api, v.o); v.runs.unshift({ ...v.runs.at(-1), head_sha: 's1m2' }); await resume(v.api, v.o); expect(v.did.at(-1)).toBe('s1m2 success');
  });
  it('goes on after one answer that fails, wherever that is', async () => {
    for (const refuse of [/^merges$/, /^pulls.*merge$/, /^statuses/, /dispatches$/]) for (const after of [false, true]) for (const files of [undefined, ['render.yaml']]) {
      const t = town([{ approved: true, files }, { approved: true }], { refuse, status: 502, times: 1, after }); t.move(); expect(await work(t.api, t.o), `${refuse} ${after}`).toBe(true);
      expect(t.did.filter((x) => x.startsWith('merged')).sort(), `${refuse} ${after}`).toEqual(files ? ['merged 2'] : ['merged 1', 'merged 2']);
      expect(Object.values(t.statuses).flat().filter((x) => /press "Update/.test(x.description))).toEqual([]); if (files) expect(t.statuses[t.all[0].head.sha].find((x) => x.context === 'passed').state).toBe('success');
    }
  });
  it('takes "too many requests" for no answer, and a conflict for the session\'s, and asks for the button for neither', async () => {
    const all = (t: any) => Object.values(t.statuses).flat().map((x: any) => x.description).join(); const limited = town([{ approved: true }], { refuse: /^merges$/, status: 403, times: 1 }); limited.move();
    const api = (p: string, o: any) => limited.api(p, o).catch((e: any) => { throw Object.assign(new Error('403 API rate limit exceeded'), { status: e.status }); });
    expect(await work(api, limited.o)).toBe(true); expect(limited.did.at(-1)).toBe('merged 1'); expect(all(limited)).not.toMatch(/press/);
    const t = town([{}], { refuse: /^merges$/, status: 409 }); t.move(); expect(await work(t.api, t.o)).toBe(true); expect(all(t)).toMatch(/conflicts with main/); expect(all(t)).not.toMatch(/press/);
  });
  it('goes on after a list it could not read, and with the others while one keeps failing', async () => {
    const t = town([{ approved: true }]); t.move(); let asked = 0; expect(await work(async (p: string, o: any) => { if (p.startsWith('pulls?') && ++asked === 2) throw new Error('502'); return t.api(p, o); }, t.o)).toBe(true); expect(t.did.at(-1)).toBe('merged 1');
    const u = town([{ approved: true, has: 1 }, ...Array.from({ length: 6 }, () => ({ approved: true }))]); const api = async (p: string, o: any = {}) => { if (p === 'pulls/1/merge') throw new Error('405 no'); return u.api(p, o); };
    expect(await work(api, u.o)).toBe(false); expect(u.did.filter((x) => x.startsWith('merged'))).toHaveLength(6); expect(u.statuses[u.all[0].head.sha].some((x) => /GitHub refused it.*405 no/.test(x.description))).toBe(true);
  });
  it('gives up, and says so, when GitHub keeps failing', async () => { const t = town([{}], { refuse: /^merges$/, status: 502 }); t.move(); expect(await work(t.api, t.o)).toBe(false); });
  it('waits until GitHub knows whether it conflicts', async () => {
    const t = town([{ approved: true }]); t.move(); t.all[0].mergeable = null as any; let asked = 0; const api = async (p: string, o: any) => { if (p === 'pulls/1' && ++asked === 9) t.all[0].mergeable = true; return t.api(p, o); };
    expect(await work(api, t.o)).toBe(true); expect(t.did.at(-1)).toBe('merged 1');
    const u = town([{}]); u.move(); u.all[0].mergeable = null as any; await expect(stale(u.api, 1, u.o)).rejects.toThrow(/has not said/); expect(u.did).toEqual([]);
  });
  it('merges as many as are approved, and begins nothing new when its time is up', async () => {
    const t = town(Array.from({ length: 15 }, () => ({ approved: true }))); await work(t.api, t.o); expect(t.did.filter((x) => x.startsWith('merged'))).toHaveLength(15);
    const u = town([{ approved: true }, { approved: true }]); await work(u.api, { ...u.o, minutes: 0 }); expect(u.did).toEqual(['merged 1']);
  });
  it('starts checks again that were cancelled, and never calls them passed', async () => {
    const t = town([{}]); t.move(); const begun = await keepUp(t.api, t.o); t.runs[0].conclusion = 'cancelled'; await report(t.api, begun, t.o); expect(t.did.at(-1)).toBe('s1m2 pending');
    await work(t.api, t.o); expect(t.did.slice(1)).toEqual(['s1m2 pending', 's1m2 pending', 's1m2 success']);
    const v = town([{}]); v.move(); await work(v.api, v.o); v.runs[0].conclusion = 'timed_out'; await resume(v.api, v.o); expect(v.did.at(-1)).toBe('s1m2 failure'); // and a verdict is taken back
  });
  it('waits for checks that a run before it started, and leaves those of a pull request to end by themselves', async () => {
    const t = town([{}]); t.move(); await keepUp(t.api, t.o); t.runs[0].status = 'in_progress'; expect(await resume(t.api, t.o)).toEqual([{ n: 1, ref: 'feature/1', sha: 's1m2' }]);
    t.runs.unshift({ ...t.runs.at(-1), head_sha: 's1m2', status: 'in_progress', conclusion: null }); expect(await resume(t.api, t.o)).toHaveLength(0); expect(t.did.at(-1)).toBe('s1m2 pending');
  });
  it('asks twice for the checks on main after a merge, and goes on without them', async () => {
    for (const times of [1, 9]) { const t = town([{ approved: true }, {}]); let left = times, asked = 0;
      const api = async (p: string, o: any = {}) => { if (o.body?.ref === 'main') { asked++; if (left-- > 0) throw new Error('502'); } return t.api(p, o); };
      expect(await work(api, t.o)).toBe(true); expect(asked).toBe(2); expect(t.did).toContain('main into 2'); }
  });
  it('starts cancelled checks again twice, not for ever', async () => {
    const t = town([{}]); t.move(); const api = async (p: string, o: any = {}) => { const x = await t.api(p, o); if (p.endsWith('/dispatches')) t.runs[0].conclusion = 'cancelled'; return x; };
    expect(await work(api, t.o)).toBe(true); expect(t.did).toEqual(['main into 1', 's1m2 pending', 's1m2 pending', 's1m2 pending', 's1m2 failure']);
  });
  it('goes by its own checks of that branch when it reports', async () => {
    const t = town([{}]); t.move(); const begun = await keepUp(t.api, t.o); t.runs[0].status = 'in_progress'; const run = { ...t.runs[0], status: 'completed' };
    t.runs.unshift({ ...run, actor: { login: 'me' } }, { ...run, head_branch: 'feature/9' }, { ...run, head_sha: 'other' }); await report(t.api, begun, t.o); expect(t.did.at(-1)).toBe('s1m2 pending');
  });
  it('leaves what is a draft or on hold by now, and starts nothing for a push of the session\'s own', async () => {
    for (const o of [{ draft: true }, { labels: [{ name: 'hold' }] }]) { const t = town([{}]); t.move(); await keepUp(t.api, t.o); Object.assign(t.all[0], o); const n = t.did.length; expect(await resume(t.api, t.o)).toHaveLength(0); expect(t.did).toHaveLength(n); }
    const t = town([{}]); t.runs.length = 0; expect(await resume(t.api, t.o)).toHaveLength(0); expect(t.did).toEqual([]);
  });
  it('only says what it would do, in a dry run', async () => {
    const t = town([{ approved: true, has: 2 }, {}]); t.move(); const said: string[] = []; expect(await main(t.api, { ...t.o, dry: true, log: (x: string) => said.push(x) })).toBe(true);
    expect(t.did).toEqual([]); expect(t.statuses).toEqual({}); expect(said.join()).toMatch(/would merge[\s\S]*#2 would have main brought in/);
  });
  it('waits for checks that run, and vouches for none that did not end', async () => {
    const t = town([{}]); t.move(); const begun = await keepUp(t.api, t.o); t.runs[0].status = 'in_progress'; await report(t.api, begun, t.o); expect(t.did.at(-1)).toBe('s1m2 pending');
  });
});
