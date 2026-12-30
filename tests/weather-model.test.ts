// The model weather of a city without a weather service of its own ends, counted from the hour it is for (server/src/adapters/env/weather.ts)
import { expect, it } from 'vitest';
import model from '../server/src/adapters/env/weather.ts';

it('is withdrawn three hours after the hour it is for, whenever it was fetched', async () => {
  const said: unknown[][] = [], t = 1_798_600_500; await model.poll({ json: async () => ({ current: { time: t, interval: 900, temperature_2m: 2.4, cloud_cover: 80, weather_code: 3, is_day: 1 } }), env: (...a: unknown[]) => { said.push(a); } } as any);
  const [key, value, at, basis, expires] = said[0]; expect([key, basis]).toEqual(['weather', 'estimated']); expect(value).toMatchObject({ tempC: 2.4, wx: 'cloudy' }); expect(at).toBe(t * 1000); expect(expires).toBe(t * 1000 + 3 * 3600e3);
});
