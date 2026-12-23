/** The ground's relief, for a city that is not flat or not near sea level. */

/** Lowest and highest of a height grid (gw × gh, row 0 south) within a square of `n` cells from column c0, row r0. */
export function relief(H: ArrayLike<number>, gw: number, gh: number, c0: number, r0: number, n: number): { lo: number; hi: number } {
  const at = (v: number, m: number) => Math.min(m - 1, Math.max(0, Math.round(v)));
  let lo = Infinity, hi = -Infinity;
  for (let r = at(r0, gh); r <= at(r0 + n, gh); r++) for (let c = at(c0, gw); c <= at(c0 + n, gw); c++) { const v = H[r * gw + c]; if (v < lo) lo = v; if (v > hi) hi = v; }
  return { lo, hi };
}

/**
 * Distance along a downward ray (origin o, direction d with d[1] < 0) to the ground. The ray is walked from the height of
 * the highest ground `top` down to sea level, so a hill in front is met before the valley behind it, then halved in on.
 */
export function meetGround(height: (x: number, z: number) => number, o: readonly number[], d: readonly number[], top: number): number {
  const over = (t: number) => o[1] + d[1] * t - height(o[0] + d[0] * t, o[2] + d[2] * t);
  const end = -o[1] / d[1], from = Math.max(0, (top - o[1]) / d[1]); if (end <= from) return Math.max(0, end);
  // steps of about 60 m, at most 400 of them: a ray near the horizon crosses tens of kilometres
  const n = Math.min(400, Math.max(8, Math.ceil((end - from) / 60))), step = (end - from) / n; let a = from, b = end;
  for (let i = 1; i <= n; i++) { const t = from + step * i; if (over(t) <= 0) { b = t; break; } a = t; }
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (over(m) <= 0) b = m; else a = m; }
  return b;
}
