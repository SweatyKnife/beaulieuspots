/// <reference types="leaflet.markercluster" />
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@/lib/leaflet-global";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { categoryById, CAMPUS_CENTER, type CampusLocation } from "@/lib/locations";

interface Props {
  locations: CampusLocation[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMapClick: (latlng: [number, number]) => void;
  draft: [number, number] | null;
  user: [number, number] | null;
  route: [number, number][] | null;
  recenterKey: number;
  light: boolean;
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

export default function CampusMap({ locations, selectedId, onSelect, onMapClick, draft, user, route, recenterKey, light }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.MarkerClusterGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onMapClickRef = useRef(onMapClick);
  onMapClickRef.current = onMapClick;
  const draftLayer = useRef<L.LayerGroup | null>(null);
  const userLayer = useRef<L.LayerGroup | null>(null);
  const routeLayer = useRef<L.LayerGroup | null>(null);
  const tiles = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true }).setView(CAMPUS_CENTER, 17);
    tiles.current = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
      className: "cs-tiles",
    }).addTo(m);
    m.on("click", (e) => {
      onSelectRef.current(null);
      onMapClickRef.current([e.latlng.lat, e.latlng.lng]);
    });
    routeLayer.current = L.layerGroup().addTo(m);
    draftLayer.current = L.layerGroup().addTo(m);
    userLayer.current = L.layerGroup().addTo(m);
    layer.current = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 45,
      disableClusteringAtZoom: 18,
      iconCreateFunction: (c) => L.divIcon({ className: "", html: `<div class="cs-cluster">${c.getChildCount()}</div>`, iconSize: [40, 40] }),
    }).addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    el.current?.classList.toggle("cs-light", light);
  }, [light]);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    g.addLayers(
      locations.map((loc) =>
        L.marker(loc.coordinates, { icon: icon(loc, loc.id === selectedId) }).on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectRef.current(loc.id);
        }),
      ),
    );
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

  useEffect(() => {
    const g = userLayer.current;
    if (!g) return;
    g.clearLayers();
    if (user) L.marker(user, { interactive: false, icon: L.divIcon({ className: "", html: '<div class="cs-user"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }) }).addTo(g);
  }, [user]);

  const userRef = useRef(user);
  userRef.current = user;
  useEffect(() => {
    const u = userRef.current;
    if (recenterKey && u && map.current) map.current.flyTo(u, 18, { duration: 0.6 });
  }, [recenterKey]);

  useEffect(() => {
    const g = routeLayer.current;
    if (!g) return;
    g.clearLayers();
    if (route && route.length > 1) {
      const line = L.polyline(route, { color: "var(--primary)", weight: 6, opacity: 0.95, lineCap: "round" }).addTo(g);
      map.current?.fitBounds(line.getBounds(), { padding: [80, 80] });
    }
  }, [route]);

  return <div ref={el} className="h-full w-full" data-testid="campus-map" />;
}
