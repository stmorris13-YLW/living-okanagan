import { CITY, type City } from '../../../shared/city.ts';
import { KNOWN } from '../../../shared/known.ts';
import { plainText } from '../ui/dom.ts';
import { firstOf, LAYERS, type Layer } from './layers.ts';
import type { LayerTrust } from './trust.ts';

/** What the Layers panel does without a page: the order of the groups, the filter and the presets. */
export interface Group { name: string; layers: Layer[] }
type Set_ = City['layers'];

/** The layers in the city's groups, both in its order. What no group names follows in the group it came with, so that a new layer is never missing. */
export function arranged(list: Layer[] = LAYERS, set: Set_ = CITY.layers): Group[] {
  const out: Group[] = (set?.groups ?? []).map((g) => ({ name: g.name, layers: g.ids.flatMap((id) => list.find((l) => l.id === id) ?? []) })), named = new Set(out.flatMap((g) => g.layers));
  for (const l of list) if (!named.has(l)) { const g = out.find((x) => x.name === l.group); if (g) g.layers.push(l); else out.push({ name: l.group, layers: [l] }); }
  return out.filter((g) => g.layers.length);
}

/** Does a layer answer to what was typed? Every word has to be in its name, note or group, in its sources, in how it is known, or in its state. */
export function answers(q: string, l: Layer, t?: LayerTrust): boolean {
  const words = plainText(q).split(/\s+/).filter(Boolean); if (!words.length) return true;
  const says = plainText([l.name, l.note, l.group, ...(t?.sources ?? []).flatMap((s) => [s.name, s.provider]), ...(t?.basis ?? []).map((b) => KNOWN[b].word), ...(t?.ill ?? []).map((s) => s.state)].join(' ')); return words.every((w) => says.includes(w));
}

export interface Preset { name: string; on: string[] | null }
/** The map's own choice first, then the city's. */
export const presets = (set: Set_ = CITY.layers): Preset[] => [{ name: 'As it opens', on: null }, ...(set?.presets ?? [])];
/** What a preset asks of each layer, those that come later in the visit too: undefined is the map's own choice. */
export function asks(p: Preset, set: Set_ = CITY.layers, list: Layer[] = LAYERS): Map<string, boolean | undefined> {
  const ids = new Set([...list.map((l) => l.id), ...(set?.groups ?? []).flatMap((g) => g.ids)]); if (!p.on) return new Map([...ids].map((id) => [id, firstOf(id)]));
  const on = new Set(p.on), keep = new Set(set?.keep); return new Map([...ids].filter((id) => !keep.has(id)).map((id) => [id, on.has(id)]));
}
/** Is the list as this asks? */
export const holds = (m: Map<string, boolean | undefined>, list: Layer[] = LAYERS) => list.every((l) => (m.get(l.id) ?? l.on) === l.on);
