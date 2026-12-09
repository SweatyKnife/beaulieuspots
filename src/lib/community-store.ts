import { useCallback, useEffect, useState } from "react";

// Crowd-sourced paper status + upvotes. Stored in localStorage for now behind this
// small API so it can move to a shared backend without UI changes.
export type PaperStatus = { stocked: boolean; at: number };
type Data = { status: Record<string, PaperStatus>; votes: Record<string, number> };

const KEY = "beaulieu-spots:community:v1";
const MINE = "beaulieu-spots:my-votes:v1";

function read<T>(k: string, fallback: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}

export function timeAgo(at: number, now: number, lang: "en" | "fr"): string {
  const m = Math.max(0, Math.round((now - at) / 60000));
  if (m < 1) return lang === "fr" ? "à l'instant" : "just now";
  const [n, u] = m < 60 ? [m, "min"] : m < 1440 ? [Math.round(m / 60), "h"] : [Math.round(m / 1440), lang === "fr" ? "j" : "d"];
  return lang === "fr" ? `il y a ${n} ${u}` : `${n}${u === "min" ? " min" : u} ago`;
}

export function useCommunity() {
  const [data, setData] = useState<Data>({ status: {}, votes: {} });
  const [mine, setMine] = useState<Set<string>>(new Set());
  useEffect(() => {
    setData(read<Data>(KEY, { status: {}, votes: {} }));
    setMine(new Set(read<string[]>(MINE, [])));
  }, []);
  const save = (d: Data) => { localStorage.setItem(KEY, JSON.stringify(d)); return d; };

  const reportPaper = useCallback((id: string, stocked: boolean) => {
    setData((d) => save({ ...d, status: { ...d.status, [id]: { stocked, at: Date.now() } } }));
  }, []);
  const toggleVote = useCallback((id: string) => {
    setMine((m) => {
      const had = m.has(id);
      const n = new Set(m); if (had) n.delete(id); else n.add(id);
      localStorage.setItem(MINE, JSON.stringify([...n]));
      setData((d) => save({ ...d, votes: { ...d.votes, [id]: Math.max(0, (d.votes[id] ?? 0) + (had ? -1 : 1)) } }));
      return n;
    });
  }, []);
  return { status: data.status, votes: data.votes, mine, reportPaper, toggleVote };
}
