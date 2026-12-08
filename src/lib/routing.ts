export interface WalkingRoute {
  path: [number, number][];
  /** metres */
  distance: number;
  /** seconds, at an average walking pace of 5 km/h */
  duration: number;
}

const WALK_SPEED = 5000 / 3600;

export async function fetchWalkingRoute(from: [number, number], to: [number, number]): Promise<WalkingRoute> {
  const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Routing failed [${res.status}]`);
  const json = (await res.json()) as { routes?: { distance: number; geometry: { coordinates: [number, number][] } }[] };
  const r = json.routes?.[0];
  if (!r) throw new Error("No route found");
  return { path: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]), distance: r.distance, duration: r.distance / WALK_SPEED };
}

export const formatDistance = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);
export const formatDuration = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;
