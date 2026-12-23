import { defineAdapter, scrubKeys, ts } from '../../core/adapter.ts';
import type { Entity } from '../../../../shared/model.ts';
import { CITY, type Device } from '../../../../shared/city.ts';

/**
 * A city's own instruments: a weather station on a roof, a water level on a dock, anything that answers an https address with
 * JSON. Listed in city.json ("devices") with where each number is in the answer, and no code. Home Assistant, ThingSpeak,
 * ESPHome behind a proxy and most sensor clouds can all be read this way. docs/IOT.md has examples.
 *
 * The server asks the device; nothing can be pushed to the server, so there is no way in from outside to guard.
 */
const MIN = 60e3, HOUR = 60 * MIN;

/** "main.temp" or "feeds.0.field1" in a JSON answer */
export function pick(o: unknown, path: string): unknown { let v: any = o; for (const k of path.split('.')) { if (v === null || typeof v !== 'object' || !Object.hasOwn(v, k)) return undefined; v = v[k]; } return v; }
/** a number, or a string that is one: many services send "21.3" */
const number = (v: unknown) => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN; return Number.isFinite(n) ? n : undefined; };
const MPS: Record<string, number> = { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, kn: 0.514444 };
const round = (v: number) => { const a = Math.abs(v), k = a >= 100 ? 1 : a >= 10 ? 10 : 100; return Math.round(v * k) / k; };

/** one device's answer → the thing on the map. Nothing when none of its numbers is there, or the answer is old. */
export function deviceEntity(d: Device, answer: unknown, now: number): Entity | undefined {
  const every = (d.every ?? 5) * MIN, old = Math.max(HOUR, 4 * every), said = d.time ? ts(pick(answer, d.time)) : undefined;
  if (d.time && said === undefined) return undefined; const t = Math.min(said ?? now, now); if (now - t > old) return undefined;
  const got = d.readings.map((r) => { const v = number(pick(answer, r.path)); return { r, v: v === undefined ? undefined : v * (r.times ?? 1) + (r.plus ?? 0) }; }).filter((x): x is { r: Device['readings'][number]; v: number } => x.v !== undefined); if (!got.length) return undefined;
  const as = (k: string) => got.find((x) => x.r.as === k), air = as('air'), wind = as('wind'), from = as('windFrom');
  const met = air || wind ? { c: air && (air.r.unit === '°F' ? (air.v - 32) / 1.8 : air.v), ...(wind ? { mps: wind.v * MPS[wind.r.unit ?? 'm/s'], deg: from?.v, h: d.windHeightM } : {}) } : undefined;
  return {
    id: 'devices:' + d.id, kind: 'sensor', source: 'devices', basis: 'observed', label: d.name, lat: d.lat, lon: d.lon, t, expires: t + old,
    props: { readings: got.map(({ r, v }) => ({ name: r.name, value: round(v), unit: r.unit ?? '' })), ...(met ? { met } : {}), ...(d.by ? { 'Run by': d.by } : {}), ...(d.time ? {} : { status: 'The device gives no time; this is when it was read' }) },
  };
}

const list = CITY.devices ?? [], due = new Map<string, number>(), last = new Map<string, Entity>(), silent = new Set<string>();
export default list.length ? defineAdapter({
  id: 'devices',
  intervalMs: MIN,
  optional: [...new Set(list.map((d) => d.key).filter((k): k is string => !!k))],
  staleAfterMs: Math.max(HOUR, ...list.map((d) => (d.every ?? 5) * 4 * MIN)),
  async poll(ctx) {
    const now = Date.now(), ask = list.filter((d) => (due.get(d.id) ?? 0) <= now);
    const r = await Promise.allSettled(ask.map(async (d) => { due.set(d.id, now + (d.every ?? 5) * MIN - 5e3); const key = d.key && ctx.secret(d.key); return deviceEntity(d, await ctx.json(d.url, { timeoutMs: 15e3, maxBytes: 1e6, headers: key ? { authorization: `Bearer ${key}` } : undefined }), now); }));
    // one silent device does not take the others off the map; its own last reading goes when it is old
    r.forEach((x, i) => {
      const { id } = ask[i]; if (x.status === 'fulfilled' && x.value) { last.set(id, x.value); silent.delete(id); return; }
      if (!silent.has(id)) ctx.log(`${id}: ${x.status === 'rejected' ? scrubKeys(String(x.reason?.message ?? x.reason)) : 'answered, but with no recent number where city.json says to look'}`); silent.add(id);
    });
    for (const [id, e] of last) if (e.expires! < now) last.delete(id);
    ctx.setEntities([...last.values()]);
    if (ask.length && !last.size) throw new Error(`none of ${list.length} device${list.length > 1 ? 's' : ''} answered with a reading`);
  },
}) : [];
