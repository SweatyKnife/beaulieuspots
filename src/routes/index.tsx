import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { unlockAdmin } from "@/lib/locations.functions";
import { requestWalkingRoute } from "@/lib/routing.functions";
import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { Bookmark, Building2, Check, CheckCircle2, CircleAlert, ThumbsUp, Trophy, Footprints, Layers, LocateFixed, Lock, LogOut, Moon, Navigation, Pencil, Plus, ShieldCheck, Star, Sun, Trash2, X } from "lucide-react";
import { fetchWalkingRoute, haversine, formatDistance, formatDuration, type WalkingRoute } from "@/lib/routing";
import { CATEGORIES, categoryById, type CampusLocation, type CategoryId, type LocationInput } from "@/lib/locations";
import { locationsQueryOptions, useLocations } from "@/lib/locations-store";
import { timeAgo, useCommunity, type PaperStatus } from "@/lib/community-store";
import { catText, strings, type Lang, type Strings } from "@/lib/i18n";

const CampusMap = lazy(() => import("@/components/CampusMap"));


export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(locationsQueryOptions),
  head: () => ({
    meta: [
      { title: "Beaulieu Spots — unofficial Campus de Beaulieu guide" },
      { name: "description", content: "The chillest toilets, best coffee and secret nap spots on Campus de Beaulieu, Rennes." },
      { property: "og:title", content: "Beaulieu Spots" },
      { property: "og:description", content: "The unofficial, humorous survival map of Campus de Beaulieu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Editor = { mode: "create"; coords: [number, number] } | { mode: "edit"; loc: CampusLocation };

function Index() {
  const [adminCode, setAdminCode] = useState("");
  const { locations, create, update, remove } = useLocations(adminCode);
  const getWalkingRoute = useServerFn(requestWalkingRoute);
  const [selected, setSelected] = useState<Set<CategoryId>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);
  const [askPass, setAskPass] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [light, setLight] = useState(false);
  const [user, setUser] = useState<[number, number] | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [recenterKey, setRecenterKey] = useState(0);
  const [route, setRoute] = useState<(WalkingRoute & { to: string }) | null>(null);
  const [routing, setRouting] = useState(false);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [lang, setLangState] = useState<Lang>("en");
  const t = strings(lang);
  const community = useCommunity(locations, activeId);
  const setLang = (l: Lang) => { localStorage.setItem("beaulieu-spots:lang", l); setLangState(l); };

  useEffect(() => {
    setLight(localStorage.getItem("beaulieu-spots:theme") === "light");
    if (localStorage.getItem("beaulieu-spots:lang") === "fr") setLangState("fr");
    try { setSaved(new Set(JSON.parse(localStorage.getItem("beaulieu-spots:saved") ?? "[]") as string[])); } catch { /* ignore */ }
  }, []);
  const toggleTheme = () => setLight((v) => { localStorage.setItem("beaulieu-spots:theme", v ? "dark" : "light"); return !v; });
  const toggleSaved = (id: string) => setSaved((p) => {
    const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id);
    localStorage.setItem("beaulieu-spots:saved", JSON.stringify([...n])); return n;
  });

  const locate = (): Promise<[number, number] | null> =>
    new Promise((resolve) => {
      if (!navigator.geolocation) { setGpsError(t.noGps); return resolve(null); }
      navigator.geolocation.getCurrentPosition(
        (p) => { const c: [number, number] = [p.coords.latitude, p.coords.longitude]; setUser(c); setGpsError(null); resolve(c); },
        (error) => { setGpsError(error.code === 1 ? t.allowGps : t.gpsUnavailable); resolve(null); },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
      );
    });
  useEffect(() => {
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition((p) => setUser([p.coords.latitude, p.coords.longitude]), () => {}, { enableHighAccuracy: true });
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  const directions = async (loc: CampusLocation) => {
    setRouting(true);
    setGpsError(null);
    setRoute(null);
    const from = (await locate()) ?? user;
    if (!from) { setRouting(false); return; }
    setGpsError(null);
    try {
      // Ask the routing service straight from the phone first; the app's server is only a backup.
      let found: WalkingRoute | null = null;
      try { found = await fetchWalkingRoute(from, loc.coordinates); }
      catch { found = (await getWalkingRoute({ data: { from, to: loc.coordinates } })).route; }
      if (!found) { setGpsError(t.noRoute); return; }
      setRoute({ ...found, to: loc.name }); setActiveId(null);
    } catch { setGpsError(t.noRoute); }
    finally { setRouting(false); }
  };

  const visible = useMemo(
    () => (selected.size === 0 ? locations : locations.filter((l) => selected.has(l.category))),
    [selected, locations],
  );
  const active = editor ? null : (visible.find((l) => l.id === activeId) ?? null);

  const toggle = (id: CategoryId) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const draft = editor?.mode === "create" ? editor.coords : editor?.mode === "edit" ? editor.loc.coordinates : null;

  return (
    <main className={`relative h-dvh w-full overflow-hidden bg-map ${light ? "light-ui" : ""}`}>
      <div className="absolute inset-0">
        <ClientOnly fallback={<div className="h-full w-full bg-map" />}>
          <Suspense fallback={<div className="h-full w-full bg-map" />}>
            <CampusMap
              locations={visible}
              selectedId={active?.id ?? null}
              onSelect={setActiveId}
              draft={draft}
              user={user}
              route={route?.path ?? null}
              recenterKey={recenterKey}
              light={light}
              onMapClick={(coords) => {
                if (admin) setEditor((e) => (e?.mode === "edit" ? { mode: "edit", loc: { ...e.loc, coordinates: coords } } : { mode: "create", coords }));
              }}
            />
          </Suspense>
        </ClientOnly>
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex items-center gap-3 p-4">
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="Open categories"
          className="glass pointer-events-auto grid h-12 w-12 shrink-0 place-items-center rounded-full transition active:scale-90"
        >
          <span className="flex flex-col items-start gap-[5px]">
            <span className="h-[2px] w-5 rounded-full bg-glass-foreground" />
            <span className="h-[2px] w-3.5 rounded-full bg-glass-foreground" />
            <span className="h-[2px] w-[18px] rounded-full bg-glass-foreground" />
          </span>
        </button>
        <div className="glass pointer-events-auto grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1.5 rounded-full py-1.5 pl-5 pr-1.5">
          <div className="min-w-0"><p className="truncate text-[15px] font-semibold tracking-tight">Beaulieu Spots</p>
          <p className="truncate text-xs text-glass-muted">
            {selected.size === 0 ? t.allLocations : t.nCategories(selected.size)} · {visible.length} {t.spots}
          </p></div>
        <div className="flex shrink-0 items-center rounded-full bg-white/10 p-0.5 text-[11px] font-semibold">
          {(["en", "fr"] as const).map((l) => (
            <button key={l} onClick={() => setLang(lang === "en" ? "fr" : "en")} aria-label={lang === "en" ? "Passer en français" : "Switch to English"} className={`h-8 rounded-full px-2 transition ${lang === l ? "bg-primary text-primary-foreground" : "opacity-70"}`}>{l.toUpperCase()}</button>
          ))}
        </div>
        <button onClick={toggleTheme} aria-label={light ? "Switch to dark mode" : "Switch to light mode"} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 transition active:scale-90">
          {light ? <Moon className="h-5 w-5" strokeWidth={1.75} /> : <Sun className="h-5 w-5" strokeWidth={1.75} />}
        </button>
        </div>
        {admin && (
          <span className="glass pointer-events-auto flex h-12 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary" /> Admin
          </span>
        )}
      </header>

      {admin && !editor && (
        <p className="glass pointer-events-none absolute left-1/2 top-20 z-[500] -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2 text-xs">
          <Plus className="mr-1 inline h-3.5 w-3.5" />{t.tapToAdd}
        </p>
      )}

      <button
        onClick={async () => { if (user) setRecenterKey((k) => k + 1); const position = await locate(); if (position) setRecenterKey((k) => k + 1); }}
        aria-label="Center on my location"
        className={`glass absolute bottom-6 right-4 z-[500] grid h-12 w-12 place-items-center rounded-full transition active:scale-90 ${editor ? "pointer-events-none opacity-0" : ""}`}
      >
        <Navigation className={`h-5 w-5 ${user ? "fill-current" : ""}`} strokeWidth={1.75} />
      </button>

      {gpsError && (
        <button onClick={() => setGpsError(null)} className="glass absolute bottom-6 left-4 right-20 z-[500] rounded-2xl px-4 py-3 text-left text-xs">{gpsError}</button>
      )}

      {route && !editor && (
        <div className="absolute inset-x-3 bottom-20 z-[550] mx-auto grid max-w-md grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-panel p-3 text-panel-foreground shadow-float">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-panel-hover text-primary"><Footprints className="h-5 w-5" strokeWidth={1.75} /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{formatDuration(route.duration)} {t.walk}</p>
            <p className="truncate text-xs text-panel-muted">{formatDistance(route.distance)} {t.to} {route.to}</p>
          </div>
          <button onClick={() => setRoute(null)} aria-label="End route" className="grid h-9 w-9 place-items-center rounded-full text-panel-muted hover:bg-panel-hover"><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Mini info window */}
      <div className={`absolute inset-x-3 top-20 z-[600] mx-auto max-w-sm transition-all duration-300 ease-out ${active ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-4 opacity-0"}`}>
        {active && (
          <InfoCard
            loc={active}
            admin={admin}
            t={t}
            catName={catText(lang, categoryById(active.category)).name}
            saved={saved.has(active.id)}
            lang={lang}
            distance={user ? haversine(user, active.coordinates) : null}
            paper={community.status[active.id]}
            votes={community.votes[active.id] ?? 0}
            voted={community.mine.has(active.id)}
            mostLegit={(community.votes[active.id] ?? 0) > 0 && Object.values(community.votes).every((v) => v <= (community.votes[active.id] ?? 0))}
            onPaper={(s) => community.reportPaper(active.id, s).catch(() => setGpsError(t.syncError))}
            onVote={() => community.toggleVote(active.id).catch(() => setGpsError(t.syncError))}
            routing={routing}
            onSave={() => toggleSaved(active.id)}
            onDirections={() => void directions(active)}
            onClose={() => setActiveId(null)}
            onEdit={() => setEditor({ mode: "edit", loc: active })}
            onDelete={async () => {
              if (!window.confirm(t.confirmDelete(active.name))) return;
              try { await remove(active.id); setActiveId(null); }
              catch { setGpsError(t.syncError); }
            }}
          />
        )}
      </div>

      {/* Add / edit panel */}
      <Sheet open={!!editor}>
        {editor && (
          <LocationForm
            key={editor.mode === "edit" ? editor.loc.id : "new"}
            editor={editor}
            t={t}
            lang={lang}
            onCancel={() => setEditor(null)}
            onSave={async (input) => {
              const saved = editor.mode === "create" ? await create(input) : await update(editor.loc.id, input);
              setEditor(null);
              setActiveId(saved.id);
            }}
          />
        )}
      </Sheet>

      {/* Drawer */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`absolute inset-0 z-[700] bg-map/50 backdrop-blur-[2px] transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="Categories"
        className={`absolute inset-y-0 left-0 z-[800] flex w-[85%] max-w-xs flex-col bg-panel text-panel-foreground transition-transform duration-300 ease-out ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-6">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{t.categories}</h2>
          </div>
          <button onClick={() => setDrawerOpen(false)} aria-label="Close categories" className="grid h-9 w-9 place-items-center rounded-full text-panel-muted hover:bg-panel-hover">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          <Row label={t.allLocations} tagline={t.showAll} icon={<Layers className="h-5 w-5" />} checked={selected.size === 0} onClick={() => setSelected(new Set())} />
          <div className="my-2 h-px bg-panel-hover" />
          {CATEGORIES.map((c) => (
            <Row key={c.id} label={catText(lang, c).name} tagline={catText(lang, c).tagline} icon={<c.icon className="h-5 w-5" strokeWidth={1.75} />} checked={selected.has(c.id)} onClick={() => toggle(c.id)} />
          ))}
        </nav>
        <div className="border-t border-panel-hover p-3">
          {admin ? (
            <button onClick={() => { setAdmin(false); setAdminCode(""); setEditor(null); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-panel-muted hover:bg-panel-hover">
              <LogOut className="h-4 w-4" /> {t.exitAdmin}
            </button>
          ) : (
            <button onClick={() => { setAskPass(true); setDrawerOpen(false); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-panel-muted hover:bg-panel-hover">
              <Lock className="h-4 w-4" /> {t.adminMode}
            </button>
          )}
          <p className="px-3 pt-1 text-[11px] text-panel-muted">{t.footer}</p>
        </div>
      </aside>

      {askPass && <PasscodeDialog t={t} onClose={() => setAskPass(false)} onUnlock={(code) => { setAdminCode(code); setAdmin(true); setAskPass(false); }} />}
    </main>
  );
}

function Sheet({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <section
      aria-hidden={!open}
      className={`absolute inset-x-3 bottom-3 z-[600] mx-auto max-h-[75dvh] max-w-md overflow-y-auto rounded-3xl bg-card p-5 shadow-float transition-all duration-300 ease-out ${open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[120%] opacity-0"}`}
    >
      {children}
    </section>
  );
}

function Avail({ label, value }: { label: string; value: boolean | undefined }) {
  return (
    <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-[11px] ${value ? "bg-primary/15 text-primary" : value === false ? "bg-destructive/15 text-destructive" : "bg-panel-hover text-panel-muted"}`}>
      {value ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} {label}{value === undefined ? " ?" : ""}
    </span>
  );
}

function InfoCard({ loc, admin, t, catName, saved, lang, distance, paper, votes, voted, mostLegit, onPaper, onVote, routing, onSave, onDirections, onClose, onEdit, onDelete }: { loc: CampusLocation; admin: boolean; t: Strings; catName: string; saved: boolean; lang: Lang; distance: number | null; paper: PaperStatus | undefined; votes: number; voted: boolean; mostLegit: boolean; onPaper: (stocked: boolean) => Promise<void>; onVote: () => Promise<void>; routing: boolean; onSave: () => void; onDirections: () => void; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const cat = categoryById(loc.category);
  const [communityBusy, setCommunityBusy] = useState(false);
  const submitCommunity = async (action: () => Promise<void>) => {
    if (communityBusy) return;
    setCommunityBusy(true);
    try { await action(); } finally { setCommunityBusy(false); }
  };
  return (
    <div className="rounded-2xl bg-panel p-3.5 text-panel-foreground shadow-float">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-panel-hover text-primary"><cat.icon className="h-5 w-5" strokeWidth={1.75} /></span>
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold tracking-tight">{loc.name}</h2>
          <p className="flex items-center gap-1 text-xs text-panel-muted">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            {loc.rating ? loc.rating.toFixed(1) : t.newSpot} · {loc.building || catName}{loc.floor && loc.floor !== "—" ? ` · ${loc.floor}` : ""}
          </p>
          {(distance !== null || mostLegit) && (
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
              {distance !== null && <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-primary"><Footprints className="h-3 w-3" />{formatDistance(distance)} {t.fromYou} · {formatDuration(distance / (5000 / 3600))}</span>}
              {mostLegit && <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-primary"><Trophy className="h-3 w-3" strokeWidth={1.75} />{t.mostLegit}</span>}
            </p>
          )}
        </div>
        <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full text-panel-muted hover:bg-panel-hover"><X className="h-4 w-4" /></button>
      </div>
      {loc.category === "poop" && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <Avail label={t.toiletPaper} value={loc.toiletPaper} />
          <Avail label={t.tampons} value={loc.tampons} />
        </div>
      )}
      {loc.category === "poop" && (
        <div className="mt-2.5 rounded-xl bg-panel-hover p-2">
          <p className="text-[11px] text-panel-muted">{paper ? t.lastConfirmed(paper.stocked, timeAgo(paper.at, Date.now(), lang)) : t.noReports}</p>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <Button variant="ghost" disabled={communityBusy} onClick={() => void submitCommunity(() => onPaper(true))} className="h-auto gap-1 rounded-lg bg-primary/15 py-1.5 text-xs font-medium text-primary active:scale-95"><CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />{t.stillStocked}</Button>
            <Button variant="ghost" disabled={communityBusy} onClick={() => void submitCommunity(() => onPaper(false))} className="h-auto gap-1 rounded-lg bg-primary/15 py-1.5 text-xs font-medium text-primary active:scale-95"><CircleAlert className="h-3.5 w-3.5" strokeWidth={1.75} />{t.outOfPaper}</Button>
          </div>
        </div>
      )}
      {loc.description && <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-panel-muted">"{loc.description}"</p>}
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
        <button onClick={onDirections} disabled={routing} className="flex items-center justify-center gap-2 rounded-xl bg-primary py-2 text-sm font-semibold text-primary-foreground transition active:scale-[0.98] disabled:opacity-60">
          <Navigation className="h-4 w-4" /> {routing ? t.findingRoute : t.directions}
        </button>
        <button onClick={onSave} aria-label={saved ? "Unsave spot" : "Save spot"} aria-pressed={saved} className="grid h-9 w-10 place-items-center rounded-xl bg-panel-hover">
          <Bookmark className={`h-4 w-4 ${saved ? "fill-primary text-primary" : ""}`} />
        </button>
        <Button variant="ghost" disabled={voted || communityBusy} onClick={() => void submitCommunity(onVote)} aria-label={t.legit} aria-pressed={voted} title={t.legit} className={`flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-primary ${voted ? "bg-primary/15" : "bg-panel-hover"}`}><ThumbsUp className={`h-4 w-4 ${voted ? "fill-primary/20" : ""}`} strokeWidth={1.75} />{votes}</Button>
      </div>
      {admin && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button onClick={onEdit} className="flex items-center justify-center gap-1.5 rounded-xl bg-panel-hover py-2 text-xs font-medium"><Pencil className="h-3.5 w-3.5" /> {t.edit}</button>
          <button onClick={onDelete} className="flex items-center justify-center gap-1.5 rounded-xl bg-destructive/15 py-2 text-xs font-medium text-destructive"><Trash2 className="h-3.5 w-3.5" /> {t.delete}</button>
        </div>
      )}
    </div>
  );
}

const field = "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/20";

function LocationForm({ editor, t, lang, onCancel, onSave }: { editor: Editor; t: Strings; lang: Lang; onCancel: () => void; onSave: (i: LocationInput) => Promise<void> }) {
  const init = editor.mode === "edit" ? editor.loc : null;
  const coords = editor.mode === "edit" ? editor.loc.coordinates : editor.coords;
  const [name, setName] = useState(init?.name ?? "");
  const [category, setCategory] = useState<CategoryId>(init?.category ?? "poop");
  const [building, setBuilding] = useState(init?.building ?? "");
  const [floor, setFloor] = useState(init?.floor ?? "");
  const [description, setDescription] = useState(init?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [toiletPaper, setToiletPaper] = useState<boolean | undefined>(init?.toiletPaper);
  const [tampons, setTampons] = useState<boolean | undefined>(init?.tampons);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSaving(true);
        setSaveError(false);
        try { await onSave({ name: name.trim(), category, building: building.trim(), floor: floor.trim(), description: description.trim(), coordinates: coords, ...(category === "poop" ? { ...(toiletPaper === undefined ? {} : { toiletPaper }), ...(tampons === undefined ? {} : { tampons }) } : {}), ...(init ? { rating: init.rating } : {}) }); }
        catch { setSaveError(true); }
        finally { setSaving(false); }
      }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{init ? t.editLocation : t.addLocation}</h2>
          <p className="text-xs text-muted-foreground">
            {coords[0].toFixed(5)}, {coords[1].toFixed(5)}{init ? ` · ${t.tapToMove}` : ""}
          </p>
        </div>
        <button type="button" onClick={onCancel} aria-label="Cancel" className="grid h-9 w-9 place-items-center rounded-full bg-muted text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <label className="block text-xs font-medium text-muted-foreground">
        {t.name}
        <input required value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1`} placeholder={lang === "fr" ? "ex. Le Trône Secret" : "e.g. The Secret Throne"} />
      </label>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{t.category}</p>
        <div className="mt-1 grid grid-cols-4 gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
              title={catText(lang, c).name}
              aria-label={catText(lang, c).name}
              className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[10px] leading-tight transition ${category === c.id ? "border-primary bg-accent text-accent-foreground" : "border-input text-muted-foreground hover:bg-muted"}`}
            >
              <c.icon className="h-5 w-5" strokeWidth={1.75} />
              <span className="line-clamp-1">{catText(lang, c).name.split(" ").slice(lang === "fr" ? 0 : -1)[0]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs font-medium text-muted-foreground">
          {t.building}
          <input value={building} onChange={(e) => setBuilding(e.target.value)} className={`${field} mt-1`} placeholder="Bât. 12D" />
        </label>
        <label className="block text-xs font-medium text-muted-foreground">
          {t.floor}
          <input value={floor} onChange={(e) => setFloor(e.target.value)} className={`${field} mt-1`} placeholder="RDC" />
        </label>
      </div>
      {category === "poop" && (
        <div className="grid grid-cols-2 gap-2">
          {([[t.toiletPaper, toiletPaper, setToiletPaper], [t.tampons, tampons, setTampons]] as const).map(([label, v, set]) => (
            <button type="button" key={label} onClick={() => set(!v)} aria-pressed={!!v} className={`rounded-xl border py-2 text-xs font-medium ${v ? "border-primary bg-accent text-accent-foreground" : "border-input text-muted-foreground"}`}>
              {v ? "✓ " : ""}{label}
            </button>
          ))}
        </div>
      )}
      <label className="block text-xs font-medium text-muted-foreground">
        {t.description}
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={`${field} mt-1 resize-none`} placeholder={t.whyWorth} />
      </label>
      {saveError && <p role="alert" className="text-xs text-destructive">{t.syncError}</p>}
      <button type="submit" disabled={saving || !name.trim()} className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition active:scale-[0.98] disabled:opacity-50">
        {saving ? t.saving : t.saveLocation}
      </button>
    </form>
  );
}

function PasscodeDialog({ t, onClose, onUnlock }: { t: Strings; onClose: () => void; onUnlock: (code: string) => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const verify = useServerFn(unlockAdmin);
  return (
    <div className="absolute inset-0 z-[900] grid place-items-center bg-map/60 p-6 backdrop-blur-sm" onClick={onClose}>
      <form
        role="dialog"
        aria-label="Admin passcode"
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault();
          setUnlocking(true);
          try { const result = await verify({ data: { code } }); if (result.ok) onUnlock(code); else setError(true); }
          catch { setError(true); }
          finally { setUnlocking(false); }
        }}
        className="w-full max-w-xs rounded-3xl bg-card p-5 shadow-float"
      >
        <h2 className="text-lg font-semibold text-foreground">{t.adminMode}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{t.passcodeHint}</p>
        <input autoFocus type="password" aria-label="Passcode" value={code} onChange={(e) => { setCode(e.target.value); setError(false); }} className={`${field} mt-3`} />
        {error && <p className="mt-2 text-xs text-destructive">{t.wrongPass}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className="rounded-xl bg-muted py-2.5 text-sm font-medium text-foreground">{t.cancel}</button>
          <button type="submit" disabled={unlocking} className="rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground">{unlocking ? t.saving : t.unlock}</button>
        </div>
      </form>
    </div>
  );
}

function Row({ label, tagline, icon, checked, onClick }: { label: string; tagline: string; icon: ReactNode; checked: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={checked}
      className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${checked ? "bg-panel-hover" : "hover:bg-panel-hover/60"}`}
    >
      <span className={checked ? "text-primary" : "text-panel-muted"}>{icon}</span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{label}</span>
        {tagline && <span className="block truncate text-xs text-panel-muted">{tagline}</span>}
      </span>
      <span className={`grid h-5 w-5 place-items-center rounded-md border transition ${checked ? "border-primary bg-primary text-primary-foreground" : "border-panel-muted/50"}`}>
        {checked && <Check className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
