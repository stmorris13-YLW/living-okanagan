# Baking a window, and looking

**A map to look at.** `CITY=kelowna sh tools/get-city.sh` installs the published map in `web/public/city`. It replaces what is there, so not over a bake you still need. It publishes nothing.

**A window of the bake.** `tools/bake/bake.py <geo> <out> west,south,east,north` bakes only those tiles; `tools/bake/world.sh` shows the environment and the steps before and after it. Bake into a folder outside
`web/public/city`. Never two bakes at once.

**Run it.** `CITY=kelowna npm run dev`, then http://localhost:5173. Add `DISABLE_ADAPTERS=.` when live feeds do not matter. Stop it when you are done, by the process you started.

**On a computer with a screen**, `tools/dev/look.mjs` and `tools/dev/shot.mjs` take pictures; how to call them is in their first lines.

**In a cloud container** those two fail when the project's Playwright wants a browser that is not installed. Do not install one. Use the Playwright that came with the container, and tell the page to
draw without a graphics card:

```js
// save outside the repository, then: node look.mjs out.png
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', (e) => console.log('PAGE', e.message));
await p.addInitScript(() => { localStorage.setItem('lb.met', 'true'); sessionStorage.setItem('lb.force', '1'); });
await p.goto('http://localhost:5173/', { waitUntil: 'commit' });
await p.waitForFunction(() => window.lb?.app && !document.querySelector('.boot'), null, { timeout: 45000 });
const agree = p.getByRole('button', { name: 'I agree' }); if (await agree.count()) await agree.click();
// await p.evaluate(() => { lb.e.rig.follow = null; lb.e.rig.snap({ x: 0, z: 0, dist: 1500, az: 58, tilt: 40 }); });
await p.waitForTimeout(5000); await p.screenshot({ path: process.argv[2] }); await b.close();
```

It draws at the lowest quality, so it shows whether things are there and in the right place, not how fine or how fast they are. Say so in the report.

**Look at**: day and night, summer and winter, and a phone's size, as the protocol asks. Open the picture and say what is in it. A picture nobody opened, or one of the "short film" page, is not a look.
