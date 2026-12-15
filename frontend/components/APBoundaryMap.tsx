'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useDistrictFilter } from './DistrictContext';
import LiveIntelligenceDesk, { useIntelligence, type Developments } from './LiveIntelligenceDesk';
import { allocateDelimitationSeats } from '../lib/apDemographics';
import { ASSEMBLY_CONSTITUENCIES, type AssemblyConstituency } from '../lib/apElectoral';
import { SATELLITE_PINS, type PinCategory, type SatellitePin } from '../lib/apGeoPins';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';
import { AP_CORRIDOR_PATHS, AP_RAIL_PATHS, AP_RIVER_PATHS } from '../lib/apPhase2';

type Point = [number, number];
type Polygon = Point[][];
type Feature = {
  properties: { district?: string; DISTRICT?: string; name?: string; NAME_2?: string };
  geometry: { type: 'Polygon'; coordinates: Polygon } | { type: 'MultiPolygon'; coordinates: Polygon[] };
};
type Collection = { type: 'FeatureCollection'; features: Feature[] };

const polygons = (feature: Feature) =>
  feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;

const layers = [
  ['satellite', 'Real Satellite Imagery'],
  ['electoral', 'Satellite + 2024 Mandate'],
  ['delimitation', 'Satellite + 263 Delimitation (+Δ)'],
  ['investment', 'Satellite + Investment'],
  ['infrastructure', 'Satellite + Infrastructure'],
  ['schemes', 'Satellite + Schemes'],
  ['jobs', 'Satellite + Jobs'],
] as const;

type Layer = (typeof layers)[number][0];
const layerLabel = Object.fromEntries(layers);

const PARTY_DOT_COLORS: Record<string, string> = {
  TDP: '#eab308',
  JSP: '#ef4444',
  BJP: '#f97316',
  YSRCP: '#3b82f6',
};

const PIN_STYLES: Record<PinCategory, { color: string; label: string }> = {
  future: { color: '#2dd4bf', label: 'Mega Hubs' },
  airport: { color: '#38bdf8', label: 'Airports' },
  port: { color: '#fbbf24', label: 'Seaports' },
  tourism: { color: '#f472b6', label: 'Tourism' },
};

