import * as THREE from 'three';
import { U } from '../engine/env.ts';
import { isPhone } from '../engine/device.ts';

/**
 * Land that wildfire has burned, year by year, where a city has the list (/city/burned.json: outlines, sizes and years, nothing else).
 * It is laid over the land itself, as the warmth is: the year shown glows, and what burned before it fades with age, so that a year
 * can be looked at on its own or the whole record played through. Outlines before about 1940 were drawn by hand on linen maps.
 */
export interface Fire { /** the year */ y: number; /** hectares, of the whole fire, on the map or off it */ ha: number; /** the name people know it by */ n?: string; /** what lit it, where that is known */ c?: 'lightning' | 'people'; /** areas, each an outline and its holes, as steps from point to point */ p: number[][][] }
interface File { step: number; from: number; to: number; credit: string; url?: string; fires: Fire[] }
/** what one year's fires come to */
export function yearOf(fires: Fire[], y: number): { n: number; ha: number; top: Fire | null } { const l = fires.filter((f) => f.y === y); return { n: l.length, ha: l.reduce((s, f) => s + f.ha, 0), top: l.reduce<Fire | null>((a, f) => (a && a.ha >= f.ha ? a : f), null) }; }
/** one hue, strong for the year shown and paler with every year since: colour and strength by age */
const AGES: [age: number, rgb: [number, number, number], a: number][] = [[0, [240, 84, 18], 1], [5, [222, 96, 40], 0.86], [20, [212, 130, 84], 0.72], [50, [204, 158, 124], 0.56], [110, [196, 176, 156], 0.42]];
export function ember(age: number): { rgb: [number, number, number]; a: number } {
  const t = Math.min(AGES.at(-1)![0], Math.max(0, age)); let i = 0; while (i < AGES.length - 2 && t > AGES[i + 1][0]) i++; const [a0, c0, s0] = AGES[i], [a1, c1, s1] = AGES[i + 1], f = (t - a0) / (a1 - a0);
  return { rgb: c0.map((v, j) => Math.round(v + (c1[j] - v) * f)) as [number, number, number], a: s0 + (s1 - s0) * f };
}
/** the outline a list of steps draws */
export function walk(steps: number[], step: number): [number, number][] { const out: [number, number][] = []; let x = 0, z = 0; for (let i = 0; i + 1 < steps.length; i += 2) { x += steps[i]; z += steps[i + 1]; out.push([x * step, z * step]); } return out; }

const MS = 170, QUIET = 60;
export class Burned {
  file: File | null = null; on = false; year = 0; playing = false; private paths: { f: Fire; p: Path2D }[] = []; private cv = document.createElement('canvas'); private tex: THREE.CanvasTexture | null = null; private drawn = 0; private wait = 0; private years = new Set<number>(); private lakes: HTMLCanvasElement | null = null;
  constructor(/** is a place under a lake? */ private wet: (x: number, z: number) => boolean) {}
  async load() {
    try {
      const r = await fetch('/city/burned.json', { priority: 'low' }); if (!r.ok) return false; const d = (await r.json()) as File; if (!d.fires?.length) return false; this.file = d; this.show(this.year || d.to); this.years = new Set(d.fires.map((f) => f.y)); return true;
    } catch { return false; /* a city without them */ }
  }
  /** the picture is made the first time it is asked for */
  private start() {
    const b = U.uHeightBox.value, W = isPhone() ? 900 : 1500, k = W / b.z; this.cv.width = W; this.cv.height = Math.round(b.w * k);
    this.paths = this.file!.fires.map((f) => { const p = new Path2D(); for (const area of f.p) for (const r of area) { walk(r, this.file!.step).forEach(([x, z], i) => { const u = (x - b.x) * k, v = (z - b.y) * k; if (i) p.lineTo(u, v); else p.moveTo(u, v); }); p.closePath(); } return { f, p }; });
    const t = (this.tex = new THREE.CanvasTexture(this.cv)); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
    // some of the oldest fires are kept as a circle about a rough place, and a few circles lie half in a lake: water is left clear
    const m = (this.lakes = document.createElement('canvas')), w = (m.width = W >> 1), h = (m.height = this.cv.height >> 1), c = m.getContext('2d')!, d = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (this.wet(b.x + ((i + 0.5) / w) * b.z, b.y + ((j + 0.5) / h) * b.w)) d.data[(j * w + i) * 4 + 3] = 255; c.putImageData(d, 0, 0);
  }
  /** the lakes are found by their height: again, on heights that are better known now */
  again() { if (!this.tex) return; if (U.uWarm.value === this.tex) { U.uWarm.value = null; if (!this.on) U.uWarmOn.value = 0; } this.tex.dispose(); this.tex = null; this.drawn = 0; }
  /** asked for before the list is here, the year waits for it */
  show(year: number) { const f = this.file; this.year = f ? Math.max(f.from, Math.min(f.to, Math.round(year))) : year; }
  play() { const f = this.file; if (!f) return; if (this.playing) { this.playing = false; return; } if (this.year >= f.to) this.year = f.from; this.playing = true; this.wait = MS * 3; }
  update(dt: number) {
    if (this.on && this.file) {
      if (this.playing && (this.wait -= dt * 1000) <= 0) { if (this.year >= this.file.to) this.playing = false; else { this.year++; this.wait += this.years.has(this.year) ? MS : QUIET; } }
      if (!this.tex) this.start(); if (this.drawn !== this.year) this.paint(); U.uWarm.value = this.tex;
    }
    if (!this.tex || U.uWarm.value !== this.tex) return;
    U.uWarmOn.value += ((this.on ? 1 : 0) - U.uWarmOn.value) * (1 - Math.exp(-dt * 4)); if (!this.on && U.uWarmOn.value < 0.004) U.uWarmOn.value = 0;
  }
  private paint() {
    const g = this.cv.getContext('2d')!; this.drawn = this.year; g.clearRect(0, 0, this.cv.width, this.cv.height);
    // in the order they burned: ground that burned twice shows the later fire
    for (const { f, p } of this.paths) { if (f.y > this.year) break; const { rgb, a } = ember(this.year - f.y); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(p, 'evenodd'); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(${rgb.join()},${a})`; g.fill(p, 'evenodd'); if (f.y === this.year) { g.strokeStyle = 'rgba(255,196,96,1)'; g.lineWidth = 2; g.stroke(p); } }
    if (this.lakes) { g.globalCompositeOperation = 'destination-out'; g.drawImage(this.lakes, 0, 0, this.cv.width, this.cv.height); g.globalCompositeOperation = 'source-over'; }
    this.tex!.needsUpdate = true;
  }
}
