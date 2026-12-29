// MAP-064: every landmark is to name the page its facts come from. Those that do not may only get fewer. See docs/LANDMARK-SOURCES.md.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const at = new URL('../places/', import.meta.url);
/** How many still name none, by file. Lower a number when sources are found; never raise one. */
const WITHOUT: Record<string, number> = { beaches: 22, pandosy: 20, mission: 12, downtown: 3, kettle: 5, rutland: 5, waterfront: 0, northend: 0 };

it('no more landmarks are without a source than before', () => {
  for (const f of readdirSync(at)) {
    const none = ((JSON.parse(readFileSync(new URL(f, at), 'utf8')).landmarks ?? []) as { name: string; link?: unknown }[]).filter((m) => !m.link).map((m) => m.name), most = WITHOUT[f.replace('.json', '')] ?? 0;
    expect(none.length, `${f}: a new landmark names its page. Without one now: ${none.join(', ')}`).toBeLessThanOrEqual(most);
  }
});
