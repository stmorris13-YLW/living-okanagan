import type { Entity } from '../../shared/model.ts';
import type { Ctx, Rule } from '../../server/src/intel/engine.ts';
import { flow } from './adapters/env/water.ts';

/**
 * What is worth saying about the valley right now, from its instruments: the hills warmer than the valley floor, one end of
 * the lake blowing while the other is still, the lake and creeks against their usual. Each says only what was measured;
 * where a reason is offered it is marked as a guess.
 */
const H = 3600e3, VALLEY = 620;
type Met = { c?: number; mps?: number; deg?: number; h?: number };
type Trace = { t0: number; v: (number | null)[] };
const met = (e: Entity) => (e.props.met ?? {}) as Met, first = (e: Entity) => (e.props.readings as { name: string; value: number; unit: string }[] | undefined)?.[0];
const deg = (c: number) => `${(Math.round(c) || 0).toString().replace('-', '−')} °C`, mid = (v: number[]) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const from = (d: number) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round((((d % 360) + 360) % 360) / 45) % 8];
const stations = (c: Ctx) => c.entities('sensor').filter((e) => e.source === 'weather-stations' && c.now - e.t < 2.5 * H), floor = (c: Ctx) => stations(c).filter((e) => met(e).c !== undefined && (e.alt ?? 0) < VALLEY);
const at = (e: Entity) => ({ lat: e.lat, lon: e.lon }), m = (z?: number) => `${Math.round(z ?? 0).toLocaleString('en-CA')} m`;
/** a name in the middle of a sentence: "Vernon, Coldstream" reads as "Coldstream" */
const name = (e: Entity) => e.label.replace(/^(Vernon|Summerland), /, '').replace(/ snow station$/, '');

