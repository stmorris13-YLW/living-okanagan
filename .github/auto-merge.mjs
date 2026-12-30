// Merges the pull requests that the user has approved and that pass their checks. .github/workflows/auto-merge.yml runs it,
// always as it stands on main, so a pull request cannot change how it is judged. It never runs or reads out a pull request's code.
//
// The approval is the label "merge-approved", put on by the owner's own hand on GitHub. Agents act on GitHub under the owner's
// name, but through an app, and GitHub notes which: a label that came through an app is no approval, whoever's name it bears.
// What GitHub cannot tell apart: an agent on the owner's own computer that uses the owner's own login or token.
//
// GitHub merges only a branch that holds all of main, so each merge puts every other pull request behind. This brings main into
// those that are ready, and has them checked again: see `stale` and `keepUp`. An approval outlives that, and nothing else.
//
// Every run looks at all open pull requests to main, oldest first. What stands in the way of each is shown on it as the
// status "auto-merge". With DRY_RUN=1 it only says what it would do.
import { pathToFileURL } from 'node:url';

export const MAIN = 'main', CHECK = 'check.yml', HOLD = 'hold', APPROVED = 'merge-approved', REGISTER = 'docs/WORKTREE-REGISTER.md';
/** This workflow's own name on GitHub, and the check that the protection of main asks for (check.yml). */
export const ROBOT = 'github-actions[bot]', PASSED = 'passed';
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

/** Whether a push was this workflow bringing main in, and nothing else: its own hand, and a merge of what was there with a commit of main.
 *  A workflow that can push as it does could as well merge to main itself, so its name is trusted here no further than it is anyway. */
export async function broughtMain(api, push) {
  if (push.activity_type !== 'push' || push.actor?.login !== ROBOT) return false;
  const { parents } = await api(`commits/${push.after}`);
  return parents.length === 2 && parents[0].sha === push.before && (await api(`compare/${parents[1].sha}...${MAIN}?per_page=1`)).behind_by === 0;
}

/** The approval of pull request `n`: when it was given, or what is wrong with it. It covers what the pull request was then, so
 *  nothing but main, brought in by this workflow, may have reached its branch since, by GitHub's own record of pushes, and it may
 *  not have been turned to another base. */
export async function approval(api, n, { owner, branch, sha }) {
  const events = [], when = (t) => Date.parse(t);
  for (let page = 1; ; page++) { const p = await api(`issues/${n}/events?per_page=100&page=${page}`); events.push(...p); if (p.length < 100) break; }
  const given = events.findLast((e) => e.event === 'labeled' && e.label?.name.toLowerCase() === APPROVED);
  if (!given) return { wrong: 'GitHub does not say who approved it' };
  // `null` is GitHub's word for "no app". A missing field is not: what cannot be told is no approval
  if (given.actor?.login !== owner || given.performed_via_github_app !== null) return { wrong: `an agent put on "${APPROVED}": only your own hand counts` };
  const pushes = await api(`activity?ref=${encodeURIComponent('refs/heads/' + branch)}&per_page=100`); // newest first
  if (!pushes.length) return { wrong: 'GitHub does not say when it was last pushed to: merge by hand' };
  if (pushes[0].after !== sha) return { wrong: 'GitHub has not recorded its last push yet: looked at again' }; // or the newest push would go unseen
  const before = pushes.findIndex((p) => when(given.created_at) > when(p.timestamp)), since = before < 0 ? pushes : pushes.slice(0, before);
  let changed = before < 0; // the push that the approval saw has to be in the list, or what came after it is not known
  for (const p of since) changed ||= !(await broughtMain(api, p));
  if (changed || events.some((e) => e.event === 'base_ref_changed' && !(when(e.created_at) < when(given.created_at)))) return { wrong: `it changed after you approved it: ${AGAIN}` };
  return { at: when(given.created_at) };
}

/** What this workflow leaves alone altogether: why, or null. */
function apart(pr) {
  const repo = pr.base.repo;
  if (pr.state !== 'open') return no('it is closed', true);
  if (pr.draft) return no('it is a draft', true);
  if (pr.base.ref !== MAIN) return no(`it does not go to ${MAIN}`, true);
  // the repository is public: anyone can open a pull request, and what reaches main goes live
  if (pr.head.repo?.full_name !== repo.full_name || pr.user.login !== repo.owner.login) return no('not from the owner of this repository: merge by hand');
  if (pr.labels.some((l) => l.name.toLowerCase() === HOLD)) return no(`it has the label "${HOLD}"`);
  return null;
}

