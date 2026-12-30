# Deploying

One small VPS, Docker, and Cloudflare in front. The server makes an outbound tunnel to Cloudflare, so no web ports are open and HTTPS
needs no certificates on the machine.

## What it needs (measured)

| | Idle | 400 viewers | 200 people arriving at once, no CDN |
|---|---|---|---|
| CPU, one core | 3 to 4% | under 7% | brief 100%, tiles still 1 ms median |
| Memory | 120 to 230 MB (360 MB in the first minute) | 120 MB | 155 MB |
| Outbound | ~0 | 9 Mbps | 22 MB each, once (cached by Cloudflare afterward) |

Disk: 400 MB image, 200 MB city (plus a few MB for building records and overlays, where a city has them), up to 350 MB of history (48 h of frames, 30 days of events). A viewer streams about 10 MB an hour.
**1 vCPU and 1 GB is enough. 2 vCPU and 4 GB is comfortable.**

Rendering happens in the visitor's browser, so picture quality does not depend on the server. What a bigger server or a CDN buys is
faster first loads for many visitors at once: put Cloudflare in front and the tiles are served from its edge.

## Server

**OVHcloud US VPS-1**, Ubuntu 24.04, a US East data center if offered: 2 vCores, 4 GB RAM, 40 GB NVMe, 500 Mbps, unlimited traffic,
from $4.54 a month as listed on 30 November 2026 (the lowest price may need a term commitment). Alternative with hourly billing and no commitment:
DigitalOcean Basic, 1 vCPU, 1 GB, 1 TB transfer, $6, or 2 GB for $12. Any Ubuntu or Debian machine works.

## Steps

1. Create the server with your SSH key, then set it up once:
   ```sh
   scp deploy/setup.sh ubuntu@SERVER_IP: && ssh -t ubuntu@SERVER_IP 'sudo sh setup.sh'
   ```
2. Put the domain on Cloudflare (Free plan): add the site, then change the name servers at your registrar to the two it shows.
3. Cloudflare dashboard, **Zero Trust → Networks → Tunnels → Create a tunnel → Cloudflared**. Name it, choose Docker, and copy the
   token (the long string after `--token`). Add a public hostname: your domain or subdomain, type `HTTP`, URL `app:8787`.
   Cloudflare creates the DNS record.
4. On your machine, in the repository:
   ```sh
   cp .env.example .env          # set PUBLIC_URL=https://your.domain and TRUST_PROXY=cloudflare
   echo 'TUNNEL_TOKEN=paste-it-here' > .env.tunnel
   deploy/push.sh ubuntu@SERVER_IP
   ```
   `push.sh` deploys the last commit, so run it again to update. It also removes files from the server that the repository
   no longer holds, and leaves the server's own (`.env`, the tiles, anything you put there) alone.
5. Cloudflare dashboard, for the domain:
   - **Caching → Cache Rules**: when URI path *starts with* `/city/` or `/assets/` or `/media/` or `/api/history/block`:
     Eligible for cache, Edge TTL *Use cache-control header*.
   - **Speed → Optimization**: Rocket Loader off. **Scrape Shield**: Email obfuscation off. Both inject scripts the page blocks.
   - **SSL/TLS**: Always Use HTTPS on.

Check it: `curl -sN -H 'accept-encoding: gzip' https://your.domain/api/stream --max-time 5 | gunzip 2>/dev/null | head -c 80` should print
`retry: 3000` and `event: s`. If the stream arrives late or garbled through a proxy, set `STREAM_GZIP=0`.

### Without Cloudflare

Point an A record at the server, open ports 80 and 443 (`sudo ufw allow 80,443/tcp`), set `SITE=your.domain` and
`TRUST_PROXY=proxy` in `.env`, and run `deploy/push.sh ubuntu@SERVER_IP caddy`.

## Day to day

| | |
|---|---|
| Logs | `docker compose logs -f app` (rotated at 5 × 10 MB; a status line every 10 minutes; visitor addresses are never logged) |
| Health | `curl localhost:8787/api/health` |
| Update | commit, then `deploy/push.sh ubuntu@SERVER_IP` |
| Roll back | `git checkout <commit>` and push again |
| Back up history | `docker run --rm -v living-boston_data:/d -v "$PWD":/b alpine tar czf /b/history.tgz -C /d .` (stop the app first) |
| Allow more viewers | `MAX_CLIENTS=1500` in `.env`, then push. The default is 400, the largest audience measured. Past the cap a visitor still gets the city and waits for a live seat. |
| Switch a source off | `DISABLE_ADAPTERS=^ioda$,^passio` in `.env`, then push |

