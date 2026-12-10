import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { fromLocationRow, toLocationRow, locationInputSchema } from './location-data';
import { verifyAdminPasscode } from './admin-security';

export const listLocations = createServerFn({ method: 'GET' }).handler(async () => {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Shared locations are unavailable.');
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client.from('locations').select('*').order('created_at').order('id').range(offset, offset + 499);
    if (error) throw new Error('Could not load shared locations.');
    rows.push(...data.map(fromLocationRow));
    if (data.length < 500) break;
  }
  return rows;
});
const codeSchema = z.object({ code: z.string().min(12).max(256) });
export const unlockAdmin = createServerFn({ method: 'POST' }).inputValidator(codeSchema).handler(async ({ data }) => {
  return { ok: await verifyAdminPasscode(data.code, process.env['ADMIN_PASSCODE']) };
});
export const writeLocation = createServerFn({ method: 'POST' }).inputValidator(z.discriminatedUnion('action', [
  codeSchema.extend({ action: z.literal('create'), input: locationInputSchema }),
  codeSchema.extend({ action: z.literal('update'), id: z.uuid(), input: locationInputSchema }),
  codeSchema.extend({ action: z.literal('delete'), id: z.uuid() }),
])).handler(async ({ data }) => {
  if (!await verifyAdminPasscode(data.code, process.env['ADMIN_PASSCODE'])) throw new Error('Admin access denied.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  if (data.action === 'delete') {
    const { error } = await supabaseAdmin.from('locations').delete().eq('id', data.id);
    if (error) throw new Error('Could not delete the location.');
    return null;
  }
  const values = toLocationRow(data.input);
  const query = data.action === 'create' ? supabaseAdmin.from('locations').insert(values) : supabaseAdmin.from('locations').update(values).eq('id', data.id);
  const { data: row, error } = await query.select().single();
  if (error) throw new Error('Could not save the location.');
  return fromLocationRow(row);
});
