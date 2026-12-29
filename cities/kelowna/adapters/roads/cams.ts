import { defineAdapter, ts } from '../../../../server/src/core/adapter.ts';
import { inBounds, type Entity } from '../../../../shared/model.ts';

/**
 * The Province's highway cameras in the valley: a still picture every two to fifteen minutes from the bridge, Highways 97, 33 and 6 and
 * the lookout over Kalamalka Lake. Cameras on one pole are one mark on the map with a picture for each way it looks. The pictures
 * stay with DriveBC and are fetched through the server only when somebody opens a card.
 */
const DEG: Record<string, number> = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
const OLD = 3 * 3600e3, CREDIT = 'Camera picture: Province of British Columbia, DriveBC';
export interface View { image: string; /** the way it looks, a compass bearing */ heading: number; t: number }

/** "WR Bennett Bridge east end, connecting Kelowna and West Kelowna, looking west." as a short name and where that is */
export function words(name: string, caption: string): { label: string; where?: string } {
  const c = caption.replace(/,? looking (north|south|east|west)+( (along|on) Highway \w+)?/i, '').replace(/,? connecting Kelowna and West Kelowna/i, '').replace(/[\s.,]+$/, '').trim(), [head, ...rest] = c.split(', '), own = name.replace(/ - [NSEW]{1,2}$/, '').trim();
  // a camera with a name of its own keeps it, and so does one whose caption opens with a distance
  if (/ about \d+ km /.test(head) || (own === name.trim() && /^[A-Za-z' ]+$/.test(own))) return { label: own, where: c };
  return { label: head, where: [...rest, /\d/.test(own) || head.includes(own) ? '' : own].filter(Boolean).join(', ') || undefined };
}

export function cams(list: any[], now: number): Entity[] {
  const spots = new Map<string, { cam: any; view: View }[]>();
  for (const c of list) {
    const [lon, lat] = c.location?.coordinates ?? [], t = ts(c.last_update_modified), heading = DEG[c.orientation];
    if (!c.is_on || !c.should_appear || c.marked_stale || lat == null || !inBounds(lat, lon) || !t || t > now + 10 * 60e3 || now - t > OLD || !Number.isInteger(c.id)) continue;
    const k = `${lat.toFixed(4)},${lon.toFixed(4)}`; spots.set(k, [...(spots.get(k) ?? []), { cam: c, view: { image: `https://www.drivebc.ca/images/${c.id}.jpg?t=${Math.round(t / 1000)}`, heading: heading ?? -1, t } }]);
  }
  return [...spots.values()].map((l): Entity => {
    l.sort((a, b) => a.view.heading - b.view.heading); const { cam, view } = l[0], [lon, lat] = cam.location.coordinates, { label, where } = words(cam.name, cam.caption), partner = /in cooperation with ([^.]+)/.exec(cam.credit ?? '')?.[1];
    return {
      id: 'drivebc-webcams:' + Math.min(...l.map((x) => x.cam.id)), kind: 'camera', source: 'drivebc-webcams', basis: 'observed', label, lat, lon, heading: view.heading < 0 ? undefined : view.heading, t: Math.max(...l.map((x) => x.view.t)), expires: Math.max(...l.map((x) => x.view.t)) + OLD,
      props: { image: view.image, views: l.map((x) => x.view), attribution: CREDIT + (partner ? `, with ${partner}` : ''), Where: where, Elevation: `${cam.elevation} m`, 'New picture': `about every ${Math.max(1, Math.round((cam.update_period_mean || 900) / 60))} min`, url: `https://www.drivebc.ca/cameras/${cam.id}` },
    };
  });
}

export default defineAdapter({
  id: 'drivebc-webcams',
  intervalMs: 5 * 60e3,
  staleAfterMs: 60 * 60e3,
  async poll(ctx) {
    const list = await ctx.json<any[]>('https://www.drivebc.ca/api/webcams/'); if (!Array.isArray(list) || list.length < 100) throw new Error('the camera list is not a list of cameras');
    ctx.setEntities(cams(list, Date.now()));
  },
});
