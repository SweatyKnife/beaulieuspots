import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CATEGORIES, CAMPUS_CENTER, type CampusLocation } from "@/lib/locations";

interface Props {
  locations: CampusLocation[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

function icon(loc: CampusLocation, active: boolean) {
  const emoji = CATEGORIES.find((c) => c.id === loc.category)?.emoji ?? "📍";
  return L.divIcon({
    className: "",
    html: `<div class="cs-marker cs-marker-${loc.category}${active ? " is-active" : ""}"><span>${emoji}</span></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
}

export default function CampusMap({ locations, selectedId, onSelect }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true }).setView(CAMPUS_CENTER, 17);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
      className: "cs-dark-tiles",
    }).addTo(m);
    m.on("click", () => onSelectRef.current(null));
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    for (const loc of locations) {
      L.marker(loc.coordinates, { icon: icon(loc, loc.id === selectedId) })
        .on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectRef.current(loc.id);
        })
        .addTo(g);
    }
  }, [locations, selectedId]);

  useEffect(() => {
    const loc = locations.find((l) => l.id === selectedId);
    if (loc && map.current) map.current.flyTo(loc.coordinates, Math.max(map.current.getZoom(), 18), { duration: 0.6 });
  }, [selectedId, locations]);

  return <div ref={el} className="h-full w-full" data-testid="campus-map" />;
}
