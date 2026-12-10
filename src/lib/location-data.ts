import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import type { CampusLocation } from './locations';

export const locationInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  category: z.enum(['poop', 'coffee', 'vending', 'chill', 'charging', 'water', 'food']),
  building: z.string().max(160), floor: z.string().max(80), description: z.string().max(2000),
  coordinates: z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]),
  toiletPaper: z.boolean().optional(), tampons: z.boolean().optional(), rating: z.number().min(0).max(5).optional(),
});
export function fromLocationRow(row: Database['public']['Tables']['locations']['Row']): CampusLocation {
  return { id: row.id, name: row.name, category: locationInputSchema.shape.category.parse(row.category),
    building: row.building, floor: row.floor, description: row.description,
    coordinates: [row.lat, row.lng], rating: row.rating ?? 0, upvotes: row.upvotes,
    ...(row.toilet_paper === null ? {} : { toiletPaper: row.toilet_paper }),
    ...(row.tampons === null ? {} : { tampons: row.tampons }) };
}
export function toLocationRow(input: z.input<typeof locationInputSchema>) {
  const i = locationInputSchema.parse(input);
  return { name: i.name, category: i.category, building: i.building, floor: i.floor,
    description: i.description, lat: i.coordinates[0], lng: i.coordinates[1],
    toilet_paper: i.toiletPaper ?? null, tampons: i.tampons ?? null, rating: i.rating ?? 0 };
}
