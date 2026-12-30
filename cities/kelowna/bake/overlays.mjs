/**
 * What the scripts that make lines to lay over the city share (web/src/live/overlays.ts): pipes.mjs and network.mjs. Each knows
 * only its own layers, so the list of them, o/meta.json, is read before it is written, and what somebody else made stays in it.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join as path } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = process.env.OVERLAYS_DIR ?? fileURLToPath(new URL('../static/city/o/', import.meta.url));
/** Lines [[x, n], ...] in whole metres that meet end to end are one line, without the points that a straight run can do without: fewer to send and to draw. */
export function join(l) {
  const key = (p) => p.join(), ends = new Map(), used = new Set(), out = []; l.forEach((p, i) => { for (const e of [p[0], p.at(-1)]) ends.set(key(e), [...(ends.get(key(e)) ?? []), i]); });
  const grow = (run) => { for (;;) { const at = ends.get(key(run.at(-1))).filter((i) => !used.has(i)); if (at.length !== 1 || ends.get(key(run.at(-1))).length !== 2) return run; used.add(at[0]); const p = l[at[0]]; run.push(...(key(p[0]) === key(run.at(-1)) ? p : [...p].reverse()).slice(1)); } };
  l.forEach((p, i) => { if (used.has(i)) return; used.add(i); out.push(grow(grow([...p]).reverse())); });
  return out.map((p) => p.filter((q, i) => !i || key(q) !== key(p[i - 1]))).filter((p) => p.length > 1).map((p) => p.filter((q, i) => { if (!i || i === p.length - 1) return true; const [a, b] = [p[i - 1], p[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return !d || Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / d > 0.7; }));
}
export const long = (p) => p.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
export const km = (l) => Math.round(l.reduce((t, p) => t + long(p), 0) / 1000);
/** Beside its name, colour and note, what the page may be told of a layer: `card` makes its lines open one when they are pressed, `slot` draws it so many places to the right of its road, `dash` broken, `wide` so many pixels wide, `day` always by one day of the week. See web/src/live/overlays.ts. */
const TOLD = ['card', 'slot', 'dash', 'wide', 'day'], told = (o) => Object.fromEntries(TOLD.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
/** Lines that each know what they are, [[line, [thing, ...]], ...], as the file has them: the things once, and for each line the numbers of its own. */
export function whose(l) { const list = [], at = new Map(), who = l.map(([, things]) => things.map((t) => { const k = JSON.stringify(t); if (!at.has(k)) { at.set(k, list.length); list.push(t); } return at.get(k); })); return { lines: l.map(([p]) => p), who, list }; }
/** Writes the files of these layers and puts them in the list: each { id, name, color, note, group?, lines?, who?, list?, points?, card?, slot?, dash?, wide?, day? }, in its old place if it had one. */
export function put(layers, dir = HERE, more = {}) {
  mkdirSync(dir, { recursive: true }); const list = path(dir, 'meta.json'), old = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')).overlays : [];
  for (const { id, name, lines, points, who, list: things } of layers) { const text = JSON.stringify({ lines: lines?.map((p) => p.flat()), points: points?.flat(), who, list: things }) + '\n'; writeFileSync(path(dir, id + '.json'), text); console.log(name, lines ? `${lines.length} lines, ${km(lines)} km,` : `${points.length} points,`, `${Math.round(text.length / 1024)} kB`); }
  const info = new Map([...old, ...layers].map((q) => [q.id, { id: q.id, name: q.name, color: q.color, group: q.group, note: q.note, ...told(q) }])), hash = createHash('sha256');
  // the page asks for every file by the one version, so all of them count in it
  for (const id of info.keys()) hash.update(readFileSync(path(dir, id + '.json')));
  const rest = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};   // a key, or whatever else the list has
  writeFileSync(list, JSON.stringify({ ...rest, ...more, v: hash.digest('hex').slice(0, 10), overlays: [...info.values()] }, null, 1) + '\n');
}