/** The newest checks of this pull request's own last commit. The same commit may stand in another one, of another branch, base or
 *  repository. Those that this workflow started count too: they ran on the branch alone, which holds all of main or is not merged.
 *  For its push GitHub also notes a run that waits for someone's leave and never began (`action_required`): that one says nothing. */
async function checks(api, pr) {
  const { workflow_runs: runs } = await api(`actions/workflows/${CHECK}/runs?head_sha=${pr.head.sha}&per_page=100`);
  return runs.find((r) => !(r.actor?.login === ROBOT && r.conclusion === 'action_required') && r.head_branch === pr.head.ref && r.head_repository?.full_name === pr.base.repo.full_name
    && (r.event === 'pull_request' ? !r.pull_requests?.length || r.pull_requests.some((p) => p.number === pr.number) : started(r)));
}
const started = (r) => r.event === 'workflow_dispatch' && r.actor?.login === ROBOT;

/** Pull request `n`, once GitHub has worked out whether it conflicts with main, which it does when asked. */
async function settled(api, n, wait) {
  let pr = await api(`pulls/${n}`);
  for (let i = 0; pr.state === 'open' && pr.mergeable === null && i < 5; i++) { await sleep(wait); pr = await api(`pulls/${n}`); }
  return pr;
}

/** Whether pull request `n` may be merged now, and if not, why. `api(path)` reads from this repository on GitHub. */
export async function judge(api, n, { wait = 3000 } = {}) {
  let pr = await api(`pulls/${n}`);
  const repo = pr.base.repo, sha = pr.head.sha, out = apart(pr); if (out) return out;

  const files = [];
  for (let page = 1; ; page++) { const p = await api(`pulls/${n}/files?per_page=100&page=${page}`); files.push(...p.flatMap((f) => [f.filename, f.previous_filename].filter(Boolean))); if (p.length < 100) break; }
  if (pr.changed_files >= 3000) return no('too many files to look through: merge by hand'); // GitHub lists no more than that
  const hand = byHand(files); if (hand) return no(`merge by hand: it changes ${hand}`);

  const approved = () => pr.labels.some((l) => l.name.toLowerCase() === APPROVED);
  if (!approved()) return no(`waits for your approval: add the label "${APPROVED}" yourself, here on GitHub`);

  const run = await checks(api, pr);
  if (!run) return no('no checks have run on its last commit');
  if (run.status !== 'completed') return no('its checks are running');
  if (run.conclusion !== 'success') return no(`its checks did not pass (${run.conclusion})`);

  const yes = await approval(api, n, { owner: repo.owner.login, branch: pr.head.ref, sha }); if (yes.wrong) return no(yes.wrong);
  // The label sets the checks off again: those from before it may have joined the branch with another base, or an older main
  if (!(Date.parse(run.created_at) >= yes.at)) return no(`waits for the checks that your approval sets off. If none come, ${AGAIN}`);

  const main = await api(`commits/${MAIN}`), cmp = await api(`compare/${main.sha}...${sha}?per_page=1`);
  if (files.includes(REGISTER)) {
    const at = (ref) => api(`contents/${REGISTER}?ref=${ref}`, { raw: true });
    if (roles(await at(sha)) !== roles(await at(cmp.merge_base_commit.sha))) return no('merge by hand: it changes the roles in the register');
  }
  pr = await settled(api, n, wait);
  const since = apart(pr) ?? (approved() ? null : no('its approval was taken off')); if (since) return since; // while it was looked at
  if (pr.mergeable === null) return no('GitHub has not said whether it conflicts with main');
  if (!pr.mergeable) return no('it conflicts with main');
  if (pr.head.sha !== sha) return no('it has new commits');
  // GitHub refuses a branch that lacks some of main, and rightly: nobody has tested what would go live. `keepUp` brings it in
  if (cmp.behind_by > 0) return no('main has moved: it is brought in by itself, and checked again');
  return { merge: true, why: 'approved by the user, and its checks passed', sha };
}

/** Pull request `n`, if main is to be brought into it: it is ready, its own checks passed, it lacks some of main and does not conflict.
 *  Approved or not, and also one that the user merges by hand: they press Merge, and need not press "Update branch" first. */
export async function stale(api, n, { wait = 3000 } = {}) {
  const pr = await settled(api, n, wait);
  if (apart(pr) || pr.mergeable === false) return null; // a conflict is for the session whose branch it is
  if (pr.mergeable === null) throw new Error('GitHub has not said whether it conflicts with main');
  if ((await checks(api, pr))?.conclusion !== 'success') return null;
  return (await api(`compare/${MAIN}...${pr.head.sha}?per_page=1`)).behind_by > 0 ? pr : null;
}

