import * as THREE from 'three';
import { U } from '../engine/env.ts';
import { warmth, type Met } from './field.ts';

/**
 * Air temperature laid over the land itself: the ground, roofs and trees take the colour of the air over them, worked out between
 * the stations by place and height (field.ts). The scale runs either side of the middle of the valley's own readings, blue for
 * colder and orange for warmer, because it is where the cold lies that is worth seeing, whatever the season. Where nobody
 * measures, the land keeps its own colours.
 */
/** colder to warmer: two hues and a grey between them */
export const SCALE: [number, number, number][] = [[24, 79, 149], [42, 120, 214], [134, 182, 239], [214, 214, 208], [246, 178, 122], [235, 104, 52], [168, 60, 20]];
/** the colour at k from -1 (coldest) to 1 (warmest) */
export function tint(k: number): [number, number, number] { const p = ((Math.min(1, Math.max(-1, k)) + 1) / 2) * (SCALE.length - 1), i = Math.min(SCALE.length - 2, Math.floor(p)), f = p - i; return [0, 1, 2].map((c) => SCALE[i][c] + (SCALE[i + 1][c] - SCALE[i][c]) * f) as [number, number, number]; }
/** the middle of the readings, and how far to either side the scale reaches: whole degrees, at least 3 */
export function span(c: number[]): { mid: number; reach: number } | null {
  if (c.length < 3) return null; const s = [...c].sort((a, b) => a - b), n = s.length, mid = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; return { mid, reach: Math.max(3, Math.ceil(Math.max(s[n - 1] - mid, mid - s[0]))) };
}

const W = 180, H = 250;
export class WarmthLayer {
  private data = new Uint8Array(W * H * 4); private tex = new THREE.DataTexture(this.data, W, H, THREE.RGBAFormat); private list: Met[] = []; private key = ''; private done = ''; on = false; scale: { mid: number; reach: number } | null = null; /** when the oldest reading it is made of was read */ since: number | undefined;
  constructor(private ground: (x: number, z: number) => number) { this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.colorSpace = THREE.NoColorSpace; }
  set(l: Met[]) { this.list = l.filter((m) => m.c !== undefined); this.key = this.list.map((m) => m.id + m.c).join('|'); this.scale = span(this.list.map((m) => m.c!)); const at = this.list.flatMap((m) => (m.at === undefined ? [] : [m.at])); this.since = at.length ? Math.min(...at) : undefined; }
  get any() { return this.list.length > 2; }
  /** painted again, on heights that are better known now */
  again() { this.done = ''; }
  update(dt: number) {
    const on = this.on && this.any; if (on && this.done !== this.key) { this.done = this.key; this.paint(); }
    if (on) U.uWarm.value = this.tex; else if (U.uWarm.value !== this.tex) return;   // the land carries one picture at a time (burned.ts lays another)
    U.uWarmOn.value += ((on ? 1 : 0) - U.uWarmOn.value) * (1 - Math.exp(-dt * 3)); if (!on && U.uWarmOn.value < 0.004) U.uWarmOn.value = 0;
  }
  private paint() {
    const at = warmth(this.list), s = this.scale, b = U.uHeightBox.value; if (!at || !s) return;
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) { const x = b.x + ((i + 0.5) / W) * b.z, z = b.y + ((j + 0.5) / H) * b.w, r = at(x, z, this.ground(x, z)), c = tint((r.c - s.mid) / s.reach); this.data[o] = c[0]; this.data[o + 1] = c[1]; this.data[o + 2] = c[2]; this.data[o + 3] = Math.round(r.sure * 255); }
    this.tex.needsUpdate = true;
  }
}
