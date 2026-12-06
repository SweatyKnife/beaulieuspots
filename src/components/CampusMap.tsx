import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { categoryById, CAMPUS_CENTER, type CampusLocation } from "@/lib/locations";

interface Props {
  locations: CampusLocation[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMapClick: (latlng: [number, number]) => void;
  draft: [number, number] | null;
}

function icon(loc: CampusLocation, active: boolean) {
  const svg = renderToStaticMarkup(createElement(categoryById(loc.category).icon, { size: 18, strokeWidth: 2 }));
  return L.divIcon({
    className: "",
    html: `<div class="cs-marker cs-marker-${loc.category}${active ? " is-active" : ""}"><span>${svg}</span></div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
}

export default function CampusMap({ locations, selectedId, onSelect, onMapClick, draft }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;
  const draftLayer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true }).setView(CAMPUS_CENTER, 17);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
      className: "cs-dark-tiles",
    }).addTo(m);
    m.on("click", (e) => {
      onSelectRef.current(null);
      onMapClickRef.current([e.latlng.lat, e.latlng.lng]);
    });
    draftLayer.current = L.layerGroup().addTo(m);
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

  useEffect(() => {
    const g = draftLayer.current;
    if (!g) return;
    g.clearLayers();
    if (draft)
      L.marker(draft, { icon: L.divIcon({ className: "", html: '<div class="cs-draft"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(g);
  }, [draft]);

  return <div ref={el} className="h-full w-full" data-testid="campus-map" />;
}