const start = (api, ref) => api(`actions/workflows/${CHECK}/dispatches`, { method: 'POST', body: { ref } });
/** Tells GitHub how checks went that this workflow started, under the name that the protection of main asks for. */
const vouch = (api, sha, run) => say(api, sha, PASSED, run.conclusion === 'success' ? 'success' : 'failure', run.conclusion === 'success' ? 'Every check passed, with main as it was brought in' : `The checks did not pass (${run.conclusion})`, run.html_url);

/** Takes up what was left undone when a run was cut off or GitHub did not answer: main brought in and its checks not started, or
 *  cancelled; or `passed` not told, or told otherwise than the newest checks went. Returns those to wait for. */
export async function resume(api, { wait, log = console.log, restarted = new Map() } = {}) {
  const begun = [];
  for (const { number: n } of await openOnes(api)) {
    try {
      const pr = await settled(api, n, wait); if (apart(pr)) continue;
      const sha = pr.head.sha, ref = pr.head.ref, told = (await api(`commits/${sha}/status`)).statuses.find((s) => s.context === PASSED);
      const run = await checks(api, pr);
      const times = restarted.get(sha) ?? 0; // whoever cancels them twice means it
      if (run ? started(run) && run.conclusion === 'cancelled' && times < 2 : told || (await api(`commits/${sha}`)).author?.login === ROBOT) {
        restarted.set(sha, times + 1); await say(api, sha, PASSED, 'pending', 'Main was brought in: checking again'); await start(api, ref); begun.push({ n, ref, sha });
      } else if (!run || !told && !started(run)) continue; // the checks of a pull request speak for themselves
      else if (run.status !== 'completed') { if (started(run)) begun.push({ n, ref, sha }); }
      else if (told?.state !== (run.conclusion === 'success' ? 'success' : 'failure')) { await vouch(api, sha, run); log(`#${n} its checks: ${run.conclusion}`); }
    } catch (e) { log(`#${n} failed: ${e.message}`); begun.failed = true; }
  }
  return begun;
}

/** Brings main into every pull request that is `stale`, and starts its checks. GitHub starts none for what a workflow pushes, and does
 *  not count those that a workflow starts: so `report` tells GitHub how they went. Returns the ones started. */
export async function keepUp(api, { wait, log = console.log } = {}) {
  const begun = [];
  for (const { number: n } of await openOnes(api)) {
    try {
      const pr = await stale(api, n, { wait }); if (!pr) continue;
      const ref = pr.head.ref;
      let made;
      try { made = await api('merges', { method: 'POST', body: { base: ref, head: MAIN, commit_message: `Merge branch '${MAIN}' into ${ref}` } }); }
      catch (e) {
        // no answer is not a no, and neither is "too many requests", which GitHub may also say with 403: tried again
        if (![403, 404, 409, 422].includes(e.status) || /rate limit|too many|abuse/i.test(e.message)) throw e;
        log(`#${n} main could not be brought in: ${e.message}`);
        // a conflict is the session's. Otherwise, as a rule: a workflow may not bring in a change to the workflows
        await tell(api, pr.head.sha, 'pending', e.status === 409 ? 'Not merged: it conflicts with main' : 'Main has moved, and GitHub does not let this workflow bring it in: press "Update branch"'); continue;
      }
      if (!made) continue; // it holds all of main already
      await say(api, made.sha, PASSED, 'pending', 'Main was brought in: checking again');
      await start(api, ref);
      log(`#${n} main brought in: ${made.sha}`); begun.push({ n, ref, sha: made.sha });
    } catch (e) { log(`#${n} failed: ${e.message}`); begun.failed = true; }
  }
  return begun;
}

/** Waits for the checks that were started here, and tells GitHub how each went. */
export async function report(api, begun, { every = 20000, tries = 45, log = console.log } = {}) {
  let left = begun;
  for (let i = 0; left.length && i < tries; i++) {
    await sleep(every);
    const still = [];
    let runs = []; // asked for all at once: GitHub answers a workflow 1,000 times an hour
    try { runs = (await api(`actions/workflows/${CHECK}/runs?event=workflow_dispatch&per_page=100`)).workflow_runs; } catch (e) { log(e.message); } // asked again
    for (const b of left) {
      const run = runs.find((r) => r.head_sha === b.sha && r.head_branch === b.ref && started(r));
      if (run?.status !== 'completed') { still.push(b); continue; }
      if (run.conclusion === 'cancelled') { log(`#${b.n} its checks were cancelled: started again`); continue; } // by `resume`
      await vouch(api, b.sha, run);
      log(`#${b.n} checked again: ${run.conclusion}`);
    }
    left = still;
  }
  for (const b of left) log(`#${b.n} its checks did not end in time: the next run looks again`);
}

