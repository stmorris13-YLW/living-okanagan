import { decodeHeight } from './codec.ts';

/** A grid of heights, as the page reads it and as the graphics card does. */
export interface Land { w: number; h: number; /** metres from one height to the next */ cell: number; /** metres above the sea, row 0 in the south */ metres: Float32Array; /** the same above the base, row 0 in the north */ tex: Float32Array | Uint16Array; /** the highest of them */ top: number }
const F = new Float32Array(1), BITS = new Uint32Array(F.buffer);
/** A height as a half float, as three's DataUtils.toHalfFloat gives it; that would bring the library into every worker. For nothing nearer to 0 than a sixteenth. */
export const half = (v: number) => { F[0] = Math.max(-65504, Math.min(65504, v)); const b = BITS[0]; return v ? ((b >>> 16) & 0x8000) | ((((b >>> 23) & 255) - 112) << 10) | ((b >>> 13) & 1023) : 0; };
/** `whole`: the graphics card can filter whole floats; half ones round a mountain to the nearest metre, which shows as terraces */
export function landOf(buf: ArrayBuffer, w: number, h: number, cell: number, base: number, whole: boolean): Land {
  const raw = decodeHeight(buf, w, h), n = w * h; if (raw.length !== n) throw new Error('not the heights of this map');
  const metres = new Float32Array(n), tex = whole ? new Float32Array(n) : new Uint16Array(n); let top = 0;
  for (let r = 0; r < h; r++) for (let c = 0, i = r * w, o = (h - 1 - r) * w; c < w; c++, i++, o++) { const v = raw[i] / 16, m = v + base; metres[i] = m; if (m > top) top = m; tex[o] = whole ? v : half(v); }
  return { w, h, cell, metres, tex, top };
}