Crashes restart by themselves, a stalled process is killed and restarted by its watchdog, sources back off and recover on their own, and slow
sources are restored from disk so a restart neither blanks the city nor re-polls everyone.

## Protecting main and tiles

For living-okanagan, whose live site is built from `main`. The owner switched both on, on 29 December 2026. The settings are GitHub's own and only the owner changes them; `npm run governance` says whether they are still on.

They are kept in `.github/rulesets/`. To put them on again, or on another repository, GitHub imports them: on the repository's page, **Settings > Rules > Rulesets > New ruleset > Import a ruleset**, pick the file, look it over, **Create**. Once for each file.

| File | What it does | What it is for |
|---|---|---|
| `main.json` | changes only by pull request; the check `passed` has to succeed, on a branch that holds all of main; merge commits only; no forced push; no deletion; no exception for anyone | the live site gets nothing that was not checked, and history stays |
| `tiles.json` | no forced push, no deletion | live sites download older maps from there |

- **Import `main.json` only when the check `passed` is on `main`.** It came with the governance checks. Before that no pull request has it, and none could be merged.
- **No approving review is asked for.** Everything here is opened under the owner's name, and GitHub lets nobody approve their own pull request: one required review would stop all merging. The label `merge-approved` takes its place, and
  `auto-merge` looks at who put it on. If a second person joins, ask for one review.
- **"Require branches to be up to date before merging" is on in `main.json`** (`strict_required_status_checks_policy: true`), since 29 December 2026, on the user's decision. Until then only `auto-merge` made sure that the checks ran with main as it is, and a merge by hand could put live a combination that nobody had tested. A file here changes nothing on GitHub: **the owner switches it on there**, once, by hand:
  1. On GitHub: **Settings > Rules > Rulesets > "main: by pull request only"**.
  2. Under **Require status checks to pass**, tick **Require branches to be up to date before merging**. Leave the required check `passed` and everything else as it is.
  3. **Save changes.** Enforcement status stays **Active**, and the bypass list stays empty.
  4. `npm run governance` then says "protection of main" is verified. Until step 3 it reports that GitHub's rule has `strict_required_status_checks_policy` false, not true: that finding is this step waiting. `npm run governance -- audit --strict` exits 1 until then, because it is a conflict between the file and GitHub.

  What it costs: after each merge, every other open pull request is behind, and GitHub refuses it until main is brought in and `passed` has run again. **The workflow `auto-merge` does that by itself**, since 30 December 2026, for each that is ready, whose checks passed and that does not conflict. The approval `merge-approved` outlives it, so several can be approved at once. Each takes its turn, after a run of the checks: about 3 minutes, and more when many are ready. If GitHub does not answer, it tries again, and once more every half hour.
  - GitHub counts no checks that a workflow started itself. So `auto-merge` waits for them, and tells GitHub how they went, as the status `passed`. It says "passed" of nothing but a run of `check` on that very commit that succeeded. GitHub also shows, for such a push, a workflow that waits for approval to run: nobody need press that.
  - "Update branch" is still needed where GitHub refuses the workflow. The case we know: what main brings changes a workflow, and GitHub does not let a workflow bring that in. The status `auto-merge` on the pull request then asks for it, and only then. Pressed after the approval, it undoes the approval, like any push that is not the workflow's.
  - One whose checks fail is left as it is, also where main holds what would mend it: its session brings main in.
  - A conflict stays with the session whose branch it is.
- **An automatic merge still works**, because the workflow merges by pull request like anyone. So does the branch `satellites`, which its workflow overwrites and which is left unprotected for that reason.
- **It cannot tell an agent from the owner.** An agent that merges under the owner's name gets through once the checks pass. The hooks stop Claude Code from that; for others it is a rule, and it shows in the pull request's record.
- **To take a change back**, press Revert on its pull request and merge that when `passed` is green: it needs no workstream.
- **To undo the protection**, in an emergency: the same page, the ruleset, Enforcement status > Disabled.

Two more settings, under Settings > Actions > General, can be read by the owner only: "Workflow permissions" is best on "Read repository contents", because each workflow here asks for what it needs; and "Allow GitHub Actions to create and approve pull
requests" is best off.
