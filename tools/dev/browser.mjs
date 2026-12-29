/**
 * Headed Chromium with the real GPU. On WSL it routes GL through d3d12; LB_LIBS adds a folder of shared libraries if needed.
 * Without a screen (a cloud container) it draws without a graphics card instead, and where the project's own browser is not installed
 * it takes the Playwright that came with the container. Such a machine shows what is drawn, never how fast.
 */
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const wsl = existsSync('/dev/dxg'), libs = process.env.LB_LIBS ?? fileURLToPath(new URL('../../.geo/chromelibs/usr/lib/x86_64-linux-gnu', import.meta.url));
/** a screen to draw on: always there on a Mac or on Windows */
export const screen = process.platform !== 'linux' || !!(process.env.DISPLAY || process.env.WAYLAND_DISPLAY);
const own = () => (existsSync(chromium.executablePath()) ? chromium : createRequire(execSync('npm root -g').toString().trim() + '/')('playwright').chromium);
export const launch = (w = 1600, h = 900, extra = []) => !screen ? own().launch({ args: [`--window-size=${w},${h}`, ...extra] }) : chromium.launch({ channel: 'chromium', headless: false, args: ['--use-angle=gl', '--ignore-gpu-blocklist', '--no-sandbox', `--window-size=${w},${h}`, ...extra], env: { ...process.env, ...(wsl ? { GALLIUM_DRIVER: 'd3d12', MESA_D3D12_DEFAULT_ADAPTER_NAME: 'NVIDIA', MESA_LOADER_DRIVER_OVERRIDE: 'd3d12' } : {}), LD_LIBRARY_PATH: [existsSync(libs) ? libs : '', wsl ? '/usr/lib/wsl/lib' : '', process.env.LD_LIBRARY_PATH ?? ''].filter(Boolean).join(':') } });
