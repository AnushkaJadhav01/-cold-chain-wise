import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { motion } from "framer-motion";
import { Map as MapIcon } from "lucide-react";

/* Make sure Leaflet's default marker images resolve under Vite's bundling + GitHub Pages base path. */
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

/* ─────────────────────────── data ─────────────────────────── */

type LatLng = [number, number];

const cityCoords: Record<string, LatLng> = {
  Mumbai: [19.076, 72.8777], Nashik: [19.9975, 73.7898], Pune: [18.5204, 73.8567],
  Nagpur: [21.1458, 79.0882], Hyderabad: [17.385, 78.4867], Ahmedabad: [23.0225, 72.5714],
  Bangalore: [12.9716, 77.5946], Chennai: [13.0827, 80.2707], Kolkata: [22.5726, 88.3639],
  Delhi: [28.7041, 77.1025], Jaipur: [26.9124, 75.7873], Indore: [22.7196, 75.8577],
  Vizag: [17.6868, 83.2185], Surat: [21.1702, 72.8311], Lucknow: [26.8467, 80.9462],
  Bhopal: [23.2599, 77.4126],
};

interface Shipment {
  id: string; from: string; to: string; temp: number; eta: string;
  risk: number; progress: number; product: string; latitude?: number; longitude?: number; humidity?: number; updated_at?: string; source?: string;
}

interface InteractiveMapProps {
  depot: string; cities: string[]; optimized: boolean; simulationActive: boolean; connectedMode?: boolean;
  shipments: Shipment[]; product: string; targetTemp: number; priority: string;
}

const INDIA_CENTER: LatLng = [21.5, 79.0];
const FLEET_SAFE_LIMIT = 5; // °C, matches the legend used across the dashboard
const ROAD_FACTOR = 1.25; // straight-line km -> approximate road km
const AVG_SPEED_KMH = 60;
const SIM_KM_PER_SEC = 30; // simulation time compression for the on-map truck animation
const TICK_MS = 100;

const PRIORITY_SPEED: Record<string, number> = { Standard: 1, Express: 1.3, Critical: 1.6 };
const PRODUCT_SENSITIVITY: Record<string, number> = { Vaccines: 10, Pharmaceuticals: 8, Dairy: 6, Fruits: 4 };

/* ─────────────────────────── helpers ─────────────────────────── */

const GREEN = "#22c55e";
const AMBER = "#eab308";
const RED = "#ef4444";
const CYAN = "hsl(187, 85%, 53%)";

/** Safe up to `safeMax`, warning up to 3°C above it, risk beyond that. */
const statusColor = (temp: number, safeMax: number) =>
  temp <= safeMax ? GREEN : temp <= safeMax + 3 ? AMBER : RED;

