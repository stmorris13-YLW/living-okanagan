// Merges the pull requests that the user has approved and that pass their checks. .github/workflows/auto-merge.yml runs it,
// always as it stands on main, so a pull request cannot change how it is judged. It never runs or reads out a pull request's code.
//
// The approval is the label "merge-approved", put on by the owner's own hand on GitHub. Agents act on GitHub under the owner's
// name, but through an app, and GitHub notes which: a label that came through an app is no approval, whoever's name it bears.
// What GitHub cannot tell apart: an agent on the owner's own computer that uses the owner's own login or token.
//
// Every run looks at all open pull requests to main, oldest first. What stands in the way of each is shown on it as the
// status "auto-merge". With DRY_RUN=1 it only says what it would do.
import { pathToFileURL } from 'node:url';

export const MAIN = 'main', CHECK = 'check.yml', HOLD = 'hold', APPROVED = 'merge-approved', REGISTER = 'docs/WORKTREE-REGISTER.md';
const AGAIN = `take "${APPROVED}" off and put it on again`;

/** What only the user merges, by hand: whatever judges pull requests or says who may do what, how the site is deployed, and the map releases. */
const BY_HAND = [
  [/^(\.github\/(workflows\/|rulesets\/|auto-merge\.mjs$)|tools\/governance(\.mjs$|\/))/, 'the checks or this agent'],
  [/^(\.claude\/|CLAUDE\.md$|AGENTS\.md$|docs\/WORKTREE-PROTOCOL\.md$)/, 'the rules or hooks'],
  [/^render\.yaml$/, 'how the site is deployed'],
  [/^cities\/[^/]+\/tiles\.env$/, 'the released map'],
];
export const byHand = (files) => { for (const [re, what] of BY_HAND) { const f = files.find((x) => re.test(x)); if (f) return `${what} (${f})`; } return null; };
/** The register's "Roles", which count as they stand on main: nobody gets one by an automatic merge. */
export const roles = (text) => /^## Roles\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text ?? '')?.[1].trim() ?? '';

const no = (why, quiet = false) => ({ merge: false, why, quiet }), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** The approval of pull request `n`: when it was given, or what is wrong with it. It covers what the pull request was then, so
 *  nothing may have reached its branch since, by GitHub's own record of pushes, and it may not have been turned to another base. */
export async function approval(api, n, { owner, branch }) {
  const events = [], when = (t) => Date.parse(t);
  for (let page = 1; ; page++) { const p = await api(`issues/${n}/events?per_page=100&page=${page}`); events.push(...p); if (p.length < 100) break; }
  const given = events.findLast((e) => e.event === 'labeled' && e.label?.name.toLowerCase() === APPROVED);
  if (!given) return { wrong: 'GitHub does not say who approved it' };
  // `null` is GitHub's word for "no app". A missing field is not: what cannot be told is no approval
  if (given.actor?.login !== owner || given.performed_via_github_app !== null) return { wrong: `an agent put on "${APPROVED}": only your own hand counts` };
  const [last] = await api(`activity?ref=${encodeURIComponent('refs/heads/' + branch)}&per_page=1`); // newest first
  if (!last) return { wrong: 'GitHub does not say when it was last pushed to: merge by hand' };
  if (!(when(given.created_at) > when(last.timestamp)) || events.some((e) => e.event === 'base_ref_changed' && !(when(e.created_at) < when(given.created_at)))) return { wrong: `it changed after you approved it: ${AGAIN}` };
  return { at: when(given.created_at) };
}

