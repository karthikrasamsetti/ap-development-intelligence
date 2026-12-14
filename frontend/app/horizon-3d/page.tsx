'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import { ASSEMBLY_CONSTITUENCIES } from '../../lib/apElectoral';
import { DISTRICT_COORDS } from '../../lib/apGeoPins';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';

type MetricMode = 'capex' | 'clean' | 'seats' | 'temp';

type GridTemp = {
  district: string;
  temperatureC: number | null;
  usAqi: number | null;
};

const SECTOR_CAPEX_INDEX: Record<string, number> = {
  Visakhapatnam: 98,
  Anakapalli: 94,
  Guntur: 90,
  NTR: 86,
  Tirupati: 91,
  Kakinada: 89,
  'YSR Kadapa': 79,
  Kurnool: 81,
  Anantapur: 78,
  Vizianagaram: 85,
  'Sri Potti Sriramulu Nellore': 87,
  Prakasam: 74,
  'East Godavari': 77,
  Polavaram: 84,
  Markapuram: 68,
};

const CLEAN_ENERGY_INDEX: Record<string, number> = {
  Anakapalli: 96,
  Anantapur: 95,
  'Sri Sathya Sai': 92,
  Kurnool: 90,
  Nandyal: 89,
  Kakinada: 88,
  'YSR Kadapa': 86,
  Visakhapatnam: 85,
  'Sri Potti Sriramulu Nellore': 82,
};