const haversineKm = (a: LatLng, b: LatLng) => {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const pathKm = (path: LatLng[]) =>
  path.slice(1).reduce((sum, p, i) => sum + haversineKm(path[i], p), 0) * ROAD_FACTOR;

/** Position at fraction t (0..1) of the way along a polyline, measured by distance. */
const pointAlong = (path: LatLng[], t: number): LatLng => {
  if (path.length === 1) return path[0];
  const seg = path.slice(1).map((p, i) => haversineKm(path[i], p));
  const total = seg.reduce((a, b) => a + b, 0) || 1;
  let target = Math.min(Math.max(t, 0), 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (target <= seg[i] || i === seg.length - 1) {
      const f = seg[i] === 0 ? 0 : Math.min(target / seg[i], 1);
      const a = path[i];
      const b = path[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    target -= seg[i];
  }
  return path[path.length - 1];
};

const fmtHours = (hours: number) => {
  const totalMin = Math.max(0, Math.round(hours * 60));
  return `${Math.floor(totalMin / 60)}h ${String(totalMin % 60).padStart(2, "0")}m`;
};

/** Nearest-neighbour ordering starting from the depot (the "AI optimized" stop sequence). */
const orderStops = (depot: string, stops: string[]) => {
  const remaining = [...stops];
  const ordered: string[] = [];
  let current = cityCoords[depot];
  while (remaining.length) {
    let best = 0;
    let bestD = Infinity;
    remaining.forEach((c, i) => {
      const d = haversineKm(current, cityCoords[c]);
      if (d < bestD) { bestD = d; best = i; }
    });
    const [next] = remaining.splice(best, 1);
    ordered.push(next);
    current = cityCoords[next];
  }
  return ordered;
};

interface PlannedRoute {
  id: string;
  origin: string;
  destination: string;
  via: string[];
  path: LatLng[];
  km: number;
}

const buildRoutes = (depot: string, stops: string[], optimized: boolean): PlannedRoute[] => {
  if (!cityCoords[depot] || stops.length === 0) return [];
  const make = (n: number, names: string[]): PlannedRoute => {
    const path = [depot, ...names].map(c => cityCoords[c]);
    return {
      id: `PLN-${String(n).padStart(2, "0")}`,
      origin: depot,
      destination: names[names.length - 1],
      via: names.slice(0, -1),
      path,
      km: Math.max(pathKm(path), 1),
    };
  };
  // Optimized: one consolidated multi-stop truck. Traditional: one direct truck per destination.
  return optimized ? [make(1, orderStops(depot, stops))] : stops.map((c, i) => make(i + 1, [c]));
};

/* ─────────────────────────── icons ─────────────────────────── */

const iconCache: Record<string, L.DivIcon> = {};
const cached = (key: string, build: () => L.DivIcon) => (iconCache[key] ??= build());

const depotIcon = () =>
  cached("depot", () =>
    L.divIcon({
      className: "",
      html: `<div class="ccw-pulse" style="width:34px;height:34px;border-radius:50%;background:${CYAN};border:3px solid white;box-shadow:0 0 16px ${CYAN};display:flex;align-items:center;justify-content:center;">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0b1220" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-8h6v8"/></svg></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    })
  );

const stopIcon = (n: number) =>
  cached(`stop-${n}`, () =>
    L.divIcon({
      className: "",
      html: `<div style="width:24px;height:24px;border-radius:50%;background:#64b5f6;border:2px solid white;box-shadow:0 0 10px #64b5f6;display:flex;align-items:center;justify-content:center;color:#0b1220;font-size:11px;font-weight:700;font-family:Inter,sans-serif;">${n}</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    })
  );

const truckIcon = (color: string) =>
  cached(`truck-${color}`, () =>
    L.divIcon({
      className: "",
      html: `<div style="width:30px;height:30px;border-radius:50%;background:${color};border:2px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px ${color};">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    })
  );

/* ─────────────────────────── map helpers ─────────────────────────── */

/** Keeps Leaflet's size in sync with its container (sidebar collapse, resize, animated mount). */
const ResizeHandler = () => {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    let raf = 0;
    const refresh = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => map.invalidateSize());
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(refresh) : null;
    ro?.observe(el);
    window.addEventListener("resize", refresh);
    const t1 = setTimeout(refresh, 150);
    const t2 = setTimeout(refresh, 700);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      ro?.disconnect();
      window.removeEventListener("resize", refresh);
    };
  }, [map]);
  return null;
};

/** Frames the depot + selected destinations whenever the selection changes. */
const FitToSelection = ({ points }: { points: LatLng[] }) => {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      if (points.length === 1) map.setView(points[0], 6, { animate: true });
      else map.fitBounds(L.latLngBounds(points), { padding: [56, 56], maxZoom: 7, animate: true });
    };
    fit();
    const t = setTimeout(fit, 450); // re-frame once the dashboard's entry animation has settled
    return () => clearTimeout(t);
  }, [map, points]);
  return null;
};

/* ─────────────────────────── popup ─────────────────────────── */

interface TruckPopupProps {
  id: string; origin: string; destination: string; via?: string[]; product: string;
  temp: number; target: string; eta: string; risk: number; progress: number;
  priority: string; color: string;
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium text-foreground text-right">{children}</span>
  </div>
);

const TruckPopup = (p: TruckPopupProps) => (
  <div className="p-3 min-w-[250px] text-sm text-foreground" style={{ fontFamily: "Inter, sans-serif" }}>
    <div className="flex items-center justify-between mb-2">
      <strong className="text-sm">🚚 {p.id}</strong>
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold" style={{ background: `${p.color}26`, color: p.color }}>
        {p.priority}
      </span>
    </div>
    <div className="space-y-1.5">
      <Row label="Route">{p.origin} → {p.destination}</Row>
      {p.via && p.via.length > 0 && <Row label="Via">{p.via.join(" → ")}</Row>}
      <Row label="Product">{p.product}</Row>
      <Row label="Temperature"><span style={{ color: p.color }}>{p.temp.toFixed(1)}°C</span></Row>
      <Row label="Target">{p.target}</Row>
      <Row label="ETA">{p.eta}</Row>
      <Row label="Risk"><span style={{ color: p.color }}>{p.risk}%</span></Row>
      <Row label="Priority">{p.priority}</Row>
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-muted-foreground">Delivery progress</span>
          <span className="font-medium">{Math.round(p.progress * 100)}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${Math.round(p.progress * 100)}%`, background: p.color }} />
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────── trucks ─────────────────────────── */

interface PlannedTrucksProps {
  routes: PlannedRoute[]; product: string; targetTemp: number; priority: string; active: boolean;
}

/** Trucks for the routes the operator planned. Owns its own animation clock so the rest of the map doesn't re-render. */
const PlannedTrucks = ({ routes, product, targetTemp, priority, active }: PlannedTrucksProps) => {
  const speed = PRIORITY_SPEED[priority] ?? 1;
  const [progress, setProgress] = useState<number[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setProgress(routes.map(() => 0));
    setTick(0);
  }, [routes, active]);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setTick(t => t + 1);
      setProgress(prev =>
        routes.map((r, i) => {
          const next = (prev[i] ?? 0) + (SIM_KM_PER_SEC * speed * (TICK_MS / 1000)) / r.km;
          return next >= 1 ? 0 : next;
        })
      );
    }, TICK_MS);
    return () => clearInterval(id);
  }, [active, routes, speed]);

  return (
    <>
      {routes.map((r, i) => {
        const p = progress[i] ?? 0;
        const pos = pointAlong(r.path, p);
        // Simulated cold-chain telemetry: small ripple around target plus occasional upward excursions.
        const dev = active
          ? 0.45 * Math.sin(tick * 0.07 + i * 1.7) + 2.8 * Math.max(0, Math.sin(tick * 0.025 + i * 2.1)) ** 6
          : 0;
        const temp = Math.round((targetTemp + dev) * 10) / 10;
        const color = statusColor(temp, targetTemp + 1);
        const elapsedH = (r.km * p) / (AVG_SPEED_KMH * speed);
        const remainingH = (r.km * (1 - p)) / (AVG_SPEED_KMH * speed);
        const base = PRODUCT_SENSITIVITY[product] ?? 6;
        const risk = Math.min(99, Math.max(2, Math.round(base + Math.max(0, dev) * 14 + elapsedH * 1.2)));
        return (
          <Marker key={r.id} position={pos} icon={truckIcon(color)} zIndexOffset={1000}>
            <Popup>
              <TruckPopup
                id={r.id} origin={r.origin} destination={r.destination} via={r.via} product={product}
                temp={temp} target={`${targetTemp}°C`} eta={fmtHours(remainingH)} risk={risk}
                progress={p} priority={priority} color={color}
              />
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

const fleetPriority = (risk: number) => (risk >= 50 ? "Critical" : risk >= 25 ? "Express" : "Standard");

/* ─────────────────────────── component ─────────────────────────── */

const InteractiveMap = ({
  depot, cities, optimized, simulationActive, connectedMode = false, shipments, product, targetTemp, priority,
}: InteractiveMapProps) => {
  const depotCoord = cityCoords[depot] ?? cityCoords.Mumbai;
  const citiesKey = cities.join("|");

  const stops = useMemo(
    () => citiesKey.split("|").filter(c => c && c !== depot && cityCoords[c]),
    [citiesKey, depot]
  );
  const routes = useMemo(() => buildRoutes(depot, stops, optimized), [depot, stops, optimized]);
  const stopOrder = useMemo(() => (optimized ? orderStops(depot, stops) : stops), [depot, stops, optimized]);
  const framePoints = useMemo<LatLng[]>(() => [depotCoord, ...stops.map(c => cityCoords[c])], [depotCoord, stops]);

  const routeColor = optimized ? CYAN : AMBER;
  const totalKm = routes.reduce((s, r) => s + r.km, 0);

  return (
    <div className="card-premium p-5 min-h-[620px] h-full relative overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <MapIcon className="w-5 h-5 text-primary shrink-0" />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-foreground leading-tight">AI Logistics Map</h2>
            <p className="text-xs text-muted-foreground whitespace-normal leading-relaxed">
              {depot} → {stops.length} stop{stops.length === 1 ? "" : "s"} · {product} · {targetTemp}°C · {priority}
              {routes.length > 0 && ` · ~${Math.round(totalKm).toLocaleString()} km`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {simulationActive && (
            <motion.span
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-xs px-2.5 py-1 rounded-full font-medium bg-destructive/10 text-destructive border border-destructive/20"
            >
              ● LIVE
            </motion.span>
          )}
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${optimized ? "bg-success/10 text-success border border-success/20" : "bg-warning/10 text-warning border border-warning/20"}`}>
            {optimized ? "AI Optimized" : "Traditional"}
          </span>
        </div>
      </div>

      {/* `isolate` keeps Leaflet's high z-indexes inside the map so it never overlaps the sidebar, header or loading overlay. */}
      <div className="relative isolate flex-1 min-h-[500px] rounded-lg overflow-hidden border border-border">
        <MapContainer
          center={INDIA_CENTER}
          zoom={5}
          minZoom={4}
          scrollWheelZoom={false}
          style={{ position: "absolute", inset: 0, height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
            maxZoom={19}
            attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Sources: Esri, HERE, Garmin, USGS, Intermap, and the GIS User Community'
          />
          <ResizeHandler />
          <FitToSelection points={framePoints} />

          {/* Background fleet routes (existing simulation data) */}
          {shipments.map(s => {
            const from = cityCoords[s.from];
            const to = cityCoords[s.to];
            if (!from || !to) return null;
            return (
              <Polyline
                key={`fleet-route-${s.id}`}
                positions={[from, to]}
                pathOptions={{ color: statusColor(s.temp, FLEET_SAFE_LIMIT), weight: 2, opacity: 0.35, dashArray: "2 8" }}
              />
            );
          })}

          {/* Planned routes: depot → destinations */}
          {routes.map(r => (
            <Polyline
              key={`route-${r.id}-${optimized ? "opt" : "trad"}`}
              positions={r.path}
              pathOptions={
                optimized
                  ? { color: routeColor, weight: 4, opacity: 0.95 }
                  : { color: routeColor, weight: 3, opacity: 0.8, dashArray: "10 8" }
              }
            >
              <Tooltip sticky>
                {optimized ? "AI-optimized route" : "Traditional route"} · {r.origin} → {r.destination} · ~{Math.round(r.km).toLocaleString()} km
              </Tooltip>
            </Polyline>
          ))}

          {/* Depot */}
          <Marker position={depotCoord} icon={depotIcon()} zIndexOffset={500}>
            <Popup>
              <div className="p-3 min-w-[230px] text-sm text-foreground">
                <strong className="text-sm">🏭 {depot} Depot</strong>
                <p className="text-muted-foreground mt-1">Primary distribution hub</p>
                <div className="mt-2 space-y-1">
                  <Row label="Destinations">{stops.length}</Row>
                  <Row label="Product">{product}</Row>
                  <Row label="Target">{targetTemp}°C</Row>
                  <Row label="Priority">{priority}</Row>
                </div>
              </div>
            </Popup>
          </Marker>

          {/* Destinations */}
          {stopOrder.map((city, idx) => {
            const prev = idx === 0 || !optimized ? depotCoord : cityCoords[stopOrder[idx - 1]];
            const legKm = Math.round(haversineKm(prev, cityCoords[city]) * ROAD_FACTOR);
            return (
              <Marker key={city} position={cityCoords[city]} icon={stopIcon(idx + 1)} zIndexOffset={300}>
                <Popup>
                  <div className="p-3 min-w-[230px] text-sm text-foreground">
                    <strong className="text-sm">📦 {city}</strong>
                    <p className="text-muted-foreground mt-1">
                      Delivery node · stop {idx + 1} of {stopOrder.length}
                    </p>
                    <div className="mt-2 space-y-1">
                      <Row label={idx === 0 || !optimized ? `From ${depot}` : `From ${stopOrder[idx - 1]}`}>~{legKm.toLocaleString()} km</Row>
                      <Row label="Product">{product}</Row>
                      <Row label="Target">{targetTemp}°C</Row>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Demo trucks animate between known city coordinates; connected trucks require GPS coordinates from telemetry. */}
          {(simulationActive || connectedMode) && shipments.map(s => {
            const from = cityCoords[s.from];
            const to = cityCoords[s.to];
            const hasGps = Number.isFinite(s.latitude) && Number.isFinite(s.longitude);
            const pos: LatLng | null = connectedMode
              ? (hasGps ? [s.latitude as number, s.longitude as number] : null)
              : (from && to ? pointAlong([from, to], s.progress) : null);
            if (!pos) return null;
            const color = statusColor(s.temp, FLEET_SAFE_LIMIT);
            return (
              <Marker key={`fleet-truck-${s.id}`} position={pos} icon={truckIcon(color)}>
                <Popup>
                  <TruckPopup
                    id={s.id} origin={s.from} destination={s.to} product={s.product}
                    temp={s.temp} target={`≤ ${FLEET_SAFE_LIMIT}°C`} eta={s.eta} risk={s.risk}
                    progress={s.progress} priority={s.priority || fleetPriority(s.risk)} color={color}
                  />
                  {connectedMode && (
                    <div className="px-3 pb-2 text-[11px] text-muted-foreground">
                      <div>Source: {s.source || "Backend telemetry"}</div>
                      {s.humidity != null && <div>Humidity: {s.humidity}%</div>}
                      <div>Updated: {s.updated_at ? new Date(s.updated_at).toLocaleString() : "Timestamp unavailable"}</div>
                    </div>
                  )}
                </Popup>
              </Marker>
            );
          })}

          {/* Planned trucks (parked at the depot until the simulation starts) */}
          <PlannedTrucks
            routes={routes} product={product} targetTemp={targetTemp} priority={priority} active={simulationActive}
          />
        </MapContainer>
      </div>

      <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-success inline-block" /> Within limit</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" /> Warning (up to +3°C)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-destructive inline-block" /> At risk (&gt; +3°C)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" /> Depot</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-5 border-t-2" style={{ borderColor: CYAN }} /> Optimized</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-5 border-t-2 border-dashed" style={{ borderColor: AMBER }} /> Traditional</span>
      </div>
    </div>
  );
};

export default InteractiveMap;