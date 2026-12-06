import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState, type ReactNode } from "react";
import { Building2, Check, Layers, LocateFixed, Lock, LogOut, Pencil, Plus, ShieldCheck, Star, Trash2, X } from "lucide-react";
import { CATEGORIES, categoryById, type CampusLocation, type CategoryId, type LocationInput } from "@/lib/locations";
import { useLocations } from "@/lib/locations-store";

const CampusMap = lazy(() => import("@/components/CampusMap"));

// Temporary client-side gate until real admin accounts exist.
const ADMIN_PASSCODE = "beaulieu";

export const Route = createFileRoute("/")({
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
  const { locations, create, update, remove } = useLocations();
  const [selected, setSelected] = useState<Set<CategoryId>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);
  const [askPass, setAskPass] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);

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
    <main className="relative h-dvh w-full overflow-hidden bg-map">
      <div className="absolute inset-0">
        <ClientOnly fallback={<div className="h-full w-full bg-map" />}>
          <Suspense fallback={<div className="h-full w-full bg-map" />}>
            <CampusMap
              locations={visible}
              selectedId={active?.id ?? null}
              onSelect={setActiveId}
              draft={draft}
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
        <div className="glass pointer-events-auto min-w-0 flex-1 rounded-full px-5 py-2">
          <p className="truncate text-[15px] font-semibold tracking-tight">Beaulieu Spots</p>
          <p className="truncate text-xs text-glass-muted">
            {selected.size === 0 ? "All locations" : `${selected.size} categor${selected.size > 1 ? "ies" : "y"}`} · {visible.length} spots
          </p>
        </div>
        {admin && (
          <span className="glass pointer-events-auto flex h-12 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary" /> Admin
          </span>
        )}
      </header>

      {admin && !editor && (
        <p className="glass pointer-events-none absolute left-1/2 top-20 z-[500] -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2 text-xs">
          <Plus className="mr-1 inline h-3.5 w-3.5" />Tap the map to add a spot
        </p>
      )}

      <button
        onClick={() => setDrawerOpen(true)}
        className={`absolute right-4 z-[500] flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-float transition-all duration-300 active:scale-95 bottom-6 ${active || editor ? "pointer-events-none opacity-0" : ""}`}
      >
        <Layers className="h-4 w-4" /> Filter
      </button>

      {/* Info card */}
      <Sheet open={!!active}>
        {active && (
          <InfoCard
            loc={active}
            admin={admin}
            onClose={() => setActiveId(null)}
            onEdit={() => setEditor({ mode: "edit", loc: active })}
            onDelete={async () => {
              if (!window.confirm(`Delete "${active.name}"?`)) return;
              await remove(active.id);
              setActiveId(null);
            }}
          />
        )}
      </Sheet>

      {/* Add / edit panel */}
      <Sheet open={!!editor}>
        {editor && (
          <LocationForm
            key={editor.mode === "edit" ? editor.loc.id : "new"}
            editor={editor}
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
            <h2 className="text-xl font-semibold tracking-tight">Categories</h2>
            <p className="text-xs text-panel-muted">Pick your survival needs</p>
          </div>
          <button onClick={() => setDrawerOpen(false)} aria-label="Close categories" className="grid h-9 w-9 place-items-center rounded-full text-panel-muted hover:bg-panel-hover">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          <Row label="All locations" tagline="Show me everything" icon={<Layers className="h-5 w-5" />} checked={selected.size === 0} onClick={() => setSelected(new Set())} />
          <div className="my-2 h-px bg-panel-hover" />
          {CATEGORIES.map((c) => (
            <Row key={c.id} label={c.name} tagline={c.tagline} icon={<c.icon className="h-5 w-5" strokeWidth={1.75} />} checked={selected.has(c.id)} onClick={() => toggle(c.id)} />
          ))}
        </nav>
        <div className="border-t border-panel-hover p-3">
          {admin ? (
            <button onClick={() => { setAdmin(false); setEditor(null); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-panel-muted hover:bg-panel-hover">
              <LogOut className="h-4 w-4" /> Exit admin mode
            </button>
          ) : (
            <button onClick={() => { setAskPass(true); setDrawerOpen(false); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-panel-muted hover:bg-panel-hover">
              <Lock className="h-4 w-4" /> Admin mode
            </button>
          )}
          <p className="px-3 pt-1 text-[11px] text-panel-muted">Unofficial. Not endorsed by any doyen.</p>
        </div>
      </aside>

      {askPass && <PasscodeDialog onClose={() => setAskPass(false)} onUnlock={() => { setAdmin(true); setAskPass(false); }} />}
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

function InfoCard({ loc, admin, onClose, onEdit, onDelete }: { loc: CampusLocation; admin: boolean; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const cat = categoryById(loc.category);
  return (
    <>
      <div className="flex items-start gap-3">
        <div className={`cs-badge cs-marker-${loc.category} grid h-12 w-12 shrink-0 place-items-center rounded-2xl`}>
          <cat.icon className="h-5 w-5" strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">{cat.name}</p>
          <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">{loc.name}</h2>
        </div>
        <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={`h-4 w-4 ${i <= Math.round(loc.rating) ? "fill-primary text-primary" : "text-muted-foreground/40"}`} />
        ))}
        <span className="ml-1.5 text-sm font-medium text-foreground">{loc.rating ? loc.rating.toFixed(1) : "New"}</span>
      </div>
      {loc.description && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{loc.description}</p>}
      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <Info icon={<Building2 className="h-3.5 w-3.5" />} label="Building" value={loc.building || "—"} />
        <Info icon={<Layers className="h-3.5 w-3.5" />} label="Floor" value={loc.floor || "—"} />
        <Info icon={<LocateFixed className="h-3.5 w-3.5" />} label="Coords" value={`${loc.coordinates[0].toFixed(4)}, ${loc.coordinates[1].toFixed(4)}`} />
      </div>
      {admin && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={onEdit} className="flex items-center justify-center gap-2 rounded-xl bg-muted py-2.5 text-sm font-medium text-foreground hover:bg-accent">
            <Pencil className="h-4 w-4" /> Edit
          </button>
          <button onClick={onDelete} className="flex items-center justify-center gap-2 rounded-xl bg-destructive/10 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/15">
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      )}
    </>
  );
}

const field = "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/20";

function LocationForm({ editor, onCancel, onSave }: { editor: Editor; onCancel: () => void; onSave: (i: LocationInput) => Promise<void> }) {
  const init = editor.mode === "edit" ? editor.loc : null;
  const coords = editor.mode === "edit" ? editor.loc.coordinates : editor.coords;
  const [name, setName] = useState(init?.name ?? "");
  const [category, setCategory] = useState<CategoryId>(init?.category ?? "poop");
  const [building, setBuilding] = useState(init?.building ?? "");
  const [floor, setFloor] = useState(init?.floor ?? "");
  const [description, setDescription] = useState(init?.description ?? "");
  const [saving, setSaving] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSaving(true);
        await onSave({ name: name.trim(), category, building: building.trim(), floor: floor.trim(), description: description.trim(), coordinates: coords, ...(init ? { rating: init.rating } : {}) });
        setSaving(false);
      }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{init ? "Edit location" : "Add location"}</h2>
          <p className="text-xs text-muted-foreground">
            {coords[0].toFixed(5)}, {coords[1].toFixed(5)}{init ? " · tap map to move" : ""}
          </p>
        </div>
        <button type="button" onClick={onCancel} aria-label="Cancel" className="grid h-9 w-9 place-items-center rounded-full bg-muted text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <label className="block text-xs font-medium text-muted-foreground">
        Name
        <input required value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1`} placeholder="e.g. The Secret Throne" />
      </label>
      <div>
        <p className="text-xs font-medium text-muted-foreground">Category</p>
        <div className="mt-1 grid grid-cols-4 gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
              title={c.name}
              aria-label={c.name}
              className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[10px] leading-tight transition ${category === c.id ? "border-primary bg-accent text-accent-foreground" : "border-input text-muted-foreground hover:bg-muted"}`}
            >
              <c.icon className="h-5 w-5" strokeWidth={1.75} />
              <span className="line-clamp-1">{c.name.split(" ").slice(-1)[0]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs font-medium text-muted-foreground">
          Building
          <input value={building} onChange={(e) => setBuilding(e.target.value)} className={`${field} mt-1`} placeholder="Bât. 12D" />
        </label>
        <label className="block text-xs font-medium text-muted-foreground">
          Floor
          <input value={floor} onChange={(e) => setFloor(e.target.value)} className={`${field} mt-1`} placeholder="RDC" />
        </label>
      </div>
      <label className="block text-xs font-medium text-muted-foreground">
        Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={`${field} mt-1 resize-none`} placeholder="Why is it worth it?" />
      </label>
      <button type="submit" disabled={saving || !name.trim()} className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition active:scale-[0.98] disabled:opacity-50">
        {saving ? "Saving…" : "Save location"}
      </button>
    </form>
  );
}

function PasscodeDialog({ onClose, onUnlock }: { onClose: () => void; onUnlock: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  return (
    <div className="absolute inset-0 z-[900] grid place-items-center bg-map/60 p-6 backdrop-blur-sm" onClick={onClose}>
      <form
        role="dialog"
        aria-label="Admin passcode"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (code === ADMIN_PASSCODE) onUnlock();
          else setError(true);
        }}
        className="w-full max-w-xs rounded-3xl bg-card p-5 shadow-float"
      >
        <h2 className="text-lg font-semibold text-foreground">Admin mode</h2>
        <p className="mt-1 text-xs text-muted-foreground">Enter the passcode to add and edit spots.</p>
        <input autoFocus type="password" aria-label="Passcode" value={code} onChange={(e) => { setCode(e.target.value); setError(false); }} className={`${field} mt-3`} />
        {error && <p className="mt-2 text-xs text-destructive">Wrong passcode.</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className="rounded-xl bg-muted py-2.5 text-sm font-medium text-foreground">Cancel</button>
          <button type="submit" className="rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground">Unlock</button>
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
        <span className="block truncate text-xs text-panel-muted">{tagline}</span>
      </span>
      <span className={`grid h-5 w-5 place-items-center rounded-md border transition ${checked ? "border-primary bg-primary text-primary-foreground" : "border-panel-muted/50"}`}>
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
