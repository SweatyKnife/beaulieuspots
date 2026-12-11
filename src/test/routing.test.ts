import { describe, expect, it } from "vitest";
import { formatDistance, formatDuration } from "@/lib/routing";

describe("walking estimates", () => {
  it("formats distance", () => { expect(formatDistance(432)).toBe("430 m"); expect(formatDistance(1520)).toBe("1.5 km"); });
  it("rounds to at least one minute", () => { expect(formatDuration(20)).toBe("1 min"); expect(formatDuration(600)).toBe("10 min"); });
});

import { haversine } from "@/lib/routing";
import { test as t2, expect as e2 } from "vitest";
t2("haversine ~111 m per 0.001 deg latitude", () => {
  e2(Math.round(haversine([48.1, -1.6], [48.101, -1.6]))).toBe(111);
});

import { afterEach, vi } from 'vitest';
import { fetchWalkingRoute } from '@/lib/routing';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it('uses the foot route geometry in latitude-longitude order and a 5 km/h estimate', async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ routes: [{ distance: 500, geometry: { coordinates: [[-1.6385, 48.1158], [-1.6392, 48.1164]] } }] }) });
  vi.stubGlobal('fetch', request);
  const route = await fetchWalkingRoute([48.1158, -1.6385], [48.1164, -1.6392]);
  expect(request.mock.calls[0]?.[0]).toContain('/routed-foot/route/v1/foot/');
  expect(timeout).toHaveBeenCalledWith(15000);
  expect(route.path).toEqual([[48.1158, -1.6385], [48.1164, -1.6392]]);
  expect(route.distance).toBe(500); expect(route.duration).toBe(360);
});
it('rejects an unavailable route instead of drawing a false straight-line path', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ routes: [] }) }));
  await expect(fetchWalkingRoute([48.1158, -1.6385], [48.1164, -1.6392])).rejects.toThrow('No route found');
});