const openOnes = (api) => api(`pulls?state=open&base=${MAIN}&sort=created&direction=asc&per_page=100`);
const short = (text) => (text.length > 140 ? text.slice(0, 139) + '…' : text); // GitHub takes no more
const say = (api, sha, context, state, text, target_url) => api(`statuses/${sha}`, { method: 'POST', body: { context, state, description: short(text), target_url } });
async function tell(api, sha, state, text) {
  const last = (await api(`commits/${sha}/status`)).statuses.find((s) => s.context === 'auto-merge');
  if (last?.state !== state || last.description !== short(text)) await say(api, sha, 'auto-merge', state, text);
}

/** Merges what may be, brings main into the rest, waits for their checks, and begins again, until nothing is left to do. It waits here
 *  because GitHub does not call this workflow when checks end that it started itself. */
export async function work(api, { minutes = 40, again = 3, ...o } = {}) {
  const end = Date.now() + minutes * 60000; // what is left then, the next run takes up: the workflow has a clock of its own
  const log = o.log ?? console.log; o.restarted = new Map();
  for (let bad = 0; ;) {
    const late = Date.now() >= end;
    let left = [], out = [], begun = [], failed = false;
    try { left = await resume(api, o); out = await sweep(api, o); if (!late) begun = await keepUp(api, o); } catch (e) { log(`failed: ${e.message}`); failed = true; } // not even the list of what is open
    failed ||= !!left.failed || !!begun.failed || out.some((r) => r.failed);
    bad = !failed ? 0 : out.some((r) => r.merged) ? 1 : bad + 1; // one that keeps failing does not end it while others get through
    if (late || bad >= again || !failed && !left.length && !begun.length) return !failed;
    if (left.length || begun.length) await report(api, [...left, ...begun], o); else await sleep(o.every ?? 15000); // GitHub may only be slow
  }
}

/** Looks at every open pull request, and merges what may be. Returns what became of each. */
export async function sweep(api, { dry = false, wait, log = console.log } = {}) {
  const out = [], open = await openOnes(api);
  for (const { number: n, title, head } of open) {
    let r;
    try {
      r = await judge(api, n, { wait });
      if (r.merge && !dry) {
        // `sha`: GitHub refuses if anything was pushed since it was judged
        await api(`pulls/${n}/merge`, { method: 'PUT', body: { merge_method: 'merge', sha: r.sha } });
        r.merged = true;
      }
      if (!r.quiet && !dry) await tell(api, head.sha, r.merge ? 'success' : 'pending', (r.merge ? 'Merged: ' : 'Not merged: ') + r.why);
    } catch (e) { // one that goes wrong does not hold up the rest
      if (r?.merge && !r.merged && !dry) await tell(api, head.sha, 'pending', `Not merged: GitHub refused it, and is asked again: ${e.message}`).catch(() => {});
      r = { ...r, why: `failed: ${e.message}`, failed: true };
    }
    out.push({ n, ...r });
    log(`#${n} ${title}\n   ${r.failed ? r.why : r.merge ? (dry ? 'would merge' : 'merged') + ': ' + r.why : 'left alone: ' + r.why}`);
  }
  if (!open.length) log('No open pull requests.');
  // GitHub starts no workflow for a push made with a workflow's own token, so main's checks are asked for
  if (out.some((r) => r.merged)) {
    try { await start(api, MAIN).catch(() => start(api, MAIN)); } catch (e) { log(`The checks on ${MAIN} could not be started: ${e.message}`); } // the others go on
  }
  return out;
}

export const github = (repo, token) => async (path, { method = 'GET', body, raw } = {}) => {
  const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    method, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30000),
    headers: { authorization: `Bearer ${token}`, accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' },
  });
  const t = await r.text();
  if (!r.ok) throw Object.assign(new Error(`${method} ${path.split('?')[0]}: ${r.status} ${t.slice(0, 200)}`), { status: r.status });
  return raw ? t : t ? JSON.parse(t) : null;
};

/** One run of the workflow. Returns whether all went well. */
export async function main(api, { dry, ...o } = {}) {
  if (!dry) return work(api, o);
  const log = o.log ?? console.log, out = await sweep(api, { ...o, dry: true });
  for (const { number: n } of await openOnes(api)) { try { if (await stale(api, n, o)) log(`#${n} would have main brought in`); } catch (e) { log(`#${n} ${e.message}`); } }
  return !out.some((r) => r.failed);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, DRY_RUN } = process.env;
  if (!repo || !token) { console.error('GITHUB_REPOSITORY and GITHUB_TOKEN are needed'); process.exit(2); }
  if (!(await main(github(repo, token), { dry: /^(1|true)$/.test(DRY_RUN ?? '') }))) process.exitCode = 1;
}
