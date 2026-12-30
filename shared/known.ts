import type { Basis, Observation } from './model.ts';
import { LOCALE } from './units.ts';

/**
 * The agreed words for how a thing is known (docs/DATA-TRUST.md). Two questions, kept apart. How is it known? One of six words, always.
 * Whose form is it? Asked only of what has a form of its own, and nothing is said where that was measured or mapped.
 * Between the two: is there one real thing it stands for? Yes: representative. No: simulated.
 * A sign never stands without its word, except in a list whose key is in view.
 */
export interface Word { sign: string; word: string; /** for a visitor */ means: string }
/** How is it known? Surest first: the order for lists. */
export const KNOWN: Record<Basis, Word> = {
  observed: { sign: '●', word: 'Observed', means: 'Measured by an instrument, sent by a vehicle, or reported by an authority or an eyewitness, about now.' },
  recorded: { sign: '■', word: 'Recorded', means: 'Surveyed, mapped or written down, as it was at the date given.' },
  estimated: { sign: '◐', word: 'Estimated', means: 'Worked out from what was observed or recorded. A forecast is an estimate too.' },
  scheduled: { sign: '○', word: 'Scheduled', means: 'Announced, or in a timetable. Nobody has confirmed it.' },
  historical: { sign: '□', word: 'Historical', means: 'A record of something that is over.' },
  simulated: { sign: '◌', word: 'Simulated', means: 'Made up by a rule. There is no such single thing in reality.' },
};
export const BASES = Object.keys(KNOWN) as Basis[];
/** Whose form is it? Nothing is said of a form that was measured or mapped. */
export const FORM: Record<'representative' | 'partly', Word> = {
  representative: { sign: '△', word: 'Representative', means: 'A real thing in its real place, whose form is our own reading.' },
  partly: { sign: '△', word: 'Partly representative', means: 'A real thing in its real place. Some of its form was measured or mapped, and some is our own reading.' },
};
/** How a sentence in "City activity" is known, in the same words: it is about an argument, so it keeps its own field. */
export const CERTAINTY: Record<Observation['certainty'], Basis> = { observed: 'observed', correlation: 'estimated', inferred: 'estimated' };

/** What is drawn and has no switch: a source record names these beside the ids of layers. None may have the id of a layer. */
export const GROUND = {
  land: 'The land', cover: 'Ground cover', buildings: 'Buildings', streets: 'Streets', names: 'Names and neighbourhoods', lamps: 'Street lights',
  lake: 'Level of the lake', snow: 'Snow and ice', weather: 'Weather and light', landmarks: 'Landmarks', rink: 'Ice rink',
  lakewater: 'Samples of lake water',   // not drawn: only told, on the card of a lake
} as const;
export type GroundId = keyof typeof GROUND;

/** the form `asOf` has: a year, a month or a day, or two of them with a stroke between */
const DAY = '\\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\\d|3[01]))?)?', AS_OF = new RegExp(`^${DAY}(?:/${DAY})?$`);
export const isAsOf = (s: string) => AS_OF.test(s) && s.split('/').every((d) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d)) && (!s.includes('/') || s.split('/')[0] < s.split('/')[1]);
const day = (s: string) => (s.length === 4 ? s : new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', year: 'numeric', month: 'long', ...(s.length > 7 ? { day: 'numeric' } : {}) }).format(Date.parse(s)));
/** `asOf` in words: "2021", "1919 to 2026", "16 December 2026", "not known" */
export const asOfWords = (s: string | null) => (s === null ? 'not known' : s.split('/').map(day).join(' to '));
