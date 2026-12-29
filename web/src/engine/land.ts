import { DataUtils } from 'three';
import { decodeHeight } from './codec.ts';

/** A grid of heights, as the page reads it and as the graphics card does. */
export interface Land { w: number; h: number; /** metres from one height to the next */ cell: number; /** metres above the sea, row 0 in the south */ metres: Float32Array; /** the same above the base, row 0 in the north */ tex: Float32Array | Uint16Array; /** the highest of them */ top: number }
/** `whole`: the graphics card can filter whole floats; half ones round a mountain to the nearest metre, which shows as terraces */
export function landOf(buf: ArrayBuffer, w: number, h: number, cell: number, base: number, whole: boolean): Land {
  const raw = decodeHeight(buf, w, h), n = w * h; if (raw.length !== n) throw new Error('not the heights of this map');
  const metres = new Float32Array(n), tex = whole ? new Float32Array(n) : new Uint16Array(n); let top = 0;
  for (let r = 0; r < h; r++) for (let c = 0, i = r * w, o = (h - 1 - r) * w; c < w; c++, i++, o++) { const v = raw[i] / 16, m = v + base; metres[i] = m; if (m > top) top = m; tex[o] = whole ? v : DataUtils.toHalfFloat(v); }
  return { w, h, cell, metres, tex, top };
}
