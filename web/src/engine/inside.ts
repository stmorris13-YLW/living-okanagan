/** Whether a point (u, v) is in one of the triangles of a tile's flat shape: `p` has x, y, z and one more for each corner, `i` three corners for each triangle. */
export function inside(p: ArrayLike<number>, i: ArrayLike<number>, u: number, v: number): boolean {
  const side = (a: number, b: number) => (p[b] - p[a]) * (v - p[a + 2]) - (p[b + 2] - p[a + 2]) * (u - p[a]);
  for (let k = 0; k + 2 < i.length; k += 3) { const a = i[k] * 4, b = i[k + 1] * 4, c = i[k + 2] * 4, q = side(a, b), r = side(b, c), s = side(c, a); if ((q >= 0 && r >= 0 && s >= 0) || (q <= 0 && r <= 0 && s <= 0)) return true; }
  return false;
}
