import { useCallback, useEffect } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { queryOptions, useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { listLocations, writeLocation } from './locations.functions';
import type { CampusLocation, LocationInput } from './locations';

export interface LocationRepository {
  list(): Promise<CampusLocation[]>;
  create(input: LocationInput, code: string): Promise<CampusLocation>;
  update(id: string, input: LocationInput, code: string): Promise<CampusLocation>;
  remove(id: string, code: string): Promise<void>;
}
export const locationsQueryOptions = queryOptions({ queryKey: ['locations'], queryFn: () => listLocations(), staleTime: 10000 });

export function useLocations(code: string) {
  const queryClient = useQueryClient();
  const { data: locations } = useSuspenseQuery(locationsQueryOptions);
  const write = useServerFn(writeLocation);
  const repository: LocationRepository = {
    list: () => listLocations(),
    create: async (input, passcode) => { const row = await write({ data: { action: 'create', input, code: passcode } }); if (!row) throw new Error('Save failed'); return row; },
    update: async (id, input, passcode) => { const row = await write({ data: { action: 'update', id, input, code: passcode } }); if (!row) throw new Error('Save failed'); return row; },
    remove: async (id, passcode) => { await write({ data: { action: 'delete', id, code: passcode } }); },
  };
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => { void queryClient.invalidateQueries({ queryKey: ['locations'] }); }, 150); };
    const channel = supabase.channel(`locations-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'locations' }, refresh)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'locations' }, refresh)
      .subscribe((status) => { if (status === 'SUBSCRIBED') refresh(); });
    // Deleted rows cannot be filtered by Realtime; refresh on focus and periodically too.
    const interval = setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => { clearTimeout(timer); clearInterval(interval); window.removeEventListener('focus', refresh); void supabase.removeChannel(channel); };
  }, [queryClient]);
  const refresh = useCallback(() => queryClient.invalidateQueries({ queryKey: ['locations'] }), [queryClient]);
  return { locations,
    create: async (input: LocationInput) => { const row = await repository.create(input, code); await refresh(); return row; },
    update: async (id: string, input: LocationInput) => { const row = await repository.update(id, input, code); await refresh(); return row; },
    remove: async (id: string) => { await repository.remove(id, code); await refresh(); },
  };
}
