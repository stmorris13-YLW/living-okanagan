import type { Told } from '../../../shared/city.ts';
import { Late } from './late.ts';

/** What the cards of the city's landmarks say: /city/landmarks.json, which the build makes of the city's own files (setAside in shared/city.ts). The first card of a landmark asks for it. */
export class Texts extends Late<Record<string, Told>> {
  /** the texts of one, or null while they are not here */ of(name: string): Told | null { return this.file && Object.hasOwn(this.file, name) ? this.file[name] : null; }
  /** what its card says until then */ get wait() { return this.file ? 'What is told of this place has changed since this page was opened. Reload the page to read it.' : this.busy ? 'Loading what is told of this place…' : 'What is told of this place could not be loaded. It is tried again while this card is open.'; }
}