/** Whether pull request `n` may be merged now, and if not, why. `api(path)` reads from this repository on GitHub. */
export async function judge(api, n, { wait = 3000 } = {}) {
  let pr = await api(`pulls/${n}`);
  const repo = pr.base.repo, sha = pr.head.sha;
  if (pr.state !== 'open') return no('it is closed', true);
  if (pr.draft) return no('it is a draft', true);
  if (pr.base.ref !== MAIN) return no(`it does not go to ${MAIN}`, true);
  // the repository is public: anyone can open a pull request, and what reaches main goes live
  if (pr.head.repo?.full_name !== repo.full_name || pr.user.login !== repo.owner.login) return no('not from the owner of this repository: merge by hand');
  if (pr.labels.some((l) => l.name.toLowerCase() === HOLD)) return no(`it has the label "${HOLD}"`);

  const files = [];
  for (let page = 1; ; page++) { const p = await api(`pulls/${n}/files?per_page=100&page=${page}`); files.push(...p.flatMap((f) => [f.filename, f.previous_filename].filter(Boolean))); if (p.length < 100) break; }
  if (pr.changed_files >= 3000) return no('too many files to look through: merge by hand'); // GitHub lists no more than that
  const hand = byHand(files); if (hand) return no(`merge by hand: it changes ${hand}`);

  if (!pr.labels.some((l) => l.name.toLowerCase() === APPROVED)) return no(`waits for your approval: add the label "${APPROVED}" yourself, here on GitHub`);

  // the newest of this pull request's own: the same commit may stand in another one, of another branch, base or repository
  const run = (await api(`actions/workflows/${CHECK}/runs?event=pull_request&head_sha=${sha}&per_page=100`)).workflow_runs
    .find((r) => r.head_branch === pr.head.ref && r.head_repository?.full_name === repo.full_name && (!r.pull_requests?.length || r.pull_requests.some((p) => p.number === n)));
  if (!run) return no('no checks have run on its last commit');
  if (run.status !== 'completed') return no('its checks are running');
  if (run.conclusion !== 'success') return no(`its checks did not pass (${run.conclusion})`);

  const yes = await approval(api, n, { owner: repo.owner.login, branch: pr.head.ref }); if (yes.wrong) return no(yes.wrong);
  // The label sets the checks off again: those from before it may have joined the branch with another base, or an older main
  if (!(Date.parse(run.created_at) >= yes.at)) return no(`waits for the checks that your approval sets off. If none come, ${AGAIN}`);

  // The checks ran on the branch joined with main as main was then. If main has moved, nobody has tested what would go live.
  const main = await api(`commits/${MAIN}`), cmp = await api(`compare/${main.sha}...${sha}?per_page=1`);
  if (cmp.behind_by > 0 && !(Date.parse(main.commit.committer.date) < Date.parse(run.created_at))) return no(`main has moved since its checks: ${AGAIN}, which checks it with main as it is`);

  if (files.includes(REGISTER)) {
    const at = (ref) => api(`contents/${REGISTER}?ref=${ref}`, { raw: true });
    if (roles(await at(sha)) !== roles(await at(cmp.merge_base_commit.sha))) return no('merge by hand: it changes the roles in the register');
  }
  for (let i = 0; pr.mergeable === null && i < 5; i++) { await sleep(wait); pr = await api(`pulls/${n}`); } // GitHub works this out when asked
  if (pr.mergeable === null) return no('GitHub has not said whether it conflicts with main');
  if (!pr.mergeable) return no('it conflicts with main');
  if (pr.head.sha !== sha) return no('it has new commits');
  return { merge: true, why: 'approved by the user, and its checks passed', sha };
}

/** Looks at every open pull request, and merges what may be. Returns what became of each. */
export async function sweep(api, { dry = false, wait, log = console.log } = {}) {
  const out = [], open = await api(`pulls?state=open&base=${MAIN}&sort=created&direction=asc&per_page=100`);
  const tell = async (sha, state, text) => {
    if (dry) return;
    const description = text.length > 140 ? text.slice(0, 139) + '…' : text; // GitHub takes no more
    const last = (await api(`commits/${sha}/status`)).statuses.find((s) => s.context === 'auto-merge');
    if (last?.state !== state || last.description !== description) await api(`statuses/${sha}`, { method: 'POST', body: { context: 'auto-merge', state, description } });
  };
  for (const { number: n, title, head } of open) {
    let r;
    try {
      r = await judge(api, n, { wait });
      if (r.merge && !dry) {
        // `sha`: GitHub refuses if anything was pushed since it was judged
        await api(`pulls/${n}/merge`, { method: 'PUT', body: { merge_method: 'merge', sha: r.sha } });
        r.merged = true;
      }
      if (!r.quiet) await tell(head.sha, r.merge ? 'success' : 'pending', (r.merge ? 'Merged: ' : 'Not merged: ') + r.why);
    } catch (e) { r = { ...r, why: `failed: ${e.message}`, failed: true }; } // one that goes wrong does not hold up the rest
    out.push({ n, ...r });
    log(`#${n} ${title}\n   ${r.failed ? r.why : r.merge ? (dry ? 'would merge' : 'merged') + ': ' + r.why : 'left alone: ' + r.why}`);
  }
  if (!open.length) log('No open pull requests.');
  // GitHub starts no workflow for a push made with a workflow's own token, so main's checks are asked for
  if (out.some((r) => r.merged)) await api(`actions/workflows/${CHECK}/dispatches`, { method: 'POST', body: { ref: MAIN } });
  return out;
}

export const github = (repo, token) => async (path, { method = 'GET', body, raw } = {}) => {
  const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    method, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30000),
    headers: { authorization: `Bearer ${token}`, accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path.split('?')[0]}: ${r.status} ${t.slice(0, 200)}`);
  return raw ? t : t ? JSON.parse(t) : null;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, DRY_RUN } = process.env;
  if (!repo || !token) { console.error('GITHUB_REPOSITORY and GITHUB_TOKEN are needed'); process.exit(2); }
  const out = await sweep(github(repo, token), { dry: /^(1|true)$/.test(DRY_RUN ?? '') });
  if (out.some((r) => r.failed)) process.exitCode = 1;
}
