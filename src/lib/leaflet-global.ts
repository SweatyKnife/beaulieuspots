import L from "leaflet";
// leaflet.markercluster 1.x attaches itself to a global L.
(window as unknown as { L: typeof L }).L = L;
