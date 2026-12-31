/** How long after a failure a list is asked for again, in ms: a layer that is on asks at every frame, and the search at every letter. */
const AGAIN = 15e3;

/** A list that is fetched when something first needs it, and once: when its layer is switched on, when something is typed in the search, when a link names a thing of it. Never before. */
export abstract class Late<T> {
  file: T | null = null; private coming: Promise<void> | null = null; private not = 0;
  constructor(private url: string) {}
  /** it is on its way: what is not found yet may still come */ get busy() { return !!this.coming; }
  /** settled when the list is here, or when it could not be had; `done` is called when it has come */
  load(done: () => void, /** a link is opened once: it asks though the last time failed, and once more if this fails too */ now = false): Promise<void> {
    if (now && !this.file) return this.fetch(done).then(() => (this.file ? undefined : new Promise((r) => setTimeout(r, 800)).then(() => (this.file ? undefined : this.fetch(done)))));
    if (this.file || (!this.coming && performance.now() < this.not)) return Promise.resolve(); return this.fetch(done);   // one that a link has on its way is waited for, also soon after a failure
  }
  private fetch(done: () => void): Promise<void> {
    return (this.coming ??= (async () => { try { const r = await globalThis.fetch(this.url); if (!r.ok) throw r.status; this.file = (await r.json()) as T; } catch { this.not = performance.now() + AGAIN; } finally { this.coming = null; } if (this.file) done(); })());
  }
}

/** Whether the page the site gives now is built of another program than the one that asks: `me` is its own address. */
export const isOld = (page: string, me: string): boolean => /\/assets\/index-[\w-]+\.js"/.test(page) && !page.includes(`/assets/${me.split(/[?#]/)[0].split('/').pop()}"`);

/** A part of the program that is fetched when something first needs it, and once: what is drawn only close to the ground. A visit that never gets there goes without. */
export class Part<T> {
  /** Whether the site has had a new release since this page was opened: its parts go by other names then, and no asking brings the old ones. Asked after a failure; set by main.ts, which tells the visitor */
  static old: () => Promise<boolean> = async () => false; private gone = false;
  got: T | null = null; private coming: Promise<T | null> | null = null; private not = 0;
  constructor(private get: () => Promise<T>) {}
  /** the part, or null when it could not be had; what draws asks at every frame, so it is not fetched again within seconds of a failure. `now`: somebody pressed for it */
  want(now = false): Promise<T | null> {
    if (this.got || this.gone || (!now && !this.coming && performance.now() < this.not)) return Promise.resolve(this.got);
    return (this.coming ??= this.get().then((m) => (this.got = m), async () => { this.gone = await Part.old().catch(() => false); this.not = performance.now() + AGAIN; return null; }).finally(() => { this.coming = null; }));
  }
}