export default function Horizon3DPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [metric, setMetric] = useState<MetricMode>('capex');
  const [yawDeg, setYawDeg] = useState(-18);
  const [tilt, setTilt] = useState(0.56);
  const [heightScale, setHeightScale] = useState(1.0);
  const [weatherRows, setWeatherRows] = useState<GridTemp[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ap-weather?mode=grid')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && Array.isArray(json?.items)) setWeatherRows(json.items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const seatCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of ASSEMBLY_CONSTITUENCIES) {
      map[s.district] = (map[s.district] || 0) + 1;
    }
    return map;
  }, []);

  const tempMap = useMemo(() => {
    const m: Record<string, GridTemp> = {};
    for (const row of weatherRows) m[row.district] = row;
    return m;
  }, [weatherRows]);

  const towers = useMemo(() => {
    const yawRad = (yawDeg * Math.PI) / 180;
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);

    const list = DISTRICT_DOSSIERS.map((d) => {
      const c = DISTRICT_COORDS[d.name] || { lat: 16.5, lon: 80.6 };
      // Normalize lon/lat around AP center (~80.6E, 16.0N)
      const nx = (c.lon - 80.4) * 52;
      const ny = (16.0 - c.lat) * 62;
      const rx = nx * cosY - ny * sinY;
      const ry = (nx * sinY + ny * cosY) * tilt;
      const sx = 380 + rx;
      const sy = 310 + ry;

      let value = 65;
      let displayVal = '65';
      if (metric === 'capex') {
        value = SECTOR_CAPEX_INDEX[d.name] || (60 + (d.region.includes('Coast') ? 16 : 10));
        displayVal = `${value} idx`;
      } else if (metric === 'clean') {
        value = CLEAN_ENERGY_INDEX[d.name] || 64;
        displayVal = `${value} GW eq`;
      } else if (metric === 'seats') {
        const sc = seatCounts[d.name] || 6;
        value = Math.min(100, sc * 9);
        displayVal = `${sc} MLAs`;
      } else {
        const t = tempMap[d.name]?.temperatureC;
        value = t != null ? Math.max(30, Math.min(100, (t - 18) * 3.8)) : 55;
        displayVal = t != null ? `${t.toFixed(1)}°C` : '—';
      }

      const h = Math.round((22 + value * 1.15) * heightScale);
      return { dossier: d, sx, sy, h, value, displayVal };
    });

    // Painter's algorithm sort (back to front by screen Y)
    return list.sort((a, b) => a.sy - b.sy);
  }, [yawDeg, tilt, heightScale, metric, seatCounts, tempMap]);

  const activeName = selectedDistrict || 'Visakhapatnam';
  const activeDossier = DISTRICT_DOSSIERS.find((d) => d.name === activeName) || DISTRICT_DOSSIERS[0];

  function towerColor(val: number, isActive: boolean) {
    if (isActive) return { top: '#fde047', left: '#eab308', right: '#ca8a04' };
    if (val >= 86) return { top: '#5eead4', left: '#0d9488', right: '#0f766e' };
    if (val >= 72) return { top: '#7dd3fc', left: '#0284c7', right: '#0369a1' };
    return { top: '#a5b4fc', left: '#4f46e5', right: '#3730a3' };
  }

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            EXPERIMENTAL 3D ISOMETRIC ENGINE · 28 DISTRICT EXTRUSIONS
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            AP 3D Horizon Skyline (28 Districts)
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '72ch', margin: '0 0 12px', fontSize: 14.5 }}>
            Interactive 3D extruded isometric map of Andhra Pradesh. Rotate the azimuth angle, tilt pitch, switch data metrics, and click any luminous column to filter the entire portal.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <SourceBadge tier={metric === 'temp' ? 'Live API' : metric === 'seats' ? 'Statutory Dataset' : 'Illustrative Sim'} label={metric === 'temp' ? 'Open-Meteo 28-District Grid' : metric === 'seats' ? 'ECI 2024 Assembly Seats' : 'APDI Regional Corridor Index'} href="/sources" />
          </div>
        </div>
      </section>

      <section className="ap-grid-2">
        <div className="ap-card" style={{ padding: 18, background: '#030c15', color: '#e2e8f0', borderColor: 'rgba(94,234,212,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(
                [
                  ['capex', 'Investment Index'],
                  ['clean', 'Green Energy'],
                  ['seats', 'Assembly Seats'],
                  ['temp', 'Live Weather °C'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  className={`ap-chip-btn ${metric === k ? 'primary' : ''}`}
                  onClick={() => setMetric(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="ap-chip-btn" onClick={() => { setYawDeg(-18); setTilt(0.56); setHeightScale(1); }}>
                Reset Camera
              </button>
            </div>
          </div>

          <svg viewBox="0 0 760 560" style={{ width: '100%', height: 'auto', borderRadius: 14, background: 'radial-gradient(circle at 60% 48%, rgba(13,148,136,0.22), #020810 72%)' }}>
            {/* Horizon Ellipse Plane */}
            <ellipse cx="380" cy="310" rx="285" ry={215 * tilt + 25} fill="rgba(15, 37, 55, 0.35)" stroke="rgba(94, 234, 212, 0.18)" strokeDasharray="6 6" />
            <text x="585" y="455" fill="rgba(125,211,252,0.4)" fontSize="12" fontWeight="800" letterSpacing="2">
              BAY OF BENGAL
            </text>

            {towers.map(({ dossier, sx, sy, h, value, displayVal }) => {
              const active = dossier.name === activeName;
              const col = towerColor(value, active);
              const w = active ? 13 : 10;
              const d = active ? 7 : 5.5;
              const topY = sy - h;
              // Isometric prism faces: front-left, front-right, top diamond
              const leftFace = `${sx},${sy} ${sx - w},${sy - d} ${sx - w},${topY - d} ${sx},${topY}`;
              const rightFace = `${sx},${sy} ${sx + w},${sy - d} ${sx + w},${topY - d} ${sx},${topY}`;
              const topFace = `${sx},${topY} ${sx - w},${topY - d} ${sx},${topY - 2 * d} ${sx + w},${topY - d}`;

              return (
                <g
                  key={dossier.name}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedDistrict(dossier.name)}
                >
                  <ellipse cx={sx} cy={sy + 2} rx={w * 1.1} ry={d} fill="rgba(0,0,0,0.45)" />
                  <polygon points={leftFace} fill={col.left} opacity={active ? 1 : 0.9} />
                  <polygon points={rightFace} fill={col.right} opacity={active ? 1 : 0.92} />
                  <polygon points={topFace} fill={col.top} stroke={active ? '#fff' : 'rgba(255,255,255,0.25)'} strokeWidth={active ? 1.5 : 0.6} />
                  {(active || value >= 84 || dossier.name === 'Guntur' || dossier.name === 'Kurnool') && (
                    <text
                      x={sx}
                      y={topY - 2 * d - 6}
                      textAnchor="middle"
                      fill={active ? '#fde047' : '#e2e8f0'}
                      fontSize={active ? 10.5 : 8.5}
                      fontWeight={active ? 800 : 600}
                    >
                      {dossier.name.split(' ').slice(-1)[0]} ({displayVal})
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginTop: 14, fontSize: 12 }}>
            <label style={{ display: 'grid', gap: 4 }}>
              <span>Rotation ({yawDeg}°)</span>
              <input type="range" min={-55} max={55} value={yawDeg} onChange={(e) => setYawDeg(Number(e.target.value))} />
            </label>
            <label style={{ display: 'grid', gap: 4 }}>
              <span>Camera Tilt ({tilt.toFixed(2)})</span>
              <input type="range" min={0.35} max={0.95} step={0.02} value={tilt} onChange={(e) => setTilt(Number(e.target.value))} />
            </label>
            <label style={{ display: 'grid', gap: 4 }}>
              <span>Extrusion ({heightScale.toFixed(1)}×)</span>
              <input type="range" min={0.6} max={1.6} step={0.1} value={heightScale} onChange={(e) => setHeightScale(Number(e.target.value))} />
            </label>
          </div>
        </div>

        {/* District Dossier Sidebar */}
        <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 14, alignContent: 'start' }}>
          <span className="ap-card-meta">{activeDossier.region} · {activeDossier.hq} HQ</span>
          <h2 style={{ margin: 0, fontSize: 26 }}>{activeDossier.name}</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--ap-ink-soft)', lineHeight: 1.6 }}>
            {activeDossier.present}
          </p>
          <div style={{ padding: 14, borderRadius: 12, border: '1px solid var(--ap-line)', fontSize: 13 }}>
            <strong>2047 Future Growth Thrust:</strong>
            <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{activeDossier.future}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--ap-line)' }}>
              <div style={{ fontSize: 11, color: 'var(--ap-muted)', fontWeight: 700 }}>ASSEMBLY SEATS</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{seatCounts[activeDossier.name] || '—'}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--ap-line)' }}>
              <div style={{ fontSize: 11, color: 'var(--ap-muted)', fontWeight: 700 }}>LIVE TEMP / AQI</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                {tempMap[activeDossier.name]?.temperatureC != null
                  ? `${Math.round(tempMap[activeDossier.name].temperatureC!)}°C`
                  : '—'}
                {tempMap[activeDossier.name]?.usAqi != null ? ` · ${tempMap[activeDossier.name].usAqi}` : ''}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/districts" className="ap-btn ap-btn-teal">
              Open Full District Dossier →
            </Link>
            <Link href="/weather" className="ap-btn">
              Check Climate Radar
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
