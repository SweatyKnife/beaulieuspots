import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState, type ReactNode } from "react";
import { Building2, Layers, LocateFixed, MapPin, Menu, Star, X, Check } from "lucide-react";
import { CATEGORIES, LOCATIONS, type CategoryId } from "@/lib/locations";

const CampusMap = lazy(() => import("@/components/CampusMap"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Campus Survival — the unofficial campus guide" },
      { name: "description", content: "Find the chillest toilets, best coffee and secret nap spots on campus." },
      { property: "og:title", content: "Campus Survival" },
      { property: "og:description", content: "The unofficial, humorous student survival map." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`h-4 w-4 ${i <= Math.round(value) ? "fill-primary text-primary" : "text-muted-foreground/40"}`} />
      ))}
      <span className="ml-1.5 text-sm font-medium text-foreground">{value.toFixed(1)}</span>
    </div>
  );
}

function Index() {
  const [selected, setSelected] = useState<Set<CategoryId>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const visible = useMemo(
    () => (selected.size === 0 ? LOCATIONS : LOCATIONS.filter((l) => selected.has(l.category))),
    [selected],
  );
  const active = visible.find((l) => l.id === activeId) ?? null;
  const activeCat = active ? CATEGORIES.find((c) => c.id === active.category) : undefined;

  const toggle = (id: CategoryId) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-map">
      <div className="absolute inset-0">
        <ClientOnly fallback={<div className="h-full w-full bg-map" />}>
          <Suspense fallback={<div className="h-full w-full bg-map" />}>
            <CampusMap locations={visible} selectedId={active?.id ?? null} onSelect={setActiveId} />
          </Suspense>
        </ClientOnly>
      </div>

      {/* Top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex items-center gap-3 p-4">
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="Open categories"
          className="pointer-events-auto grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-card text-foreground shadow-float transition active:scale-95"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="pointer-events-auto min-w-0 flex-1 rounded-2xl bg-card px-4 py-2.5 shadow-float">
          <p className="truncate text-[15px] font-semibold tracking-tight text-foreground">Campus Survival</p>
          <p className="truncate text-xs text-muted-foreground">
            {selected.size === 0 ? "All locations" : `${selected.size} categor${selected.size > 1 ? "ies" : "y"}`} · {visible.length} spots
          </p>
        </div>
      </header>

      {/* Filter FAB */}
      <button
        onClick={() => setDrawerOpen(true)}
        className={`absolute right-4 z-[500] flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-float transition-all duration-300 active:scale-95 ${active ? "bottom-[17rem]" : "bottom-6"}`}
      >
        <Layers className="h-4 w-4" /> Filter
      </button>

      {/* Info card */}
      <section
        className={`absolute inset-x-3 bottom-3 z-[600] mx-auto max-w-md rounded-3xl bg-card p-5 shadow-float transition-all duration-300 ease-out ${active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[120%] opacity-0"}`}
        aria-hidden={!active}
      >
        {active && activeCat && (
          <>
            <div className="flex items-start gap-3">
              <div className={`cs-badge cs-marker-${active.category} grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl`}>{activeCat.emoji}</div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">{activeCat.name}</p>
                <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">{active.name}</h2>
              </div>
              <button onClick={() => setActiveId(null)} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3"><Stars value={active.rating} /></div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{active.description}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <Info icon={<Building2 className="h-3.5 w-3.5" />} label="Building" value={active.building} />
              <Info icon={<Layers className="h-3.5 w-3.5" />} label="Floor" value={active.floor} />
              <Info icon={<LocateFixed className="h-3.5 w-3.5" />} label="Coords" value={`${active.coordinates[0].toFixed(4)}, ${active.coordinates[1].toFixed(4)}`} />
            </div>
          </>
        )}
      </section>

      {/* Drawer */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`absolute inset-0 z-[700] bg-foreground/30 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="Categories"
        className={`absolute inset-y-0 left-0 z-[800] flex w-[85%] max-w-xs flex-col bg-background transition-transform duration-300 ease-out ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-6">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Categories</h2>
            <p className="text-xs text-muted-foreground">Pick your survival needs</p>
          </div>
          <button onClick={() => setDrawerOpen(false)} aria-label="Close categories" className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          <Row label="All locations" tagline="Show me everything" emoji="🗺️" checked={selected.size === 0} onClick={() => setSelected(new Set())} />
          <div className="my-2 h-px bg-border" />
          {CATEGORIES.map((c) => (
            <Row key={c.id} label={c.name} tagline={c.tagline} emoji={c.emoji} checked={selected.has(c.id)} onClick={() => toggle(c.id)} />
          ))}
        </nav>
        <p className="flex items-center gap-1.5 px-5 pb-5 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> Unofficial. Not endorsed by any dean.</p>
      </aside>
    </main>
  );
}

function Row({ label, tagline, emoji, checked, onClick }: { label: string; tagline: string; emoji: string; checked: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={checked}
      className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${checked ? "bg-accent" : "hover:bg-muted"}`}
    >
      <span className="text-xl">{emoji}</span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-foreground">{label}</span>
        <span className="block truncate text-xs text-muted-foreground">{tagline}</span>
      </span>
      <span className={`grid h-5 w-5 place-items-center rounded-md border transition ${checked ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>
        {checked && <Check className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

function Info({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-muted px-2.5 py-2">
      <p className="flex items-center gap-1 text-muted-foreground">{icon}{label}</p>
      <p className="mt-0.5 truncate font-medium text-foreground">{value}</p>
    </div>
  );
}
