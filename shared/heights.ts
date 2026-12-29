/**
 * The height of the land, as a grid of 16ths of a metre: row 0 in the south, packed as tools/bake/codec.py writes it ("LBH2":
 * the steps along each row, of those the steps again, zigzag, the low bytes before the high ones). Of a large map the page takes
 * every fourth height first (height_4.bin), which the server thins from the whole file, so the two always belong together.
 */
export const EVERY = 4;
/** how many heights are left of `n` in a row; the last one is always kept */
export const left = (n: number) => Math.ceil((n - 1) / EVERY) + 1;
/** Is the file so large that a small one first is worth a second request? From 2 MB unpacked. */
export const worthThinning = (w: number, h: number) => w * h > 1e6;

export const unI2 = (src: Uint8Array, o: number, n: number, c: number) => {
  const out = new Int16Array(n * c);
  for (let j = 0; j < c; j++) { const lo = o + j * 2 * n, hi = lo + n; let v = 0; for (let i = 0, k = j; i < n; i++, k += c) { const z = src[lo + i] | (src[hi + i] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) | 0; out[k] = v; } }
  return out;
};
export function decodeHeight(buf: ArrayBuffer, w: number, h: number): Int16Array {
  const src = new Uint8Array(buf); if (new DataView(buf).getUint32(0) !== 0x4c424832) return new Int16Array(buf); // "LBH2"
  const d = unI2(src, 4, w * h, 1); for (let r = 0; r < h; r++) { let v = 0; for (let i = r * w, e = i + w; i < e; i++) { v = (v + d[i]) | 0; d[i] = v; } } return d;
}
export function encodeHeight(a: Int16Array, w: number, h: number): Uint8Array {
  const n = w * h, out = new Uint8Array(4 + 2 * n); out.set([0x4c, 0x42, 0x48, 0x32]);
  for (let r = 0, i = 0, was = 0; r < h; r++) for (let c = 0; c < w; c++, i++) { const step = ((a[i] - (c ? a[i - 1] : 0)) << 16) >> 16, d = ((step - was) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 0xffff; was = step; out[4 + i] = z & 255; out[4 + n + i] = z >> 8; }
  return out;
}
/** Every fourth height of every fourth row. Where the grid does not end on one, its edge stands in for the point past it. */
export function thin(a: Int16Array, w: number, h: number): Int16Array {
  const W = left(w), H = left(h), out = new Int16Array(W * H);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) out[r * W + c] = a[Math.min(h - 1, r * EVERY) * w + Math.min(w - 1, c * EVERY)];
  return out;
}
