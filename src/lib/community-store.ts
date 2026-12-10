import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { CampusLocation } from './locations';
export type PaperStatus = { stocked: boolean; at: number };
export function timeAgo(at: number, now: number, lang: 'en' | 'fr'): string {
  const m = Math.max(0, Math.round((now - at) / 60000));
  if (m < 1) return lang === 'fr' ? "à l'instant" : 'just now';
  const [n, u] = m < 60 ? [m, 'min'] : m < 1440 ? [Math.round(m / 60), 'h'] : [Math.round(m / 1440), lang === 'fr' ? 'j' : 'd'];
  return lang === 'fr' ? `il y a ${n} ${u}` : `${n}${u === 'min' ? ' min' : u} ago`;
}
export function useCommunity(locations: CampusLocation[], activeId: string | null) {
  const queryClient = useQueryClient();
  const [voterKey, setVoterKey] = useState<string | null>(null);
  useEffect(() => {
    const key = localStorage.getItem('beaulieu-spots:voter-key');
    const uuid = key && /^[0-9a-f-]{36}$/i.test(key) ? key : crypto.randomUUID();
    localStorage.setItem('beaulieu-spots:voter-key', uuid); setVoterKey(uuid);
  }, []);
  const reports = useQuery({ queryKey: ['paper-reports'], queryFn: async () => {
    const { data, error } = await supabase.rpc('latest_paper_reports');
    if (error) throw error;
    return Object.fromEntries(data.map(r => [r.location_id, { stocked: r.status, at: Date.parse(r.created_at) }] )) as Record<string, PaperStatus>;
  } });
  const mine = useQuery({ queryKey: ['my-votes', voterKey, activeId], enabled: !!voterKey && !!activeId, queryFn: async () => {
    if (!voterKey || !activeId) return new Set<string>();
    const { data, error } = await supabase.from('votes').select('location_id').eq('voter_key', voterKey).eq('location_id', activeId).limit(1);
    if (error) throw error; return new Set(data.map(v => v.location_id));
  } });
  useEffect(() => {
    if (!activeId) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => { void queryClient.invalidateQueries({ queryKey: ['paper-reports'] }); }, 150); };
    const channel = supabase.channel(`paper-${activeId}-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'paper_reports', filter: `location_id=eq.${activeId}` }, refresh)
      .subscribe(status => { if (status === 'SUBSCRIBED') refresh(); });
    return () => { clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [activeId, queryClient]);
  const reportPaper = useCallback(async (id: string, stocked: boolean) => {
    const { error } = await supabase.from('paper_reports').insert({ location_id: id, status: stocked });
    if (error) throw new Error('Could not save the paper report.');
    await queryClient.invalidateQueries({ queryKey: ['paper-reports'] });
  }, [queryClient]);
  const toggleVote = useCallback(async (id: string) => {
    if (!voterKey) throw new Error('Please try again.');
    const { error } = await supabase.from('votes').insert({ location_id: id, voter_key: voterKey });
    if (error && error.code !== '23505') throw new Error('Could not save your vote.');
    await Promise.all([queryClient.invalidateQueries({ queryKey: ['my-votes'] }), queryClient.invalidateQueries({ queryKey: ['locations'] })]);
  }, [voterKey, queryClient]);
  return { status: reports.data ?? {}, votes: Object.fromEntries(locations.map(l => [l.id, l.upvotes ?? 0])), mine: mine.data ?? new Set<string>(), reportPaper, toggleVote };
}
