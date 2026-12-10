import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { fetchWalkingRoute } from './routing';
const point = z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]);
export const requestWalkingRoute = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ from: point, to: point }))
  .handler(async ({ data }) => {
    try { return { route: await fetchWalkingRoute(data.from, data.to), error: null }; }
    catch { return { route: null, error: 'Walking route service is unavailable. Please try again.' }; }
  });