const TILE = 256;
function lonToWorldX(lon: number, z: number) {
  return ((lon + 180) / 360) * TILE * Math.pow(2, z);
}
function latToWorldY(lat: number, z: number) {
  const clamped = Math.max(-85, Math.min(85, lat));
  const rad = (clamped * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * TILE * Math.pow(2, z);
}

export default function APBoundaryMap({
  embedded = false,
  renderDistrict,
  previewMetrics,
  initialDistrict = '',
}: {
  embedded?: boolean;
  initialDistrict?: string;
  previewMetrics?: Pick<
    Developments['metrics'],
    | 'proposed_investment_by_district'
    | 'verified_jobs_by_district'
    | 'verified_infrastructure_by_district'
    | 'verified_schemes_by_district'
  >;
  renderDistrict?: (district: string) => ReactNode;
}) {
  const { selectedDistrict: globalDistrict, setSelectedDistrict: setGlobalDistrict, districtLabel } = useDistrictFilter();
  const [data, setData] = useState<Collection | null>(null);
  const [error, setError] = useState(false);
  const [localSelected, setLocalSelected] = useState(initialDistrict);
  const [layer, setLayer] = useState<Layer>('satellite');
  const [showLabels, setShowLabels] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showCorridors, setShowCorridors] = useState(false);
  const [showRail, setShowRail] = useState(false);
  const [showSeats, setShowSeats] = useState(false);
  const [zoomOffset, setZoomOffset] = useState(0);
  const [activePinCats, setActivePinCats] = useState<Record<PinCategory, boolean>>({
    future: true,
    airport: true,
    port: true,
    tourism: false,
  });
  const [activePin, setActivePin] = useState<SatellitePin | null>(null);
  const [activeSeatPin, setActiveSeatPin] = useState<AssemblyConstituency | null>(null);

  const selected = globalDistrict || localSelected;

  function chooseDistrict(name: string) {
    setLocalSelected(name);
    setGlobalDistrict(name);
    setZoomOffset(0);
    setActivePin(null);
  }

  function togglePinCat(cat: PinCategory) {
    setActivePinCats((prev) => ({ ...prev, [cat]: !prev[cat] }));
  }

  const result = useIntelligence<Developments>(previewMetrics ? null : '/api/live-intelligence?limit=1');
  const metrics = previewMetrics ?? result?.data?.metrics;

  const electoralByDistrict = useMemo(() => {
    const out: Record<string, { total: number; nda: number; ysrcp: number; leadParty: string }> = {};
    for (const c of ASSEMBLY_CONSTITUENCIES) {
      const key = c.district;
      if (!out[key]) out[key] = { total: 0, nda: 0, ysrcp: 0, leadParty: 'TDP' };
      out[key].total += 1;
      if (c.alliance === 'NDA') out[key].nda += 1;
      else out[key].ysrcp += 1;
    }
    for (const [dist, stat] of Object.entries(out)) {
      stat.leadParty = stat.ysrcp > stat.nda ? 'YSRCP' : 'NDA';
      out[dist] = stat;
    }
    return out;
  }, []);

  const delimByDistrict = useMemo(() => {
    const out: Record<string, number> = {};
    for (const r of allocateDelimitationSeats('expansion-50', 263)) {
      out[r.district] = r.delta;
    }
    return out;
  }, []);

  const values = useMemo(() => {
    const map: Record<string, number> =
      {
        satellite: {},
        electoral: {},
        delimitation: delimByDistrict,
        investment: metrics?.proposed_investment_by_district ?? {},
        infrastructure: metrics?.verified_infrastructure_by_district ?? {},
        schemes: metrics?.verified_schemes_by_district ?? {},
        jobs: metrics?.verified_jobs_by_district ?? {},
      }[layer] ?? {};
    return map;
  }, [layer, metrics, delimByDistrict]);

  const highest = Math.max(1, ...Object.values(values));
  const format = (value?: number) =>
    value == null
      ? 'Unavailable'
      : layer === 'delimitation'
        ? `+${value} MLAs (263 Target)`
        : layer === 'investment'
          ? `₹${value.toLocaleString('en-IN')} crore`
          : value.toLocaleString('en-IN');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/data/ap-districts-28.geojson', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return fetch('/data/ap-districts.geojson', { signal: controller.signal });
        return response;
      })
      .then(async (response) => {
        if (!response.ok) throw Error('Boundary data unavailable');
        const collection = (await response.json()) as Collection;
        if (collection.type !== 'FeatureCollection' || collection.features.length < 26) {
          throw Error('Invalid boundary dataset');
        }
        if (!controller.signal.aborted) setData(collection);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, []);

  const mapScene = useMemo(() => {
    if (!data) return null;

    const getName = (f: Feature) =>
      f.properties.district || f.properties.DISTRICT || f.properties.name || f.properties.NAME_2 || 'Unknown district';

    const matchedFeature = selected
      ? data.features.find((f) => getName(f).toLowerCase() === selected.toLowerCase())
      : undefined;

    const baseZoom = matchedFeature ? 9 : 7;
    const z = Math.max(6, Math.min(11, baseZoom + zoomOffset));

    const boundsSource = matchedFeature ? [matchedFeature] : data.features;
    let minWX = Infinity,
      maxWX = -Infinity,
      minWY = Infinity,
      maxWY = -Infinity;

    for (const feature of boundsSource) {
      for (const [lon, lat] of polygons(feature).flat(1).flat()) {
        const wx = lonToWorldX(lon, z);
        const wy = latToWorldY(lat, z);
        minWX = Math.min(wx, minWX);
        maxWX = Math.max(wx, maxWX);
        minWY = Math.min(wy, minWY);
        maxWY = Math.max(wy, maxWY);
      }
    }

    if (![minWX, maxWX, minWY, maxWY].every(Number.isFinite)) return null;
    const spanX = Math.max(40, maxWX - minWX);
    const spanY = Math.max(40, maxWY - minWY);
    const scale = Math.min(920 / (spanX * 1.18), 600 / (spanY * 1.18));
    const cx = (minWX + maxWX) / 2;
    const cy = (minWY + maxWY) / 2;

    const visMinWX = cx - 460 / scale;
    const visMaxWX = cx + 460 / scale;
    const visMinWY = cy - 300 / scale;
    const visMaxWY = cy + 300 / scale;
    const maxTileIdx = Math.pow(2, z) - 1;
    const txMin = Math.max(0, Math.floor(visMinWX / TILE));
    const txMax = Math.min(maxTileIdx, Math.floor(visMaxWX / TILE));
    const tyMin = Math.max(0, Math.floor(visMinWY / TILE));
    const tyMax = Math.min(maxTileIdx, Math.floor(visMaxWY / TILE));

    const tiles: Array<{ key: string; x: number; y: number; size: number; satUrl: string; labelUrl: string }> = [];
    if ((txMax - txMin + 1) * (tyMax - tyMin + 1) <= 64) {
      for (let tx = txMin; tx <= txMax; tx++) {
        for (let ty = tyMin; ty <= tyMax; ty++) {
          tiles.push({
            key: `${z}-${tx}-${ty}`,
            x: 460 + (tx * TILE - cx) * scale,
            y: 300 + (ty * TILE - cy) * scale,
            size: TILE * scale + 0.8,
            satUrl: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`,
            labelUrl: `https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${ty}/${tx}`,
          });
        }
      }
    }

    const features = data.features.map((feature) => {
      const name = getName(feature);
      let fMinX = Infinity,
        fMaxX = -Infinity,
        fMinY = Infinity,
        fMaxY = -Infinity;
      const path = polygons(feature)
        .map((polygon) =>
          polygon
            .map(
              (ring) =>
                ring
                  .map(([lon, lat], i) => {
                    const sx = 460 + (lonToWorldX(lon, z) - cx) * scale;
                    const sy = 300 + (latToWorldY(lat, z) - cy) * scale;
                    fMinX = Math.min(fMinX, sx);
                    fMaxX = Math.max(fMaxX, sx);
                    fMinY = Math.min(fMinY, sy);
                    fMaxY = Math.max(fMaxY, sy);
                    return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`;
                  })
                  .join(' ') + ' Z'
            )
            .join(' ')
        )
        .join(' ');
      return { name, path, labelX: (fMinX + fMaxX) / 2, labelY: (fMinY + fMaxY) / 2 };
    });

    const pins = SATELLITE_PINS.filter((p) => activePinCats[p.category])
      .filter((p) => !selected || p.district.toLowerCase() === selected.toLowerCase())
      .map((pin) => ({
        pin,
        sx: 460 + (lonToWorldX(pin.lon, z) - cx) * scale,
        sy: 300 + (latToWorldY(pin.lat, z) - cy) * scale,
      }))
      .filter((item) => item.sx >= -20 && item.sx <= 940 && item.sy >= -20 && item.sy <= 620);

    const projectLine = (pts: [number, number][]) =>
      pts
        .map(([lon, lat]) => `${(460 + (lonToWorldX(lon, z) - cx) * scale).toFixed(1)},${(300 + (latToWorldY(lat, z) - cy) * scale).toFixed(1)}`)
        .join(' ');

    const rivers = AP_RIVER_PATHS.map((r) => ({ ...r, pointsAttr: projectLine(r.points) }));
    const corridors = AP_CORRIDOR_PATHS.map((c) => ({ ...c, pointsAttr: projectLine(c.points) }));
    const rails = AP_RAIL_PATHS.map((rl) => ({ ...rl, pointsAttr: projectLine(rl.points) }));

    const seatPins: Array<{ seat: AssemblyConstituency; sx: number; sy: number }> = [];
    for (const f of features) {
      if (selected && f.name.toLowerCase() !== selected.toLowerCase()) continue;
      const dSeats = ASSEMBLY_CONSTITUENCIES.filter((s) => s.district.toLowerCase() === f.name.toLowerCase());
      const radius = selected ? 38 : 11;
      dSeats.forEach((seat, idx) => {
        const angle = (idx / Math.max(1, dSeats.length)) * Math.PI * 2 - Math.PI / 2;
        const ring = idx >= 6 ? radius * 1.45 : radius;
        seatPins.push({
          seat,
          sx: f.labelX + Math.cos(angle) * ring,
          sy: f.labelY + Math.sin(angle) * ring,
        });
      });
    }

    return { z, tiles, features, pins, rivers, corridors, rails, seatPins };
  }, [data, selected, zoomOffset, activePinCats]);

  const activeDossier = DISTRICT_DOSSIERS.find((d) => d.name.toLowerCase() === selected.toLowerCase());
  const activeSeatCount = ASSEMBLY_CONSTITUENCIES.filter(
    (c) => c.district.toLowerCase() === selected.toLowerCase()
  ).length;

  return (
    <section className={embedded ? 'ap-sat-map-shell' : 'ap-portal'}>
      {!embedded && (
        <div className="ap-sat-banner" style={{ marginBottom: 20 }}>
          <div className="ap-sat-grid-bg" aria-hidden="true" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
              LIVE EARTH OBSERVATION SATELLITE IMAGERY · ALL 28 DISTRICTS + GPS PINS
            </span>
            <h1
              style={{
                fontFamily: 'var(--ap-font-display)',
                fontSize: 'clamp(1.9rem, 3.6vw, 2.9rem)',
                margin: '8px 0',
              }}
            >
              Andhra Pradesh 28-District Real Satellite Atlas
            </h1>
            <p style={{ color: '#cbd5e1', maxWidth: '72ch', margin: 0, fontSize: 14 }}>
              Powered by Esri World Imagery aligned pixel-for-pixel with all 28 AP district polygons (including
              Markapuram &amp; Polavaram) and interactive GPS markers for airports, seaports, mega hubs &amp; tourism.
            </p>
          </div>
        </div>
      )}

      <div className={embedded ? 'ap-sat-map-layout' : 'ap-sat-map-shell ap-sat-map-layout'}>
        <div className="ap-sat-canvas">
          <div className="ap-sat-hud">
            <div className="ap-sat-telemetry">
              <span className="ap-pulse-dot" />
              <span>
                ESRI SAT · Z{mapScene?.z ?? 7} · {selected ? districtLabel(selected).toUpperCase() : '28 DISTRICTS'}
              </span>
            </div>
            <div className="ap-sat-controls">
              <select aria-label="Map layer" value={layer} onChange={(event) => setLayer(event.target.value as Layer)}>
                {layers.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                aria-label="District selector"
                value={selected}
                onChange={(event) => chooseDistrict(event.target.value)}
              >
                <option value="">All 28 Districts (Full AP)</option>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                style={{
                  background: showLabels ? 'rgba(45, 212, 191, 0.25)' : 'rgba(15, 37, 55, 0.9)',
                  color: '#f8fafc',
                  border: '1px solid rgba(94, 234, 212, 0.35)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Labels {showLabels ? 'ON' : 'OFF'}
              </button>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  aria-label="Zoom in satellite map"
                  onClick={() => setZoomOffset((z) => Math.min(3, z + 1))}
                  style={{
                    background: 'rgba(15, 37, 55, 0.9)',
                    color: '#fff',
                    border: '1px solid rgba(94,234,212,0.35)',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  +
                </button>
                <button
                  type="button"
                  aria-label="Zoom out satellite map"
                  onClick={() => setZoomOffset((z) => Math.max(-2, z - 1))}
                  style={{
                    background: 'rgba(15, 37, 55, 0.9)',
                    color: '#fff',
                    border: '1px solid rgba(94,234,212,0.35)',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  −
                </button>
                {selected && (
                  <button
                    type="button"
                    onClick={() => chooseDistrict('')}
                    style={{
                      background: 'rgba(239, 68, 68, 0.25)',
                      color: '#fecaca',
                      border: '1px solid rgba(248,113,113,0.45)',
                      borderRadius: 8,
                      padding: '6px 10px',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Full AP
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* GPS Pin Filter Strip */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              padding: '8px 16px',
              background: 'rgba(3, 13, 22, 0.78)',
              borderBottom: '1px solid rgba(94, 234, 212, 0.14)',
              fontSize: 11,
            }}
          >
            <span style={{ color: '#94a3b8', fontWeight: 700, alignSelf: 'center' }}>GPS PINS:</span>
            {(Object.keys(PIN_STYLES) as PinCategory[]).map((cat) => {
              const cfg = PIN_STYLES[cat];
              const on = activePinCats[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => togglePinCat(cat)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 10px',
                    borderRadius: 999,
                    border: `1px solid ${on ? cfg.color : 'rgba(148,163,184,0.28)'}`,
                    background: on ? 'rgba(255,255,255,0.08)' : 'transparent',
                    color: on ? '#fff' : '#94a3b8',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: cfg.color }} />
                  {cfg.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowRivers((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                border: `1px solid ${showRivers ? '#38bdf8' : 'rgba(148,163,184,0.28)'}`,
                background: showRivers ? 'rgba(56,189,248,0.16)' : 'transparent',
                color: showRivers ? '#fff' : '#94a3b8',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Rivers
            </button>
            <button
              type="button"
              onClick={() => setShowCorridors((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                border: `1px solid ${showCorridors ? '#f59e0b' : 'rgba(148,163,184,0.28)'}`,
                background: showCorridors ? 'rgba(245,158,11,0.16)' : 'transparent',
                color: showCorridors ? '#fff' : '#94a3b8',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Corridors
            </button>
            <button
              type="button"
              onClick={() => setShowRail((v) => !v)}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: `1px solid ${showRail ? '#c084fc' : 'rgba(148,163,184,0.28)'}`,
                background: showRail ? 'rgba(192,132,252,0.18)' : 'transparent',
                color: showRail ? '#f3e8ff' : '#94a3b8',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Rail &amp; Transit
            </button>
            <button
              type="button"
              onClick={() => setShowSeats((v) => !v)}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: `1px solid ${showSeats ? '#eab308' : 'rgba(148,163,184,0.28)'}`,
                background: showSeats ? 'rgba(234,179,8,0.18)' : 'transparent',
                color: showSeats ? '#fef08a' : '#94a3b8',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              MLA Seats (175)
            </button>
          </div>

          <div className="ap-sat-svg-wrap" style={{ padding: 0, position: 'relative' }}>
            {mapScene ? (
              <svg viewBox="0 0 920 600" role="group" aria-label="Andhra Pradesh real satellite district map">
                <g>
                  {mapScene.tiles.map((t) => (
                    <image
                      key={t.key}
                      href={t.satUrl}
                      x={t.x}
                      y={t.y}
                      width={t.size}
                      height={t.size}
                      preserveAspectRatio="none"
                    />
                  ))}
                </g>

                {showLabels && (
                  <g opacity={0.85} pointerEvents="none">
                    {mapScene.tiles.map((t) => (
                      <image
                        key={`lbl-${t.key}`}
                        href={t.labelUrl}
                        x={t.x}
                        y={t.y}
                        width={t.size}
                        height={t.size}
                        preserveAspectRatio="none"
                      />
                    ))}
                  </g>
                )}

                <rect width="920" height="600" fill="rgba(3, 13, 22, 0.14)" pointerEvents="none" />

                {mapScene.features.map((feature) => {
                  const value = values[feature.name];
                  const active = selected.toLowerCase() === feature.name.toLowerCase();
                  const elec = electoralByDistrict[feature.name];

                  let fill = 'rgba(13, 148, 136, 0.08)';
                  if (active) {
                    fill = 'rgba(45, 212, 191, 0.25)';
                  } else if (selected && layer === 'satellite') {
                    fill = 'rgba(3, 13, 22, 0.44)';
                  } else if (layer === 'electoral') {
                    fill = !elec
                      ? 'rgba(15, 23, 42, 0.35)'
                      : elec.leadParty === 'YSRCP'
                        ? 'rgba(37, 99, 235, 0.45)'
                        : 'rgba(217, 119, 6, 0.42)';
                  } else if (layer !== 'satellite') {
                    fill =
                      value == null
                        ? 'rgba(15, 23, 42, 0.35)'
                        : `hsla(168, 72%, ${34 + (38 * value) / highest}%, 0.52)`;
                  }

                  return (
                    <g key={feature.name}>
                      <path
                        d={feature.path}
                        fill={fill}
                        fillRule="evenodd"
                        stroke={active ? '#5eead4' : 'rgba(255, 255, 255, 0.72)'}
                        strokeWidth={active ? 3 : 1.15}
                        role="button"
                        tabIndex={0}
                        aria-label={feature.name}
                        aria-pressed={active}
                        onClick={() => chooseDistrict(active ? '' : feature.name)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            chooseDistrict(active ? '' : feature.name);
                          }
                        }}
                      >
                        <title>
                          {feature.name}
                          {layer === 'electoral' && elec
                            ? ` · NDA ${elec.nda} / YSRCP ${elec.ysrcp}`
                            : layer !== 'satellite'
                              ? ` · ${format(value)}`
                              : ''}
                        </title>
                      </path>
                      {showLabels && (
                        <text
                          x={feature.labelX}
                          y={feature.labelY}
                          textAnchor="middle"
                          fill={active ? '#ffffff' : 'rgba(248, 250, 252, 0.88)'}
                          fontSize={active ? 13 : 8.5}
                          fontWeight={active ? 800 : 700}
                          stroke="rgba(3, 13, 22, 0.85)"
                          strokeWidth={2.5}
                          paintOrder="stroke"
                          pointerEvents="none"
                        >
                          {feature.name.replace('Dr. B.R. Ambedkar ', '').replace('Sri Potti Sriramulu ', 'SPSR ')}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* River Basins & Industrial Corridors */}
                {showRivers &&
                  mapScene.rivers.map((r) => (
                    <polyline
                      key={r.name}
                      points={r.pointsAttr}
                      fill="none"
                      stroke={r.color}
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={0.85}
                      pointerEvents="none"
                    >
                      <title>{r.name}</title>
                    </polyline>
                  ))}

                {showCorridors &&
                  mapScene.corridors.map((c) => (
                    <polyline
                      key={c.name}
                      points={c.pointsAttr}
                      fill="none"
                      stroke={c.color}
                      strokeWidth={2.6}
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                      opacity={0.9}
                      pointerEvents="none"
                    >
                      <title>{c.name}</title>
                    </polyline>
                  ))}

                {showRail &&
                  mapScene.rails.map((rl) => (
                    <polyline
                      key={rl.name}
                      points={rl.pointsAttr}
                      fill="none"
                      stroke={rl.color}
                      strokeWidth={2.4}
                      strokeDasharray="3 4"
                      strokeLinecap="round"
                      opacity={0.95}
                      pointerEvents="none"
                    >
                      <title>{rl.name}</title>
                    </polyline>
                  ))}

                {/* Interactive GPS Pins */}
                {mapScene.pins.map(({ pin, sx, sy }) => {
                  const cfg = PIN_STYLES[pin.category];
                  const isPinSelected = activePin?.id === pin.id;
                  return (
                    <g
                      key={pin.id}
                      transform={`translate(${sx}, ${sy})`}
                      style={{ cursor: 'pointer' }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${pin.name} (${pin.badge})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePin(isPinSelected ? null : pin);
                      }}
                    >
                      <circle r={isPinSelected ? 11 : 7.5} fill={cfg.color} fillOpacity={0.28} />
                      <circle r={isPinSelected ? 6.5 : 4.8} fill={cfg.color} stroke="#030d16" strokeWidth={1.6} />
                      <title>{`${pin.name} · ${pin.badge} (${pin.district})`}</title>
                    </g>
                  );
                })}

                {/* 175 Assembly Constituency Locator Pins */}
                {(showSeats || layer === 'electoral') &&
                  mapScene.seatPins.map(({ seat, sx, sy }) => {
                    const color = PARTY_DOT_COLORS[seat.party] || '#94a3b8';
                    const isSeatActive = activeSeatPin?.name === seat.name;
                    return (
                      <g
                        key={`seat-${seat.name}`}
                        transform={`translate(${sx}, ${sy})`}
                        style={{ cursor: 'pointer' }}
                        role="button"
                        tabIndex={0}
                        aria-label={`${seat.name} Assembly Constituency`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePin(null);
                          setActiveSeatPin(isSeatActive ? null : seat);
                        }}
                      >
                        <circle r={isSeatActive ? 7 : selected ? 5 : 3.2} fill={color} stroke="#030d16" strokeWidth={1.2} />
                        <title>{`${seat.name} (${seat.reservation}) · ${seat.party} · ${seat.winner}`}</title>
                      </g>
                    );
                  })}
              </svg>
            ) : (
              <p role="status" style={{ padding: 24, color: '#cbd5e1' }}>
                {error || data ? 'District boundaries are unavailable.' : 'Loading 28-district satellite imagery…'}
              </p>
            )}

            {activePin && (
              <div
                style={{
                  position: 'absolute',
                  left: 14,
                  bottom: 14,
                  right: 14,
                  maxWidth: 420,
                  background: 'rgba(5, 13, 21, 0.92)',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${PIN_STYLES[activePin.category].color}`,
                  borderRadius: 14,
                  padding: '12px 14px',
                  color: '#f8fafc',
                  fontSize: 12.5,
                  zIndex: 5,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: PIN_STYLES[activePin.category].color }}>
                    {activePin.badge} · {activePin.district.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePin(null)}
                    style={{ background: 'transparent', border: 0, color: '#94a3b8', cursor: 'pointer', fontWeight: 800 }}
                  >
                    ✕
                  </button>
                </div>
                <strong style={{ display: 'block', fontSize: 15, margin: '4px 0' }}>{activePin.name}</strong>
                <p style={{ margin: '0 0 8px', color: '#cbd5e1', lineHeight: 1.45 }}>{activePin.summary}</p>
                <div style={{ display: 'flex', gap: 10, fontSize: 11.5, fontWeight: 700 }}>
                  <button
                    type="button"
                    onClick={() => chooseDistrict(activePin.district)}
                    style={{ background: 'transparent', border: 0, padding: 0, color: '#5eead4', cursor: 'pointer', fontWeight: 700 }}
                  >
                    Filter {activePin.district} →
                  </button>
                  <Link href={activePin.href} style={{ color: '#7dd3fc' }}>
                    Open Module ↗
                  </Link>
                </div>
              </div>
            )}

            {activeSeatPin && (
              <div
                style={{
                  position: 'absolute',
                  left: 14,
                  bottom: 14,
                  right: 14,
                  maxWidth: 420,
                  background: 'rgba(5, 13, 21, 0.94)',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${PARTY_DOT_COLORS[activeSeatPin.party] || '#eab308'}`,
                  borderRadius: 14,
                  padding: '12px 14px',
                  color: '#f8fafc',
                  fontSize: 12.5,
                  zIndex: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 10, fontWeight: 800, color: PARTY_DOT_COLORS[activeSeatPin.party] || '#fef08a' }}>
                    {activeSeatPin.party} ({activeSeatPin.alliance}) · {activeSeatPin.reservation} · {activeSeatPin.district.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSeatPin(null)}
                    style={{ background: 'transparent', border: 0, color: '#94a3b8', cursor: 'pointer', fontWeight: 800 }}
                  >
                    ✕
                  </button>
                </div>
                <strong style={{ display: 'block', fontSize: 15, margin: '4px 0' }}>{activeSeatPin.name} Assembly</strong>
                <p style={{ margin: '0 0 8px', color: '#cbd5e1', lineHeight: 1.45 }}>
                  2024 MLA Winner: <strong>{activeSeatPin.winner}</strong> · Lok Sabha: {activeSeatPin.lokSabha}
                </p>
                <Link href="/constituencies" style={{ color: '#5eead4', fontSize: 11.5, fontWeight: 700 }}>
                  Explore All 175 Seats &amp; 225 Delimitation ↗
                </Link>
              </div>
            )}
          </div>

          <div className="ap-sat-coords">
            <span>
              {selected
                ? `TARGET LOCK: ${selected.toUpperCase()} · ${activeDossier?.region || 'AP'} · HQ: ${activeDossier?.hq || '—'} · ${activeSeatCount} MLA SEATS`
                : `MODE: ${layerLabel[layer].toUpperCase()} · 28 DISTRICT POLYGONS · ${mapScene?.pins.length ?? 0} ACTIVE GPS PINS`}
            </span>
            <a href="/data/ap-districts.metadata.json" style={{ color: '#5eead4' }}>
              GIS Metadata ↗
            </a>
          </div>
        </div>

        {renderDistrict && <div className="ap-sat-drawer">{renderDistrict(selected)}</div>}
      </div>

      {!renderDistrict && selected && (
        <div style={{ marginTop: 22, background: '#fff', borderRadius: 16, padding: 22, border: '1px solid var(--ap-line)' }}>
          <LiveIntelligenceDesk district={selected} />
        </div>
      )}
    </section>
  );
}
