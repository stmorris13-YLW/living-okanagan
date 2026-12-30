// What a browser that cannot draw the map gets instead (`fallback` in web/src/main.ts): a short film, and a still while it loads. Until 30 December 2026 Kelowna had neither, and
// the page promised a film over an empty screen. docs/workstreams/WS-FILM.md says where the film comes from.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const file = (f: string) => readFileSync(new URL('../static' + f, import.meta.url)), src = (f: string) => readFileSync(new URL('../../../' + f, import.meta.url), 'utf8');
/** the names of an mp4's outermost parts, in order */
const parts = (b: Buffer) => { const r: string[] = []; for (let i = 0; i + 8 <= b.length;) { r.push(b.toString('latin1', i + 4, i + 8)); const n = b.readUInt32BE(i); if (n < 8) break; i += n; } return r; };

it('the film and the still that the page asks for are there', () => {
  const page = src('web/src/main.ts'); for (const f of ['/media/preview.mp4', '/media/poster.jpg']) { expect(page).toContain(`'${f}'`); expect(file(f).length, f).toBeGreaterThan(20e3); }
  expect(file('/media/poster.jpg').readUInt16BE(0)).toBe(0xffd8); expect(src('web/index.html')).toContain('/media/poster.jpg');
});
it('the film starts before all of it has come, and is no heavier than 4 MB', () => {
  const b = file('/media/preview.mp4'), p = parts(b); expect(p[0]).toBe('ftyp'); expect(p.indexOf('moov')).toBeGreaterThan(0); expect(p.indexOf('moov')).toBeLessThan(p.indexOf('mdat')); expect(b.length).toBeLessThan(4e6);
});
it('every sentence that promises a film ends with the promise, so that it can be taken back where none plays', () => {
  // the page's own rule, read out of it: without the listener, or with another rule, this fails
  const page = src('web/src/main.ts'), rule = /addEventListener\('error', \(\) => \{ f\.querySelector\('p'\)!\.textContent = why\.replace\(\/(.+?)\/, ''\); \}\)/.exec(page)?.[1]; expect(rule, 'the listener for a film that fails').toBeTruthy();
  const cut = (s: string) => s.slice(1, -1).replace(new RegExp(rule!), ''), said = page.match(/'[A-Z][^'\n]*short film[^'\n]*'/g) ?? []; expect(said.length).toBe(3);
  for (const s of said) { expect(cut(s), s).toMatch(/^[A-Z].+\.$/); expect(cut(s)).not.toContain('film'); }
});
it('the server says that it is a video', () => { expect(src('server/src/main.ts')).toContain("'.mp4': 'video/mp4'"); });
