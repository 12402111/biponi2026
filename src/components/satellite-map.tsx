import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type SatPoint = { id: string; label: string; center: number[]; heat: number; tip: string };
const heatColors = ["#ffffff", "#fde68a", "#facc15", "#fb923c", "#ef4444", "#991b1b"];
// Converts the bundled SVG map coordinates to approximate latitude/longitude.
export const toLatLng = (c: number[]): [number, number] => [26.6872 - 0.0062064 * (c[1] ?? 0), 88.0136 + 0.0067278 * (c[0] ?? 0)];

export function SatelliteMap({ points, focus, onSelect, showHeat }: { points: SatPoint[]; focus?: number[] | undefined; onSelect: (id: string) => void; showHeat: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const layer = useRef<any>(null);
  const L = useRef<any>(null);
  const sel = useRef(onSelect); sel.current = onSelect;

  useEffect(() => {
    let dead = false;
    import("leaflet").then(mod => {
      if (dead || !el.current) return;
      L.current = mod.default ?? mod;
      const m = L.current.map(el.current, { maxZoom: 19, minZoom: 6 }).setView([23.7, 90.3], 7);
      L.current.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }).addTo(m);
      L.current.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }).addTo(m);
      map.current = m; layer.current = L.current.layerGroup().addTo(m);
      draw();
    });
    return () => { dead = true; map.current?.remove(); map.current = null; };
  }, []);

  function draw() {
    if (!layer.current || !L.current) return;
    layer.current.clearLayers();
    points.forEach(p => {
      const c = L.current.circleMarker(toLatLng(p.center), { radius: 9, color: "#fff", weight: 2, fillColor: showHeat ? heatColors[p.heat] : "#16a34a", fillOpacity: showHeat ? .75 : .9 });
      c.bindTooltip(p.tip).on("click", () => sel.current(p.id)).addTo(layer.current);
    });
  }
  useEffect(draw, [points, showHeat]);
  useEffect(() => { if (focus && map.current) map.current.flyTo(toLatLng(focus), 11); else map.current?.flyTo([23.7, 90.3], 7); }, [focus?.[0], focus?.[1]]);

  return <div ref={el} className="h-full w-full" aria-label="Satellite map" />;
}
