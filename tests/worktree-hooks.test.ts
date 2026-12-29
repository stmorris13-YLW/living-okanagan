// The hooks in .claude/hooks, run as Claude Code runs them: a JSON message on stdin, and the exit code and output read back.
// Each test has real git repositories in a temporary folder: a stand-in for GitHub, and checkouts of it.
import { execFileSync, spawn } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const HOOKS = resolve('.claude/hooks'), REGISTER = 'docs/WORKTREE-REGISTER.md', STREAMS = 'docs/workstreams';
const root = realpathSync(mkdtempSync(join(tmpdir(), 'worktree-hooks-')));
const env: NodeJS.ProcessEnv = { PATH: join(root, 'bin') + ':' + process.env.PATH, HOME: root, GIT_CONFIG_GLOBAL: join(root, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1' };
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const put = (cwd: string, path: string, text = path + '\n') => { mkdirSync(dirname(join(cwd, path)), { recursive: true }); writeFileSync(join(cwd, path), text); };
const save = (cwd: string, path: string, text?: string) => { put(cwd, path, text); git(cwd, 'add', '-A'); git(cwd, 'commit', '-qm', path); };

type Out = { code: number; err: string; raw: string; json?: any; note: string; ask?: string };
function run(command: string, args: string[], cwd: string, input: string, more = {}): Promise<Out> {
  return new Promise((ok, no) => {
    const p = spawn(command, args, { cwd, env: { ...env, ...more } }); let raw = '', err = '';
    p.stdout.on('data', (d) => (raw += d)); p.stderr.on('data', (d) => (err += d)); p.on('error', no); p.stdin.on('error', () => {});
    p.on('close', (code) => { const json = raw ? JSON.parse(raw) : undefined, h = json?.hookSpecificOutput; ok({ code: code!, err, raw, json, note: h?.additionalContext ?? '', ask: h?.permissionDecision === 'ask' ? h.permissionDecisionReason : undefined }); });
    p.stdin.end(input);
  });
}
const message = (cwd: string, command: string) => JSON.stringify({ session_id: 's', transcript_path: '/dev/null', cwd, permission_mode: 'default', hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command, description: 'x' }, tool_use_id: 't' });
const guard = (cwd: string, command: string) => run(process.execPath, [join(HOOKS, 'worktree-guard.mjs')], cwd, message(cwd, command));
const start = async (cwd: string, source = 'startup') => (await run(process.execPath, [join(HOOKS, 'session-start.mjs')], cwd, JSON.stringify({ session_id: 's', cwd, hook_event_name: 'SessionStart', source }))).note;
/** every command in the list ends the same way; a wrong one is named */
async function all(cwd: string, want: 'allowed' | 'blocked' | 'asked', commands: string[]) {
  const got = await Promise.all(commands.map(async (c) => { const r = await guard(cwd, c); return [c, r.code === 2 ? 'blocked' : r.code ? `failed ${r.code} ${r.err}` : r.ask ? 'asked' : 'allowed']; }));
  expect(got).toEqual(commands.map((c) => [c, want]));
}

const entry = (id: string, branch: string, more: Record<string, string> = {}) => `### ${id}\n\n| Field | Value |\n|---|---|\n` + Object.entries({ Task: 'a task', Status: 'active', Kind: 'new', Branch: `\`${branch}\``, Owner: 'a session', Owns: `\`${id.toLowerCase()}/\``, Interfaces: 'none', ...more }).filter(([, v]) => v).map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n\n';
const own = (id: string) => `${STREAMS}/${id}.md`;
/** the same entry as a workstream's own file has it */
const file = (id: string, branch: string, more: Record<string, string> = {}) => entry(id, branch, more).replace('### ', '# ');
const roles = (integration = 'not designated', tiles = 'not designated') => `# Register\n\n| Role | Who |\n|---|---|\n| Integration owner | ${integration} |\n| Map-release owner | ${tiles} |\n\n## Workstreams\n\n`;
const OLD = { Kind: 'transition', Owner: 'unknown', Owns: 'not agreed', Interfaces: '' };
/** the register as it was before each workstream had a file, which branches from before then still have */
const BEFORE = roles() + entry('WS-MINE', 'feature/mine') + entry('WS-OTHER', 'feature/other') + entry('WS-OLD', 'feature/old', OLD);

let n = 0, hub: string, me: string; // hub: what GitHub holds. me: a checkout on feature/mine
let made: string;
const url = (d: string) => join(d, 'stmorris13-YLW/living-okanagan.git');
function build(d: string) {
  hub = url(d); me = join(d, 'work'); mkdirSync(hub, { recursive: true }); git(hub, 'init', '-q', '--bare');
  const seed = join(d, 'seed'); git(d, 'clone', '-q', hub, seed);
  put(seed, REGISTER, roles()); put(seed, own('WS-MINE'), file('WS-MINE', 'feature/mine')); put(seed, own('WS-OTHER'), file('WS-OTHER', 'feature/other')); put(seed, own('WS-OLD'), file('WS-OLD', 'feature/old', OLD)); put(seed, `${STREAMS}/TEMPLATE.md`, file('WS-NAME', 'your/branch')); put(seed, 'package.json', '{}\n'); put(seed, 'cities/kelowna/tiles.env', 'A=1\n'); save(seed, 'web/src/main.ts'); git(seed, 'push', '-q', 'origin', 'main');
  git(seed, 'switch', '-q', '--orphan', 'tiles'); save(seed, 'map.tar'); git(seed, 'push', '-q', 'origin', 'tiles');
  git(seed, 'switch', '-q', '-c', 'feature/other', 'main'); save(seed, 'web/src/main.ts', 'theirs\n'); save(seed, 'ws-other/a.ts'); git(seed, 'push', '-q', 'origin', 'feature/other'); git(seed, 'switch', '-q', 'main');
}
/** what `ps` says is running: a stand-in, so that a real bake or another run of these tests is not seen */
const running = (lines: string) => writeFileSync(join(root, 'running'), lines);
beforeAll(() => {
  put(root, 'bin/ps', '#!/bin/sh\ncat "$HOME/running"\n'); chmodSync(join(root, 'bin/ps'), 0o755); running('');
  writeFileSync(env.GIT_CONFIG_GLOBAL!, '[user]\n name = T\n email = t@example.com\n[init]\n defaultBranch = main\n[commit]\n gpgsign = false\n[advice]\n detachedHead = false\n');
  made = join(root, 'made'); mkdirSync(made); build(made);
});
afterAll(() => rmSync(root, { recursive: true, force: true }), 60_000);
beforeEach(() => {
  const d = join(root, `t${++n}`); cpSync(made, d, { recursive: true }); hub = url(d); me = join(d, 'work');
  git(join(d, 'seed'), 'remote', 'set-url', 'origin', hub);
  git(d, 'clone', '-q', hub, me); git(me, 'switch', '-q', '-c', 'feature/mine', '--no-track', 'origin/main'); git(me, 'fetch', '-q', 'origin');
});
const seed = () => join(dirname(me), 'seed');
/** main moves on by some commits, and `me` hears of it */
const advance = (count: number, path = 'elsewhere.ts') => { for (let i = 0; i < count; i++) save(seed(), path, `${i}\n`); git(seed(), 'push', '-q', 'origin', 'main'); git(me, 'fetch', '-q', 'origin'); };
/** as if everything here last heard from GitHub so many hours ago */
function age(hours: number, cwd = me) {
  const t = Date.now() / 1000 - hours * 3600, dir = join(cwd, '.git');
  if (existsSync(join(dir, 'FETCH_HEAD'))) utimesSync(join(dir, 'FETCH_HEAD'), t, t);
  for (const f of ['logs/HEAD', 'logs/refs/remotes/origin/main']) if (existsSync(join(dir, f))) writeFileSync(join(dir, f), readFileSync(join(dir, f), 'utf8').replace(/> \d+ /g, `> ${Math.round(t)} `));
}
const WORK = ['git commit -m "work"', 'npm run build', 'CITY=kelowna npm run build', 'npm run bake', 'npm install left-pad'];
const LOOK = ['git status', 'git diff origin/main...HEAD', 'git log --oneline -5 main', 'git show origin/main:package.json', 'git branch -a', 'git fetch origin', 'git worktree list', 'git ls-remote origin', 'git merge-base origin/main HEAD', 'git stash list', 'ls -la', 'cat docs/WORKTREE-REGISTER.md', 'npm test', 'npm run typecheck', 'CITY=kelowna npm test', 'npx vitest run tests/city.test.ts', 'python3 tools/bake/test_detail.py', 'npm ci', 'gh api repos/stmorris13-ylw/living-okanagan/pulls'];

describe('the report at the start of a session', () => {
  it('says which repository, branch and worktree this is', async () => {
    const s = await start(me);
    for (const x of ['Repository: stmorris13-YLW/living-okanagan', `Worktree: ${me}`, 'Branch: feature/mine', `HEAD: ${git(me, 'rev-parse', 'HEAD')}`, 'Working tree: clean', '0 ahead, 0 behind', 'Workstream WS-MINE']) expect(s).toContain(x);
  });
  it('knows a checkout of something else', async () => { git(me, 'remote', 'set-url', 'origin', 'https://github.com/someone/else.git'); expect(await start(me)).toContain('NOT stmorris13-YLW/living-okanagan'); });
  it('finds uncommitted work of every kind', async () => {
    put(me, 'package.json', '{"a":1}\n'); put(me, 'a.ts'); git(me, 'add', 'a.ts'); put(me, 'b.ts');
    const s = await start(me); expect(s).toContain('NOT CLEAN: 1 staged, 1 unstaged, 1 untracked'); expect(s).toContain('Do not reset, stash or clean it');
  });
  it('finds a merge and a rebase under way, and the branch being rebased', async () => {
    save(me, 'web/src/main.ts', 'mine\n'); save(seed(), 'web/src/main.ts', 'main moved\n'); git(seed(), 'push', '-q', 'origin', 'main'); git(me, 'fetch', '-q');
    expect(() => git(me, 'merge', 'origin/main')).toThrow(); expect(await start(me)).toContain('Under way: merge, with conflicts in web/src/main.ts');
    git(me, 'merge', '--abort'); expect(() => git(me, 'rebase', 'origin/main')).toThrow();
    const s = await start(me); expect(s).toContain('Under way: rebase, with conflicts'); expect(s).toContain('Branch: feature/mine');
  });
  it('counts commits ahead and behind', async () => { save(me, 'ws-mine/a.ts'); advance(3); expect(await start(me)).toContain('1 ahead, 3 behind'); });
  it('does without an upstream, a fetch, or a commit', async () => {
    expect(await start(me)).toContain('Upstream: none yet');
    rmSync(join(me, '.git/FETCH_HEAD')); age(1); writeFileSync(join(me, '.git/logs/HEAD'), ''); rmSync(join(me, '.git/logs/refs/remotes'), { recursive: true }); expect(await start(me)).toContain('Main last fetched: unknown');
    const e = join(dirname(me), 'empty'); mkdirSync(e); git(e, 'init', '-q'); git(e, 'remote', 'add', 'origin', hub); const s = await start(e); expect(s).toContain('origin/main: MISSING'); expect(s).toContain('HEAD: unknown');
  });
  it('does not say all is well when only main has been fetched, or a shallow clone cannot compare', async () => {
    const f = join(dirname(me), 'fresh'); git(dirname(me), 'clone', '-q', '--depth', '1', '--single-branch', `file://${hub}`, f); git(f, 'remote', 'set-url', 'origin', hub); git(f, 'config', 'remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*'); git(f, 'switch', '-q', '-c', 'feature/mine'); put(f, 'web/src/main.ts', 'mine\n');
    const s = await start(f); expect(s).toContain('IS UNKNOWN: only main has been fetched'); expect(s).not.toContain('No one else is known'); expect((await guard(f, 'git commit -am x')).note).toContain('Only main has been fetched here');
    git(f, 'fetch', '-q', 'origin'); expect(await start(f)).toContain('WS-OTHER (feature/other) has also changed web/src/main.ts');
    advance(1); const g = join(dirname(me), 'thin'); git(dirname(me), 'clone', '-q', '--depth', '1', '--no-single-branch', `file://${hub}`, g); git(g, 'remote', 'set-url', 'origin', hub); git(g, 'switch', '-q', '-c', 'feature/mine', '--no-track', 'origin/main'); put(g, 'web/src/main.ts', 'mine\n');
    expect(await start(g)).toContain('Could not be compared (shallow clone'); expect((await guard(g, 'git commit -am x')).note).toContain('this clone is shallow: feature/other');
  });
  it('names others who changed the same files, on GitHub and in worktrees here', async () => {
    put(me, 'web/src/main.ts', 'mine\n'); git(me, 'worktree', 'add', '-q', '--no-track', '-b', 'feature/near', '../near', 'origin/main'); put(join(dirname(me), 'near'), 'web/src/main.ts', 'near\n');
    const s = await start(me);
    expect(s).toContain('WS-OTHER (feature/other) has also changed web/src/main.ts'); expect(s).toContain('feature/near has also changed web/src/main.ts'); expect(s).toMatch(/near \[feature\/near\] \(uncommitted work\)/);
  });
  it('tells work from before the register apart from new work', async () => {
    expect(await start(me)).toContain('the full protocol applies'); expect(await start(me)).not.toContain('transition rules');
    git(me, 'switch', '-q', '-c', 'feature/old'); expect(await start(me)).toContain('the transition rules apply');
    git(me, 'switch', '-q', '-c', 'feature/nobody'); expect(await start(me)).toContain('not in the register');
  });
  it('says unknown, and makes nothing up, when a report is missing', async () => {
    git(me, 'switch', '-q', '-c', 'feature/bare'); put(me, own('WS-BARE'), file('WS-BARE', 'feature/bare', { Task: '', Status: '', Owner: '', Owns: '', Interfaces: '' }));
    const s = await start(me); expect(s).toContain('Workstream WS-BARE: unknown'); expect(s).toContain('Status: unknown. Owner: unknown. Owns: unknown'); expect(s).toContain('still lacks: Task, Status, Owner, Owns, Interfaces');
  });
  it('answers every way a session starts, and bad input, in the form Claude Code reads', async () => {
    for (const input of ['startup', 'resume', 'clear', 'compact', 'fork'].map((source) => JSON.stringify({ cwd: me, source })).concat('', 'nonsense', 'null')) {
      const r = await run(process.execPath, [join(HOOKS, 'session-start.mjs')], me, input);
      expect(r.code).toBe(0); expect(r.json.hookSpecificOutput.hookEventName).toBe('SessionStart'); expect(r.note).toContain('Branch: feature/mine'); expect(r.note.length).toBeLessThan(9500);
    }
  });
});

describe('ordinary work goes on', () => {
  it('on a fresh, registered branch', async () => { put(me, 'ws-mine/a.ts'); await all(me, 'allowed', ['git add -A && git commit -m "work"', ...WORK, 'git push -u origin feature/mine', 'git push -u origin HEAD', 'git push', 'git push origin "$(git branch --show-current)"', 'b=feature/mine; git push origin $b', 'git merge origin/main', 'git fetch origin main && git merge --no-edit FETCH_HEAD', 'git rebase origin/main', 'git pull origin main']); });
  it('and looking and testing are never stopped, however old the checkout', async () => {
    advance(16); age(100); await all(me, 'allowed', LOOK);
    git(me, 'switch', '-q', 'main'); await all(me, 'allowed', LOOK);
  });
  it('and words are not mistaken for commands', async () => {
    git(me, 'switch', '-q', 'main'); // where the real thing would be blocked
    await all(me, 'allowed', [
      'echo "git push origin main"', "grep -rn 'git push origin main' docs", 'cat tools/pack-city.sh', 'sed -n 1,20p tools/bake.sh', 'ls tools/bake cities/kelowna/tiles.env', 'sh -n tools/pack-city.sh', 'for f in tools/*.sh; do sh -n "$f"; done', 'python3 tools/count.py tools/bake/bake.py', 'git log --grep "push main"',
      'git log --oneline -- cities/kelowna/tiles.env', 'git diff main -- tools/bake/bake.py', 'git show origin/tiles:README.md', 'git log --merges', 'git config --get push.default', 'git help merge', 'git merge --abort', 'git push --dry-run origin main',
      '# git push origin main\nls', 'cat <<EOF\ngit push origin main\nEOF', "cat > /dev/null <<'EOF'\nit's: git commit -m x\nEOF", 'find . -name "*merge*" -print', 'git branch --merged main', 'git tag', 'git stash show', 'rg "npm run bake" README.md', 'command -v git', 'printf "%s" "$(git log -1 --format=%s)"', 'for f in a b; do echo $f; done', 'case x in a) echo no;; *) echo push main;; esac', 'python3 -c "print(1)"', 'git ls-tree main',
    ]);
  });
  it('and a commit message may say anything', async () => {
    put(me, 'ws-mine/a.ts'); git(me, 'add', '-A');
    await all(me, 'allowed', ['git commit -m "never git push origin main; use tools/pack-city.sh"', 'git commit -m "$(cat <<\'EOF\'\nIt\'s done (git push origin main)\nEOF\n)"', "git commit -F - <<'EOF'\ngit merge origin/feature/other\nEOF"]);
  });
  it('in a scratch repository that has nothing to do with this one', async () => { const s = join(dirname(me), 'scratch'); mkdirSync(s); git(s, 'init', '-q'); await all(s, 'allowed', ['git add -A && git commit -m x', 'npm run build', 'npm install x']); await all(me, 'allowed', [`cd ${s} && git commit -m x`, `git -C ${s} commit -m x`]); });
});

describe('out of date', () => {
  it('a fetch within 24 hours is enough, and an older one is not', async () => { age(23); await all(me, 'allowed', WORK); age(25); await all(me, 'blocked', [...WORK, 'git merge origin/main']); expect((await guard(me, 'npm run build')).err).toContain('last fetched 25 hours ago'); });
  it('a failed fetch, or one of another branch, does not count', async () => {
    age(30); writeFileSync(join(me, '.git/FETCH_HEAD'), ''); await all(me, 'blocked', ['npm run build']);
    git(me, 'fetch', '-q', 'origin', 'feature/other'); await all(me, 'blocked', ['npm run build']); git(me, 'fetch', '-q', 'origin'); await all(me, 'allowed', ['npm run build']);
  });
  it('a fetch in one worktree counts for the others', async () => { const w = join(dirname(me), 'w'); git(me, 'worktree', 'add', '-q', '--no-track', '-b', 'feature/old', w, 'origin/main'); age(30); await all(w, 'blocked', ['npm run build']); git(w, 'fetch', '-q', 'origin'); await all(me, 'allowed', ['npm run build']); });
  it('15 commits behind is allowed, and 16 is not', async () => { advance(15); await all(me, 'allowed', WORK); advance(1); await all(me, 'blocked', WORK); await all(me, 'blocked', WORK.map((c) => `flock -w 900 /tmp/build.lock ${c.replace(/^(\w+=\w+) /, 'env $1 ')}`)); await all(me, 'allowed', ['flock /tmp/l ls', 'flock 9', 'flock -n 9 && ls']); expect((await guard(me, 'npm run build')).err).toContain('16 commits behind'); });
  it('but the way back is always open: save, push, fetch, merge main', async () => { put(me, 'ws-mine/a.ts'); advance(16); await all(me, 'allowed', ['git add -A && git commit -m "checkpoint: before main"', "git commit -am \"$(cat <<'EOF'\ncheckpoint: all of it\nEOF\n)\"", 'git push -u origin feature/mine', 'git merge origin/main']); });
  it('no origin/main at all stops protected work', async () => { git(me, 'update-ref', '-d', 'refs/remotes/origin/main'); await all(me, 'blocked', WORK); await all(me, 'allowed', LOOK); });
});

describe('main, and other people\'s work', () => {
  it('nothing is developed on main', async () => {
    git(me, 'switch', '-q', 'main'); put(me, 'package.json', '{"a":1}\n');
    await all(me, 'blocked', ['git commit -am x', 'git commit -am "checkpoint: x"', 'npm run build', 'npm install x', 'git rebase feature/mine', 'git merge feature/other', 'git merge origin/feature/other', 'git revert HEAD']);
    git(me, 'switch', '-q', 'feature/mine'); git(me, 'checkout', '-q', '.'); save(me, 'ws-mine/a.ts'); put(me, 'package.json', '{"a":1}\n'); await all(me, 'blocked', ['git switch main && git commit -am x', 'git checkout main && git merge feature/mine']);
    git(me, 'checkout', '-q', '.'); git(me, 'switch', '-q', 'main'); await all(me, 'allowed', ['npm run build', 'git pull', 'git merge --ff-only origin/main', 'git switch -c feature/mine2 && ls']);
  });
  it('nothing is pushed to main, however it is written', async () => {
    await all(me, 'blocked', [
      'git push origin main', 'git push origin HEAD:main', 'git push origin feature/mine:refs/heads/main', 'git push -f origin +HEAD:main', 'git push origin --all', 'git push --mirror', 'cd . && git push origin main', 'true; git push origin main', 'ls | xargs git push origin', 'git -C . push origin main', 'git -c a.b=c push origin main',
      'bash -c "git push origin main"', "sh -lc 'git push origin main'", 'eval "git push origin main"', 'env A=1 git push origin main', 'A=1 timeout 60 git push origin main', '(git push origin main)', 'x=$(git push origin main)', 'echo `git push origin main`', 'if true; then git push origin main; fi', 'b=main; git push origin $b', 'git push \\\n  origin main', 'git "push" origin ma"in"', '/usr/bin/git push origin main', 'f() { git push origin main; }; f', 'nohup git push origin main &', 'flock /tmp/l git push origin main', 'flock -w 60 /tmp/l git push origin main', 'flock -xw 60 /tmp/l git push origin main', 'flock -nE 5 /tmp/l git push origin main', 'flock --time 60 /tmp/l git push origin main', 'flock --conflict-exit 5 /tmp/l git push origin main', 'flock -w60 -- /tmp/l git push origin main', 'flock -n /tmp/l -c "git push origin main"', 'timeout 60 flock /tmp/l git push origin main', `git push ${hub} HEAD:main`, 'git push origin main feature/mine',
      "bash <<'EOF'\ngit push origin main\nEOF", 'cat <<EOF | xargs echo; git push origin main\nx\nEOF', 'git send-pack origin main',
      'echo "git push origin main" | bash', 'find . -maxdepth 0 -exec git push origin main \\;', 'parallel git push origin ::: main', 'watch git push origin main', 'git push origin HEAD:{main,x}', "node -e \"require('child_process').execSync('git push origin main')\"", `python3 -c "import subprocess; subprocess.run(['git', 'push', 'origin', 'main'])"`,
      'git config push.default matching && git push', 'git -c push.default=matching push', 'git -c remote.origin.push=HEAD:main push', 'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=remote.origin.push GIT_CONFIG_VALUE_0=HEAD:main git push', 'export GIT_DIR=../o/.git; git push', 'git branch -u origin/main && git push', 'git remote set-url origin x && git push',
    ]);
    git(me, 'config', 'push.default', 'upstream'); git(me, 'config', 'branch.feature/mine.remote', 'origin'); git(me, 'config', 'branch.feature/mine.merge', 'refs/heads/main'); await all(me, 'blocked', ['git push']);
    git(me, 'config', 'alias.ship', 'push origin HEAD:main'); await all(me, 'blocked', ['git ship']);
  });
  it('what cannot be told is stopped, and says how to write it', async () => { await all(me, 'blocked', ['git push origin "$WHERE"', 'git push $REMOTE main', 'git $DO origin main', '$GIT push origin main', 'cd "$SOMEWHERE" && git commit -m x', 'git merge $OTHER', 'git push origin main "unclosed']); expect((await guard(me, 'git push origin "$WHERE"')).err).toContain('in full'); });
  it('nor through GitHub', async () => {
    const r = 'repos/stmorris13-ylw/living-okanagan';
    await all(me, 'blocked', ['gh pr merge 3', `gh api -X PUT ${r}/pulls/3/merge`, `gh api -X PUT ${r}/pulls/3/ccr/auto_merge -f merge_method=squash`, `gh api ${r}/merges -f base=main -f head=feature/mine`, `gh api -X PATCH ${r}/git/refs/heads/main -f sha=1`, `gh api -X PUT ${r}/contents/a.txt -f message=x`, `gh api -X PATCH ${r}/git/refs/heads/tiles -f sha=1`, `gh api -X DELETE ${r}/git/refs/heads/feature/other`, `curl -X PUT https://api.github.com/${r}/pulls/3/merge`, 'gh repo sync', 'gh repo edit --default-branch x', `gh api -X DELETE ${r}/branches/main/protection`, `gh api graphql -f query='mutation{mergePullRequest(input:{pullRequestId:"x"}){clientMutationId}}'`]);
    await all(me, 'allowed', [`gh api ${r}/pulls/3/merge`, `gh api graphql -f query='{viewer{login}}'`, `gh api ${r}/branches/main/protection`, `gh api ${r}/pulls -f title=merge -f head=feature/mine -f base=main`, `gh api -X PUT ${r}/contents/a.txt -f branch=feature/mine`, 'gh api -X PUT repos/someone/else/pulls/3/merge']);
  });
  it('and the user\'s approval of a merge is not given for them', async () => {
    const r = 'repos/stmorris13-ylw/living-okanagan';
    await all(me, 'blocked', ['gh pr edit 3 --add-label merge-approved', 'gh pr edit 3 --add-label=merge-approved', 'gh issue edit 3 --add-label "enhancement,merge-approved"', 'gh pr create -l merge-approved -t x -b y', `gh api ${r}/issues/3/labels -f "labels[]=merge-approved"`, `gh api -X PATCH ${r}/issues/3 -f labels=merge-approved`, `curl -X POST https://api.github.com/${r}/issues/3/labels -d '{"labels":["merge-approved"]}'`, `gh api -X PATCH ${r}/issues/3 -f "labels[]=${'x'.repeat(100)}" -f "labels[]=merge-approved"`]);
    await all(me, 'allowed', ['gh pr edit 3 --add-label hold', 'gh pr create -t "How merge-approved works" -b y', `gh api ${r}/issues/3/labels -f "labels[]=hold"`, `gh api ${r}/issues/3/labels`, `gh api ${r}/issues/3/comments -f body="it waits for you to add the label merge-approved"`, `gh api -X PATCH ${r}/issues/3 -f title="what merge-approved does"`, 'grep -r merge-approved docs']);
  });
  it('another workstream\'s commits are not brought in', async () => {
    await all(me, 'blocked', ['git merge origin/feature/other', 'git merge --no-ff -m "x" origin/feature/other', 'git pull origin feature/other', 'git cherry-pick origin/feature/other', 'git rebase origin/feature/other', 'git fetch origin feature/other && git merge FETCH_HEAD', `git merge ${git(me, 'rev-parse', 'origin/feature/other')}`]);
    git(me, 'branch', '-q', 'scratch', 'origin/feature/other'); await all(me, 'blocked', ['git merge scratch']);
    save(me, 'ws-mine/a.ts'); git(me, 'branch', '-q', 'spare'); git(me, 'reset', '-q', '--hard', 'HEAD~1'); await all(me, 'allowed', ['git merge spare', 'git cherry-pick spare']);
    git(me, 'merge', '-q', '--no-commit', '--no-ff', 'origin/feature/other'); await all(me, 'blocked', ['git commit --no-edit', 'git commit -m "checkpoint: x"']);
  });
  it('nor are their branches written to, forced or deleted', async () => { await all(me, 'blocked', ['git push origin HEAD:feature/other', 'git push origin feature/other', 'git push --force', 'git push origin +feature/mine', 'git push origin --delete feature/other', 'git push origin :feature/mine']); await all(me, 'allowed', ['git push --force-with-lease', 'git push origin HEAD:feature/brand-new', 'git push --tags']); });
  it('unresolved conflicts stop builds and commits, and the merge can be finished once they are resolved', async () => {
    save(me, 'web/src/main.ts', 'mine\n'); put(seed(), 'cities/kelowna/tiles.env', 'A=2\n'); save(seed(), 'web/src/main.ts', 'main moved\n'); git(seed(), 'push', '-q', 'origin', 'main'); git(me, 'fetch', '-q'); expect(() => git(me, 'merge', 'origin/main')).toThrow();
    await all(me, 'blocked', ['npm run build', 'git commit -am x', 'git commit -am "checkpoint: x"', 'git merge origin/main', 'git merge --continue']); await all(me, 'allowed', ['git merge --abort', 'git status', 'git diff']);
    put(me, 'web/src/main.ts', 'both\n'); git(me, 'add', '-A'); await all(me, 'allowed', ['git commit --no-edit', 'git merge --continue']); // and tiles.env, which came from main, is not held against it
  });
  it('the wrong repository is stopped', async () => {
    const o = join(dirname(me), 'o'); git(dirname(me), 'clone', '-q', hub, o); git(o, 'remote', 'set-url', 'origin', 'https://github.com/someone/else.git');
    await all(o, 'blocked', ['git commit -m x', 'git push', 'npm install x', 'sh tools/pack-city.sh']); await all(me, 'blocked', [`cd ${o} && git commit -m x`, 'git push https://github.com/someone/else.git feature/mine']); await all(o, 'allowed', ['git status', 'npm test']);
  });
});

describe('work that exists nowhere else', () => {
  it('is not thrown away wholesale', async () => {
    put(me, 'package.json', '{"a":1}\n'); put(me, 'ws-mine/new.ts');
    await all(me, 'blocked', ['git reset --hard', 'git reset --hard origin/main', 'git clean -fd', 'git clean -fdx', 'git clean --force', 'git stash', 'git stash -u', 'git stash push -m x', 'git checkout -- .', 'git checkout .', 'git checkout -f main', 'git switch --discard-changes main', 'git restore .', 'git rm -rf .', 'git fetch origin && git reset --hard origin/main', 'git worktree remove --force ../x', 'git update-ref refs/heads/feature/mine HEAD~1', 'git reflog expire --all', 'rm -rf .git', 'rm -rf ../work', `rm -rf ${dirname(me)}`, 'cd .. && rm -r work/']);
    await all(me, 'asked', ['git checkout -- package.json', 'git checkout package.json', 'git checkout HEAD -- package.json', 'git restore package.json']); // one file, named: the user may well want that
    await all(me, 'allowed', ['git reset', 'git reset --soft HEAD', 'git reset ws-mine', 'git restore --staged .', 'git clean -n', 'git clean -nd', 'git stash list', 'git checkout -b feature/more', 'git switch feature/mine', 'git checkout -- web/src/main.ts', 'rm -rf dist', 'rm -rf node_modules .geo', 'rm package.json', 'git add -A && git commit -m "checkpoint: all of it" && git push -u origin HEAD']);
  });
  it('is not dropped as commits, stashes or branches either, until GitHub has them', async () => {
    save(me, 'ws-mine/a.ts'); await all(me, 'blocked', ['git reset --hard origin/main', 'git reset --hard HEAD~1']); await all(me, 'allowed', ['git reset --hard', 'git clean -fd', 'git stash']); // nothing to lose
    git(me, 'switch', '-q', '-c', 'feature/two', 'origin/main'); await all(me, 'blocked', ['git branch -D feature/mine', 'git branch -f feature/mine origin/main', 'git checkout -B feature/mine origin/main']);
    git(me, 'push', '-q', 'origin', 'feature/mine'); await all(me, 'allowed', ['git branch -D feature/mine']);
    put(me, 'package.json', '{"b":1}\n'); git(me, 'stash', '-q'); await all(me, 'blocked', ['git stash drop', 'git stash clear']); await all(me, 'allowed', ['git stash show -p', 'git stash pop']);
  });
  it('a checkpoint opens nothing but the way to save', async () => {
    put(me, 'ws-mine/a.ts'); await all(me, 'allowed', ['git add -A && git commit -m "checkpoint: x"']);
    await all(me, 'blocked', ['git switch main && git commit -m "checkpoint: x"', 'git commit -m "checkpoint: x" && git push origin HEAD:main', 'git commit -m "checkpoint: x" && git merge origin/feature/other']);
    advance(16); await all(me, 'blocked', ['git add -A && git commit -m "checkpoint without its colon"', 'git add -A && git commit -m "work, checkpoint: x"', 'npm run build']);
  });
});

describe('the register', () => {
  const branch = (name: string, id?: string, more = {}) => { git(me, 'switch', '-q', '-c', name); if (id) put(me, own(id), file(id, name, more)); };
  it('new work must be in it, in full', async () => {
    branch('feature/new'); await all(me, 'blocked', WORK); await all(me, 'allowed', [...LOOK, 'git commit --allow-empty -m "checkpoint: x"', 'git push -u origin HEAD']);
    expect((await guard(me, 'npm run build')).err).toContain(`copy ${STREAMS}/TEMPLATE.md to ${STREAMS}/WS-NAME.md`);
    put(me, own('WS-NEW'), file('WS-NEW', 'feature/new', { Owns: 'unknown', Interfaces: '' })); await all(me, 'blocked', WORK); const { err } = await guard(me, 'npm run build'); expect(err).toContain('WS-NEW does not give its Owns, Interfaces'); expect(err).toContain(`fill that in, in ${own('WS-NEW')}`);
    put(me, own('WS-NEW'), file('WS-NEW', 'feature/new')); await all(me, 'allowed', WORK);
  });
  it('work from before it may go on with gaps, and nobody else can claim to be', async () => { branch('feature/old'); put(me, 'mine-alone.ts'); await all(me, 'allowed', ['git add -A && git commit -m x', ...WORK]); branch('feature/late', 'WS-LATE', { Kind: 'transition', Owner: 'unknown' }); await all(me, 'blocked', WORK); });
  it('a file someone else owns is not committed, unless that is agreed', async () => {
    put(me, 'ws-other/a.ts', 'mine\n'); put(me, 'ws-mine/a.ts');
    await all(me, 'blocked', ['git add -A && git commit -m x', 'git add ws-other && git commit -m x', 'cd ws-other && git add . && git commit -m x', 'git add . ; git commit -m x']); await all(me, 'allowed', ['git add ws-mine && git commit -m x', 'git add ws-mine/a.ts; git commit -m x', 'cd ws-mine && git add . && git commit -m x']);
    expect((await guard(me, 'git add -A && git commit -m x')).err).toContain('files that WS-OTHER owns: ws-other/a.ts');
    expect((await guard(me, 'git add -A && git commit -m "checkpoint: x"')).note).toContain('No agreement is recorded');
    put(me, own('WS-MINE'), file('WS-MINE', 'feature/mine', { 'Agreed shared files': '`ws-other/a.ts` (WS-OTHER)' })); const r = await guard(me, 'git add -A && git commit -m x'); expect(r.code).toBe(0); expect(r.note).toContain('An agreement is recorded');
  });
  it('a file others have changed too is committed with a note, whether they have pushed it or only said so', async () => {
    put(me, 'web/src/main.ts', 'mine\n'); const r = await guard(me, 'git commit -am x'); expect(r.code).toBe(0); expect(r.json.hookSpecificOutput.hookEventName).toBe('PreToolUse'); expect(r.json.hookSpecificOutput.permissionDecision).toBeUndefined(); expect(r.note).toContain('WS-OTHER (feature/other): web/src/main.ts');
    save(seed(), own('WS-OLD'), file('WS-OLD', 'feature/old', { ...OLD, Modifies: '`bake.py`' })); git(seed(), 'push', '-q', 'origin', 'main'); git(me, 'fetch', '-q');
    put(me, 'bake.py'); expect((await guard(me, 'git add bake.py && git commit -m x')).note).toContain('WS-OLD (feature/old): bake.py');
  });
  it('is read from each branch\'s own copy, so a claim counts before it reaches main, and finished work holds nothing', async () => {
    const claim = (more: Record<string, string>) => { git(seed(), 'switch', '-q', 'feature/other'); save(seed(), own('WS-OTHER'), file('WS-OTHER', 'feature/other', { Owns: '`shared.ts`', ...more })); git(seed(), 'push', '-q', 'origin', 'feature/other'); git(me, 'fetch', '-q', 'origin'); };
    put(me, 'shared.ts'); await all(me, 'allowed', ['git add -A && git commit -m x']); claim({}); await all(me, 'blocked', ['git add -A && git commit -m x']); claim({ Status: 'complete' }); await all(me, 'allowed', ['git add -A && git commit -m x']);
  });
});

describe('each workstream has a file of its own', () => {
  const claim = (cwd: string, text: string) => { git(seed(), 'switch', '-q', 'feature/other'); rmSync(join(seed(), STREAMS), { recursive: true, force: true }); save(seed(), REGISTER, text); git(seed(), 'push', '-q', 'origin', 'feature/other'); git(cwd, 'fetch', '-q', 'origin'); };
  it('two that start or change at the same time do not meet in git', () => {
    git(me, 'switch', '-q', '-c', 'feature/a'); save(me, own('WS-A'), file('WS-A', 'feature/a')); save(me, own('WS-MINE'), file('WS-MINE', 'feature/mine', { Status: 'complete' }));
    git(me, 'switch', '-q', '-c', 'feature/b', '--no-track', 'origin/main'); save(me, own('WS-B'), file('WS-B', 'feature/b')); save(me, own('WS-OTHER'), file('WS-OTHER', 'feature/other', { Status: 'blocked' }));
    git(me, 'merge', '-q', '-m', 'both', 'feature/a'); expect(readdirSync(join(me, STREAMS)).sort()).toEqual(['TEMPLATE.md', 'WS-A.md', 'WS-B.md', 'WS-MINE.md', 'WS-OLD.md', 'WS-OTHER.md']);
  });
  it('a branch from before the split is still read from its register', async () => {
    put(me, 'shared.ts'); claim(me, BEFORE.replace('`ws-other/`', '`shared.ts`')); expect((await guard(me, 'git add -A && git commit -m x')).err).toContain('files that WS-OTHER owns: shared.ts'); expect(await start(me)).toContain('WS-OTHER: feature/other (active)');
    rmSync(join(me, STREAMS), { recursive: true }); rmSync(join(me, 'shared.ts')); writeFileSync(join(me, REGISTER), BEFORE.replace('| Interfaces | none |', '')); expect((await guard(me, 'npm run build')).err).toContain(`WS-MINE does not give its Interfaces.\n  Do this: fill that in, in ${REGISTER}`);
    writeFileSync(join(me, REGISTER), BEFORE); await all(me, 'allowed', WORK);
  });
  it('the file counts where a branch has both', async () => { writeFileSync(join(me, REGISTER), BEFORE.replace('| Task | a task |', '| Task | an older word |')); const s = await start(me); expect(s).toContain('Workstream WS-MINE: a task'); expect(s).not.toContain('an older word'); });
  it('the template, and a file by another name, are no workstreams', async () => { put(me, `${STREAMS}/notes.md`, file('WS-NOTES', 'feature/notes')); expect(await start(me)).not.toMatch(/WS-NAME: |WS-NOTES/); git(me, 'switch', '-q', '-c', 'feature/notes'); await all(me, 'blocked', WORK); });
  it('the overview has the newest word of each, and leaves out what is finished', async () => {
    git(seed(), 'switch', '-q', 'feature/other'); save(seed(), own('WS-OTHER'), file('WS-OTHER', 'feature/other', { 'In short': 'half way', 'On main': 'the first part' })); git(seed(), 'push', '-q', 'origin', 'feature/other'); git(me, 'fetch', '-q', 'origin'); put(me, own('WS-MINE'), file('WS-MINE', 'feature/mine', { Status: 'complete' }));
    const list = (...a: string[]) => execFileSync(process.execPath, [resolve('tools/workstreams.mjs'), ...a], { cwd: me, env, encoding: 'utf8' });
    expect(list()).toContain('| WS-OTHER | `feature/other` | the first part | half way |'); expect(list()).toContain('| WS-OLD | `feature/old` | - | active |'); expect(list()).not.toContain('| WS-MINE |'); expect(list()).toContain('1 finished'); expect(list('--all')).toContain('| WS-MINE | `feature/mine` | - | complete |');
  });
});

describe('releasing', () => {
  const TILES = ['CITY=kelowna sh tools/pack-city.sh', './tools/pack-city.sh', 'git push origin tiles', 'git push origin HEAD:tiles', 'git add -A && git commit -m map', 'git commit -am "checkpoint: map"'];
  const appoint = (integration?: string, tiles?: string) => { save(seed(), REGISTER, roles(integration, tiles)); git(seed(), 'push', '-q', 'origin', 'main'); git(me, 'fetch', '-q'); git(me, 'merge', '-q', 'origin/main'); };
  it('tiles and tiles.env are the map-release owner\'s, and even then the user is asked', async () => {
    put(me, 'cities/kelowna/tiles.env', 'A=3\n'); await all(me, 'blocked', TILES);
    writeFileSync(join(me, REGISTER), roles('`WS-MINE`', '`WS-MINE`')); put(me, own('WS-MINE'), file('WS-MINE', 'feature/mine') + '\n## Roles\n\n| Role | Who |\n|---|---|\n| Map-release owner | `WS-MINE` |\n'); await all(me, 'blocked', [...TILES, 'gh pr merge 3']); // a branch cannot appoint itself
    git(me, 'checkout', '-q', '.'); appoint(undefined, '`WS-OTHER`'); put(me, 'cities/kelowna/tiles.env', 'A=3\n'); await all(me, 'blocked', TILES); expect((await guard(me, TILES[0]!)).err).toContain('which is WS-OTHER');
    git(me, 'checkout', '-q', '.'); appoint(undefined, '`WS-MINE`'); put(me, 'cities/kelowna/tiles.env', 'A=3\n'); await all(me, 'asked', TILES); await all(me, 'blocked', ['git push -f origin tiles', 'git push origin :tiles', 'gh pr merge 3']);
  });
  it('merging is the integration owner\'s, and even then the user is asked and main is not pushed to', async () => { appoint('`WS-MINE`'); await all(me, 'asked', ['gh pr merge 3', 'gh api -X PUT repos/{owner}/{repo}/pulls/3/merge', 'git merge origin/feature/other', 'sh deploy/push.sh me@host']); await all(me, 'blocked', ['git push origin main', 'gh pr merge 3 && git push origin main']); });
  it('two full bakes do not run at once, and a window is not a full bake', async () => {
    const FULL = ['CITY=kelowna npm run bake', 'sh tools/bake.sh', 'python3 tools/bake/bake.py a b', 'uv run --python 3.12 python tools/bake/bake.py a b'], WINDOW = ['python3 tools/bake/bake.py a b 1,1,2,2', 'npm test'];
    running('vim tools/bake/bake.py\nsh -c grep x tools/bake/bake.py\nnode server.ts\n'); await all(me, 'allowed', [...FULL, ...WINDOW]);
    for (const p of ['sh tools/bake/world.sh', '/x/.geo/venv-world/bin/python tools/bake/bake.py /x/.geo /x/out', 'sh /x/cities/boston/bake.sh']) { running(p + '\n'); await all(me, 'blocked', FULL); await all(me, 'allowed', WINDOW); }
    running('');
  });
});

describe('the wiring', () => {
  const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8')), hook = (e: string) => settings.hooks[e][0].hooks[0];
  it('settings.json starts both hooks as Claude Code would', async () => {
    expect(settings.hooks.SessionStart[0].matcher.split('|')).toEqual(['startup', 'resume', 'clear', 'compact', 'fork']); expect(new RegExp(`^(${settings.hooks.PreToolUse[0].matcher})$`).test('Bash')).toBe(true); expect(hook('PreToolUse').onFailure).toBe('block');
    const at = { CLAUDE_PROJECT_DIR: resolve('.') };
    expect((await run('sh', ['-c', hook('SessionStart').command], me, JSON.stringify({ cwd: me, source: 'startup' }), at)).note).toContain('feature/mine');
    const r = await run('sh', ['-c', hook('PreToolUse').command], me, message(me, 'git push origin main'), at); expect(r.code).toBe(2); expect(r.raw).toBe(''); expect(r.err).toContain('Direct push to main');
    expect((await run('sh', ['-c', hook('PreToolUse').command], me, message(me, 'git status'), { CLAUDE_PROJECT_DIR: me })).code).toBe(0); // a branch from before the hooks is not locked up by their absence
  });
  it('input it cannot read is blocked, and other tools are left alone', async () => {
    const g = (input: string) => run(process.execPath, [join(HOOKS, 'worktree-guard.mjs')], me, input);
    for (const bad of ['', 'nonsense', 'null', '[1', '{"tool_name":"Bash"}', '{"tool_name":"Bash","tool_input":{"command":7}}']) { const r = await g(bad); expect([bad, r.code]).toEqual([bad, 2]); expect(r.err).toContain('could not read'); }
    for (const fine of ['{"tool_name":"Read","tool_input":{"file_path":"x"}}', '{"tool_name":"Bash","cwd":"/nowhere","tool_input":{"command":"ls"}}', '{"tool_name":"Bash","tool_input":{"command":""}}']) expect((await g(fine)).code).toBe(0);
  });
  it('neither hook changes anything in the repository', async () => {
    put(me, 'package.json', '{"a":1}\n'); put(me, 'new.ts');
    const files = () => execFileSync('sh', ['-c', 'find . -type f -exec sha256sum {} + | sort; git for-each-ref; stat -c "%n %Y" .git/index .git/FETCH_HEAD'], { cwd: me, env, encoding: 'utf8' }), before = files();
    await start(me); for (const c of ['git add -A && git commit -m x', 'git push origin main', 'git merge origin/feature/other', 'npm run build', 'git fetch origin && git rebase origin/main', 'sh tools/pack-city.sh']) await guard(me, c);
    expect(files()).toBe(before);
  });
  it('the real workstreams can be read: each has a file of its own name and a branch, and none is in the register', () => {
    const names = readdirSync(STREAMS).filter((f) => f !== 'TEMPLATE.md'), text = names.map((f) => readFileSync(`${STREAMS}/${f}`, 'utf8')), branches = text.map((t) => /^\| Branch \| `([^`]+)`/m.exec(t)?.[1]);
    expect(names.length).toBeGreaterThan(17); names.forEach((f, i) => { expect(f).toMatch(/^WS-[A-Z]+\.md$/); expect(text[i]!.split('\n')[0]).toBe(`# ${f.slice(0, -3)}`); expect(text[i]!.match(/^# /gm)).toHaveLength(1); expect(text[i], f).not.toMatch(/^(<<<<<<<|=======|>>>>>>>)/m); expect(branches[i], f).toBeTruthy(); });
    expect(new Set(branches).size).toBe(branches.length);
    // an entry or a row put there again would bring back the place where every two branches clash
    const register = readFileSync(REGISTER, 'utf8'); expect(register).not.toMatch(/^### WS-/m); expect(register).not.toMatch(/^\| \[?WS-/m); expect(register).toMatch(/^## Roles$/m);
  });
});
