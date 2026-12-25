/**
 * Ground a city knows better than the rest of its map (tools/bake/finer.py): meta.json "fine" says where it lies, fine_0.bin
 * and on hold its heights. Its tiles are drawn on every k-th point; all of them go into the shading, as a texture of the
 * slope and of how hollow the ground is, since light and shade tell the eye far more about a hill than its triangles do.
 */
export interface FineMeta { /** west and south edge, metres */ x0: number; n0: number; /** metres between heights */ cell: number; w: number; h: number; /** the drawn ground uses one height in k each way */ k: number; /** shares of what covers the ground at those points, in cover_0.bin and on */ cover?: number }

/** steepest slope the texture can hold */
export const SLOPE = 2.5;

export class Finer {
  readonly x1: number; readonly n1: number; private step: number;
  /** H: metres above the sea, row 0 in the south */
  constructor(readonly m: FineMeta, private H: Float32Array) { this.x1 = m.x0 + (m.w - 1) * m.cell; this.n1 = m.n0 + (m.h - 1) * m.cell; this.step = m.k * m.cell; }
  holds(x: number, z: number): boolean { return x >= this.m.x0 && x <= this.x1 && -z >= this.m.n0 && -z <= this.n1; }
  /** the ground as it is drawn, and as the bake stands things on it */
  height(x: number, z: number): number {
    const { m, H, step } = this, nx = (m.w - 1) / m.k, ny = (m.h - 1) / m.k, fx = Math.min(Math.max((x - m.x0) / step, 0), nx - 0.001), fn = Math.min(Math.max((-z - m.n0) / step, 0), ny - 0.001), i = fx | 0, j = fn | 0, a = fx - i, b = fn - j, o = (j * m.w + i) * m.k, u = m.w * m.k;
    return (H[o] * (1 - a) + H[o + m.k] * a) * (1 - b) + (H[o + u] * (1 - a) + H[o + u + m.k] * a) * b;
  }
  range(): { lo: number; hi: number } { let lo = Infinity, hi = -Infinity; for (const v of this.H) { if (v < lo) lo = v; if (v > hi) hi = v; } return { lo, hi }; }
  /** four bytes a point, row 0 in the north: slope to the east, slope to the south, how far the ground stands above (or below) the ground about it, 255 */
  shading(): Uint8Array {
    const { m, H } = this, { w, h, cell } = m, out = new Uint8Array(w * h * 4), about = blur(blur(H, w, h, 9), w, h, 9);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(w - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(h - 1, j + 1), p = j * w + i, q = ((h - 1 - j) * w + i) * 4;
      out[q] = byte((H[j * w + i1] - H[j * w + i0]) / ((i1 - i0) * cell) / SLOPE); out[q + 1] = byte(-(H[j1 * w + i] - H[j0 * w + i]) / ((j1 - j0) * cell) / SLOPE); out[q + 2] = byte((H[p] - about[p]) / 12); out[q + 3] = 255;
    }
    return out;
  }
  /** cover_0.bin as a texture: under trees, bare rock, green, open country; row 0 in the north (the file has them one after another, from the south) */
  covering(b: Uint8Array): { data: Uint8Array; w: number; h: number; box: [number, number, number, number] } {
    const { m, step } = this, w = (m.w - 1) / m.k + 1, h = (m.h - 1) / m.k + 1, data = new Uint8Array(w * h * 4);
    for (let c = 0; c < 4; c++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[((h - 1 - j) * w + i) * 4 + c] = b[(c * h + j) * w + i];
    return { data, w, h, box: [m.x0 - step / 2, -this.n1 - step / 2, w * step, h * step] };
  }
  /** the texture's place on the map: west, north (as z), width and height in metres, each point in the middle of its texel */
  box(): [number, number, number, number] { const { m } = this; return [m.x0 - m.cell / 2, -this.n1 - m.cell / 2, m.w * m.cell, m.h * m.cell]; }
}
const byte = (v: number) => Math.round(Math.min(1, Math.max(-1, v)) * 127 + 128);
/** the mean of the square of 2r + 1 points about each one */
export function blur(H: Float32Array, w: number, h: number, r: number): Float32Array {
  const pass = (src: Float32Array, n: number, len: number, along: number, across: number) => {
    const out = new Float32Array(src.length);
    for (let l = 0; l < len; l++) {
      const o = l * across, at = (i: number) => src[o + Math.min(n - 1, Math.max(0, i)) * along]; let s = 0; for (let i = -r; i <= r; i++) s += at(i);
      for (let i = 0; i < n; i++) { out[o + i * along] = s / (2 * r + 1); s += at(i + r + 1) - at(i - r); }
    }
    return out;
  };
  return pass(pass(H, w, h, 1, w), h, w, w, 1);
}