export const RULES: Rule[] = [
  { id: 'upside-down', run(c) {
    // An inversion: high stations warmer than the floor, both medians, so that one odd thermometer is not a story
    const low = floor(c), high = c.entities('sensor').filter((e) => e.source === 'mountain-snow' && (e.alt ?? 0) > 1200 && c.now - e.t < 4 * H).map((e) => ({ e, c: (e.props.readings as { name: string; value: number }[]).find((r) => r.name === 'Air')?.value })).filter((x): x is { e: Entity; c: number } => x.c !== undefined);
    if (low.length < 5 || high.length < 2) return; const l = mid(low.map((e) => met(e).c!)), u = mid(high.map((x) => x.c)); if (u - l < 2.5) return;
    const top = high.reduce((a, b) => (b.c > a.c ? b : a)), z = high.reduce((s, x) => s + x.e.alt!, 0) / high.length;
    c.emit({ id: 'upside-down', kind: 'weather', text: `It is warmer up high than in the valley: ${deg(top.c)} at ${name(top.e)}, ${m(top.e.alt)} up, and ${deg(l)} on the valley floor.`, certainty: 'observed', ...at(top.e), weight: 0.9, evidence: [top.e, ...high.filter((x) => x !== top).map((x) => x.e), ...low.slice(0, 5)] });
    if (u - l > 5) c.emit({ id: 'lid', kind: 'weather', text: `Cold air is pooled under warm, by ${Math.round(u - l)} degrees over ${m(z - mid(low.map((e) => e.alt!)))}. Fog, low cloud and smoke tend to stay in the valley when it is like this.`, certainty: 'inferred', weight: 0.7, evidence: [...high.map((x) => x.e), ...low.slice(0, 5)] });
  } },
  { id: 'apart', run(c) {
    const l = floor(c).sort((a, b) => met(a).c! - met(b).c!); if (l.length < 8) return; const a = l[0], b = l.at(-1)!, d = met(b).c! - met(a).c!; if (d < 5) return;
    c.emit({ id: 'apart', kind: 'weather', text: `The valley is ${Math.round(d)} degrees apart: ${deg(met(a).c!)} at ${name(a)} and ${deg(met(b).c!)} at ${name(b)}.`, certainty: 'observed', ...at(a), weight: d > 8 ? 0.8 : 0.62, evidence: [a, b] });
  } },
  { id: 'day-on-day', run(c) {
    const d = floor(c).map((e) => { const t = e.props.trace as Trace | undefined, now = t?.v.at(-1), was = t && t.v.length >= 25 ? t.v[0] : null; return now != null && was != null ? now - was : undefined; }).filter((x): x is number => x !== undefined); if (d.length < 6) return; const v = mid(d); if (Math.abs(v) < 6) return;
    c.emit({ id: 'day-on-day', kind: 'weather', text: `The valley is about ${Math.round(Math.abs(v))} degrees ${v > 0 ? 'warmer' : 'colder'} than it was at this hour yesterday.`, certainty: 'observed', weight: 0.7, evidence: floor(c).slice(0, 6) });
  } },
  { id: 'wind', run(c) {
    // only instruments at the usual 10 m are set against each other: the orchard stations' stand at 1.5 m, where it is lighter
    const l = stations(c).filter((e) => met(e).mps !== undefined && met(e).h === 10).sort((a, b) => met(b).mps! - met(a).mps!), a = l[0]; if (!a) return; const kmh = (e: Entity) => Math.round(met(e).mps! * 3.6), v = kmh(a), b = l.at(-1)!; if (v < 25) return;
    c.emit({ id: 'wind', kind: 'weather', text: `${v >= 40 ? 'Strong wind' : 'Windy'} at ${name(a)}: ${v} km/h${met(a).deg !== undefined ? ` from the ${from(met(a).deg!)}` : ''}${l.length > 1 && v - kmh(b) >= 15 ? `, while ${name(b)} has ${kmh(b) < 4 ? 'almost none' : `${kmh(b)} km/h`}` : ''}.`, certainty: 'observed', ...at(a), weight: v >= 40 ? 0.85 : 0.6, evidence: l.length > 1 ? [a, b] : [a] });
  } },
  { id: 'water', run(c) {
    const l = c.entities('gauge').filter((e) => e.source === 'river-gauges' && c.now - e.t < 6 * H), air = floor(c).map((e) => mid(((e.props.trace as Trace | undefined)?.v ?? []).filter((x): x is number => x !== null).concat(met(e).c!))), cold = air.length ? mid(air) : 5;
    const month = new Date(c.now - 7 * H).toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'long' });
    for (const e of l) {
      const r = first(e), u = e.props.usual as [number, number] | undefined, t = e.props.trace as Trace | undefined; if (!r) continue;
      if (r.name === 'Level above the sea' && u) { const off = r.value > u[1] ? r.value - u[1] : r.value < u[0] ? r.value - u[0] : 0; if (Math.abs(off) >= 0.05) c.emit({ id: 'lake', kind: 'water', text: `${e.label.replace(/ at .*/, '')} is ${Math.round(Math.abs(off) * 100)} cm ${off > 0 ? 'above' : 'below'} its usual range for ${month}, at ${r.value.toFixed(2)} m above the sea.`, certainty: 'observed', ...at(e), weight: Math.abs(off) > 0.2 ? 0.85 : 0.6, evidence: [e] }); continue; }
      if (r.name !== 'Flow' || !t) continue; const v = t.v.filter((x): x is number => x !== null); if (v.length < 12) continue;
      const was = v[0], up = was > 0 ? r.value / was : 0, big = r.value - was > 0.25;
      // a creek icing over backs up at its gauge and reads as more water, so in the cold that is what is said
      if (big && up >= 1.3) c.emit(cold < -1 ? { id: 'ice:' + e.id, kind: 'water', text: `${e.label.replace(/,.*/, '')} reads ${Math.round((up - 1) * 100)}% more flow than a day ago. After a day this cold that can be ice at the gauge, not more water.`, certainty: 'inferred', ...at(e), weight: 0.45, evidence: [e] }
        : { id: 'rising:' + e.id, kind: 'water', text: `${e.label.replace(/,.*/, '')} is rising: ${flow(r.value)} m³/s, from ${flow(was)} a day ago.`, certainty: 'observed', ...at(e), weight: Math.min(0.9, 0.55 + up * 0.08), evidence: [e] });
      else if (u && cold >= -1 && u[1] > 0.2 && r.value > u[1] * 1.6) c.emit({ id: 'high:' + e.id, kind: 'water', text: `${e.label.replace(/,.*/, '')} is running high for ${month}: ${flow(r.value)} m³/s, where ${flow(u[0])} to ${flow(u[1])} is usual.`, certainty: 'observed', ...at(e), weight: 0.65, evidence: [e] });
    }
  } },
  { id: 'new-snow', run(c) {
    const l = c.entities('sensor').filter((e) => e.source === 'mountain-snow' && c.now - e.t < 6 * H).map((e) => ({ e, cm: (e.props.readings as { name: string; value: number }[]).find((r) => r.name === 'Change in 24 hours')?.value ?? 0 })).filter((x) => x.cm >= 8).sort((a, b) => b.cm - a.cm); if (!l.length) return;
    c.emit({ id: 'new-snow', kind: 'weather', text: `${l[0].cm} cm more snow at ${name(l[0].e)} than a day ago${l[1] ? `, and ${l[1].cm} cm at ${name(l[1].e)}` : ''}.`, certainty: 'observed', ...at(l[0].e), weight: l[0].cm >= 20 ? 0.9 : 0.7, evidence: l.map((x) => x.e) });
  } },
  { id: 'air', run(c) {
    const l = c.entities('sensor').filter((e) => e.source === 'air-quality-health' && c.now - e.t < 3 * H && (first(e)?.value ?? 0) >= 4).sort((a, b) => first(b)!.value - first(a)!.value), e = l[0]; if (!e) return;
    c.emit({ id: 'air', kind: 'air-quality', text: `The Air Quality Health Index is ${first(e)!.value} in the ${e.label.replace(/^.*, /, '')}: ${String(e.props.risk).toLowerCase()} risk.`, certainty: 'observed', ...at(e), weight: first(e)!.value >= 7 ? 0.95 : 0.75, evidence: l });
  } },
];
