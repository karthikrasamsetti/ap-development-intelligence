'use client';

import { useEffect, useMemo, useState } from 'react';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';

type Advisory = {
  level: string;
  tag: string;
  summary: string;
};

type GridDistrictWeather = {
  district: string;
  zone: string;
  coastal: boolean;
  lat: number;
  lon: number;
  temperatureC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  rainProbPct: number | null;
  condition: string;
  usAqi: number | null;
  aqiLabel: string;
  pm25: number | null;
  advisory: Advisory;
};

type SingleForecast = {
  district: string;
  zone: string;
  coastal: boolean;
  live: boolean;
  source?: string;
  cached?: boolean;
  temperatureC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  condition: string;
  usAqi: number | null;
  aqiLabel: string;
  pm25: number | null;
  pm10: number | null;
  daily: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
  } | null;
  advisory: Advisory;
  updatedAt: string;
};

type SortKey = 'temp' | 'aqi' | 'wind' | 'rain' | 'name';

function tempColor(t: number | null): string {
  if (t == null) return '#64748b';
  if (t >= 37) return '#f97316';
  if (t >= 31) return '#eab308';
  if (t >= 24) return '#2dd4bf';
  return '#38bdf8';
}

export default function WeatherRadarPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const focusDistrict = selectedDistrict || 'Visakhapatnam';

  const [grid, setGrid] = useState<GridDistrictWeather[]>([]);
  const [gridSource, setGridSource] = useState<string>('loading');
  const [gridUpdated, setGridUpdated] = useState<string>('');
  const [detail, setDetail] = useState<SingleForecast | null>(null);
  const [historyPts, setHistoryPts] = useState<Array<{ time: string; temperatureC: number | null }>>([]);
  const [historySource, setHistorySource] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('temp');
  const [zoneFilter, setZoneFilter] = useState<'all' | 'coastal' | 'inland'>('all');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ap-weather?mode=grid')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        setGrid(Array.isArray(json.items) ? json.items : []);
        setGridSource(`${json.source || 'api'}${json.cached ? ' · cached' : ' · live'}`);
        setGridUpdated(json.updatedAt || '');
      })
      .catch(() => {
        if (!cancelled) setGridSource('offline');
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/ap-weather?district=${encodeURIComponent(focusDistrict)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json) setDetail(json);
      })
      .catch(() => {});
    fetch(`/api/ap-weather?mode=history&district=${encodeURIComponent(focusDistrict)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json) {
          setHistoryPts(Array.isArray(json.points) ? json.points : []);
          setHistorySource(json.source || '');
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [focusDistrict, reloadTick]);

  const stats = useMemo(() => {
    const withTemp = grid.filter((x) => x.temperatureC != null);
    const withAqi = grid.filter((x) => x.usAqi != null);
    const avgTemp =
      withTemp.length > 0
        ? (withTemp.reduce((s, x) => s + (x.temperatureC || 0), 0) / withTemp.length).toFixed(1)
        : '—';
    const hottest = [...withTemp].sort((a, b) => (b.temperatureC || 0) - (a.temperatureC || 0))[0];
    const cleanest = [...withAqi].sort((a, b) => (a.usAqi || 999) - (b.usAqi || 999))[0];
    const windiest = [...grid]
      .filter((x) => x.windKmh != null)
      .sort((a, b) => (b.windKmh || 0) - (a.windKmh || 0))[0];
    const alerts = grid
      .map((row) => {
        const reasons: string[] = [];
        if (row.temperatureC != null && row.temperatureC >= 39) reasons.push(`Heat ${row.temperatureC}°C`);
        if (row.windKmh != null && row.windKmh >= 35) reasons.push(`Wind ${row.windKmh} km/h`);
        if (row.rainProbPct != null && row.rainProbPct >= 70) reasons.push(`Rain ${row.rainProbPct}%`);
        if (row.usAqi != null && row.usAqi >= 100) reasons.push(`AQI ${row.usAqi}`);
        if (reasons.length === 0 && row.advisory?.level === 'Alert') reasons.push(row.advisory.tag);
        return reasons.length ? { district: row.district, coastal: row.coastal, reasons } : null;
      })
      .filter((x): x is { district: string; coastal: boolean; reasons: string[] } => Boolean(x));
    return { avgTemp, hottest, cleanest, windiest, alerts };
  }, [grid]);

  const visibleRows = useMemo(() => {
    const filtered = grid.filter((row) => {
      if (zoneFilter === 'coastal') return row.coastal;
      if (zoneFilter === 'inland') return !row.coastal;
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.district.localeCompare(b.district);
      if (sortBy === 'temp') return (b.temperatureC ?? -99) - (a.temperatureC ?? -99);
      if (sortBy === 'aqi') return (a.usAqi ?? 9999) - (b.usAqi ?? 9999);
      if (sortBy === 'wind') return (b.windKmh ?? -99) - (a.windKmh ?? -99);
      return (b.rainProbPct ?? -99) - (a.rainProbPct ?? -99);
    });
  }, [grid, sortBy, zoneFilter]);

  const spokenBrief = useMemo(() => {
    if (!detail || !detail.live) return 'Andhra Pradesh weather radar is currently awaiting live telemetry.';
    return `Live climate briefing for ${detail.district} in ${detail.zone}: Temperature ${detail.temperatureC} degrees Celsius, ${detail.condition}, wind speed ${detail.windKmh} kilometers per hour, Air Quality Index ${detail.usAqi ?? 'unavailable'}. Advisory: ${detail.advisory.tag}. ${detail.advisory.summary}`;
  }, [detail]);

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
              LIVE 28-DISTRICT TELEMETRY · AQI · COASTAL WIND RADAR · {gridSource.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="ap-chip-btn"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(94,234,212,0.4)' }}
            >
              ↻ Refresh 28 Districts
            </button>
          </div>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            AP Climate, Weather &amp; Port Advisory Radar
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '72ch', margin: '0 0 14px', fontSize: 14.5 }}>
            Unified FastAPI + Open-Meteo telemetry grid spanning all 28 Andhra Pradesh districts, tracking Bay of Bengal coastal winds, reservoir inflow rain probabilities, heatwave indices, and urban air quality.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <AudioBriefButton label={`Listen ${focusDistrict} Brief`} text={spokenBrief} />
            <SourceBadge tier="Live API" label="Open-Meteo Forecast & US AQI" href="/sources" />
            {gridUpdated && (
              <span style={{ fontSize: 11.5, color: '#94a3b8', fontFamily: 'var(--ap-font-mono)' }}>
                Synced: {new Date(gridUpdated).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Statewide KPI Summary */}
      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">AP 28-District Avg Temp</div>
          <div className="ap-kpi-value">{stats.avgTemp}°C</div>
          <div className="ap-kpi-sub">
            {stats.hottest ? `Peak: ${stats.hottest.district} (${stats.hottest.temperatureC}°C)` : 'Awaiting batch scan'}
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Cleanest Air (US AQI)</div>
          <div className="ap-kpi-value">{stats.cleanest ? `${stats.cleanest.usAqi}` : '—'}</div>
          <div className="ap-kpi-sub">
            {stats.cleanest ? `${stats.cleanest.district} · ${stats.cleanest.aqiLabel}` : 'Loading air quality'}
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Peak Coastal / Valley Wind</div>
          <div className="ap-kpi-value">{stats.windiest ? `${stats.windiest.windKmh} km/h` : '—'}</div>
          <div className="ap-kpi-sub">
            {stats.windiest ? `${stats.windiest.district} (${stats.windiest.zone})` : 'Monitoring 974 km coast'}
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Focused District</div>
          <div className="ap-kpi-value" style={{ fontSize: 20 }}>{focusDistrict}</div>
          <div className="ap-kpi-sub">{detail ? `${detail.condition} · ${detail.advisory.tag}` : 'Select dot or row'}</div>
        </div>
      </section>

      {/* Live Heatwave / Coastal Wind / Heavy Rain Early-Warning Strip */}
      <section className="ap-card" style={{ padding: '14px 18px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="ap-card-meta">REAL-TIME SEVERITY ENGINE (HEATWAVE ≥39°C · GALE ≥35 KM/H · RAIN ≥70% · AQI ≥100)</span>
            <strong style={{ display: 'block', fontSize: 14, marginTop: 2 }}>
              {stats.alerts.length > 0
                ? `${stats.alerts.length} Active Weather / Air Quality Advisories Across AP`
                : '✓ Normal Conditions Across All 28 AP Districts Right Now'}
            </strong>
          </div>
          {stats.alerts.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {stats.alerts.slice(0, 8).map((al) => (
                <button
                  key={al.district}
                  type="button"
                  className={`ap-chip-btn ${focusDistrict === al.district ? 'primary' : ''}`}
                  style={{ fontSize: 11.5 }}
                  onClick={() => setSelectedDistrict(al.district)}
                >
                  ⚠ {al.district}: {al.reasons.join(' · ')}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Radar Map + Selected 5-Day Forecast */}
      <section className="ap-grid-2" style={{ marginBottom: 28 }}>
        <div className="ap-card" style={{ padding: 20, background: '#04111c', color: '#e2f5f3', borderColor: 'rgba(56,189,248,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="ap-eyebrow" style={{ color: '#5eead4' }}>SPATIAL WEATHER RADAR (ALL 28 HQS)</span>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>Click a district beacon to filter</span>
          </div>
          <svg viewBox="0 0 520 420" style={{ width: '100%', height: 'auto', borderRadius: 12, background: 'radial-gradient(circle at 74% 62%, rgba(13,148,136,0.22), #020b14 70%)' }}>
            {/* Lat/Lon Radar Grid */}
            {[80, 160, 240, 320, 400].map((x) => (
              <line key={`vx-${x}`} x1={x} y1={16} x2={x} y2={404} stroke="rgba(94,234,212,0.08)" />
            ))}
            {[70, 140, 210, 280, 350].map((y) => (
              <line key={`hy-${y}`} x1={16} y1={y} x2={504} y2={y} stroke="rgba(94,234,212,0.08)" />
            ))}
            {/* Bay of Bengal Sea Label */}
            <text x="415" y="340" fill="rgba(125,211,252,0.45)" fontSize="11" fontWeight="700" letterSpacing="2">
              BAY OF BENGAL
            </text>

            {grid.map((row) => {
              // Map AP lon ~ [76.7..84.8], lat ~ [12.9..19.1]
              const x = 35 + ((row.lon - 76.7) / (84.8 - 76.7)) * 440;
              const y = 390 - ((row.lat - 12.9) / (19.1 - 12.9)) * 355;
              const active = row.district === focusDistrict;
              const color = tempColor(row.temperatureC);
              return (
                <g
                  key={row.district}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedDistrict(row.district)}
                >
                  <circle cx={x} cy={y} r={active ? 16 : 10} fill={color} fillOpacity={active ? 0.35 : 0.16} />
                  <circle
                    cx={x}
                    cy={y}
                    r={active ? 6.5 : 4.5}
                    fill={color}
                    stroke={active ? '#ffffff' : '#020b14'}
                    strokeWidth={active ? 2 : 1}
                  />
                  {(active || row.coastal || row.district === 'Guntur' || row.district === 'Anantapur' || row.district === 'Kurnool') && (
                    <text
                      x={x + 8}
                      y={y + 3}
                      fill={active ? '#ffffff' : '#cbd5e1'}
                      fontSize={active ? 10.5 : 9}
                      fontWeight={active ? 800 : 600}
                    >
                      {row.district.split(' ').slice(-1)[0]} {row.temperatureC != null ? `${Math.round(row.temperatureC)}°` : ''}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected District 5-Day Forecast & Advisory */}
        <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 14, alignContent: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div>
              <span className="ap-card-meta">{detail?.zone || 'Andhra Pradesh'} · {detail?.coastal ? 'Coastal Corridor' : 'Inland Basin'}</span>
              <h2 style={{ margin: '4px 0 0', fontSize: 24 }}>{focusDistrict} Weather Dossier</h2>
            </div>
            <span className="ap-chip-pill">{detail?.advisory.tag || 'Telemetry'}</span>
          </div>

          {detail && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)' }}>
                  <div style={{ fontSize: 11, color: 'var(--ap-muted)', fontWeight: 700 }}>TEMP</div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{detail.temperatureC ?? '—'}°C</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)' }}>
                  <div style={{ fontSize: 11, color: 'var(--ap-muted)', fontWeight: 700 }}>HUMIDITY</div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{detail.humidityPct ?? '—'}%</div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)' }}>
                  <div style={{ fontSize: 11, color: 'var(--ap-muted)', fontWeight: 700 }}>WIND</div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{detail.windKmh ?? '—'} <small style={{ fontSize: 11 }}>km/h</small></div>
                </div>
                <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)' }}>
                  <div style={{ fontSize: 11, color: 'var(--ap-muted)', fontWeight: 700 }}>US AQI</div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{detail.usAqi ?? '—'}</div>
                </div>
              </div>

              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: detail.advisory.level === 'Alert' ? 'rgba(239,68,68,0.12)' : 'rgba(13,148,136,0.1)',
                  border: '1px solid var(--ap-line-strong)',
                  fontSize: 13.5,
                  lineHeight: 1.55,
                }}
              >
                <strong style={{ display: 'block', marginBottom: 4 }}>
                  ⚠ {detail.advisory.tag} ({detail.advisory.level})
                </strong>
                {detail.advisory.summary}
                {detail.pm25 != null && (
                  <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--ap-muted)' }}>
                    Particulates: PM2.5 = {detail.pm25} µg/m³ · PM10 = {detail.pm10 ?? '—'} µg/m³ · Engine: {detail.source || 'api'}
                  </div>
                )}
              </div>

              {detail.daily?.time && (
                <div>
                  <strong style={{ fontSize: 12, color: 'var(--ap-muted)', letterSpacing: '0.06em' }}>5-DAY DISTRICT OUTLOOK</strong>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8, marginTop: 8 }}>
                    {detail.daily.time.slice(0, 5).map((dayStr, i) => (
                      <div key={dayStr} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--ap-line)', textAlign: 'center', fontSize: 12 }}>
                        <div style={{ fontWeight: 700 }}>
                          {new Date(dayStr).toLocaleDateString('en-IN', { weekday: 'short' })}
                        </div>
                        <div style={{ margin: '6px 0', fontWeight: 800 }}>
                          {Math.round(detail.daily?.temperature_2m_max?.[i] ?? 0)}° / {Math.round(detail.daily?.temperature_2m_min?.[i] ?? 0)}°
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--ap-teal-dark)' }}>
                          ☂ {detail.daily?.precipitation_probability_max?.[i] ?? 0}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {historyPts.filter((p) => p.temperatureC != null).length > 1 && (() => {
                const valid = historyPts.filter((p) => p.temperatureC != null) as Array<{ time: string; temperatureC: number }>;
                const minT = Math.min(...valid.map((p) => p.temperatureC));
                const maxT = Math.max(...valid.map((p) => p.temperatureC));
                const span = Math.max(1, maxT - minT);
                const pts = valid
                  .map((p, idx) => {
                    const x = 10 + (idx / Math.max(1, valid.length - 1)) * 340;
                    const y = 62 - ((p.temperatureC - minT) / span) * 46;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 6 }}>
                      <strong style={{ color: 'var(--ap-muted)' }}>24H TEMPERATURE SPARKLINE ({historySource || 'history'})</strong>
                      <span style={{ fontWeight: 700 }}>{minT.toFixed(1)}°C – {maxT.toFixed(1)}°C</span>
                    </div>
                    <svg viewBox="0 0 360 72" style={{ width: '100%', height: 64 }}>
                      <polyline points={pts} fill="none" stroke="var(--ap-teal)" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </section>

      {/* Sortable 28-District Grid */}
      <section className="ap-card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <span className="ap-card-meta">ALL 28 ANDHRA PRADESH DISTRICTS</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 22 }}>Live Telemetry &amp; Advisory Matrix</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['all', 'coastal', 'inland'] as const).map((z) => (
              <button
                key={z}
                type="button"
                className={`ap-chip-btn ${zoneFilter === z ? 'primary' : ''}`}
                onClick={() => setZoneFilter(z)}
              >
                {z === 'all' ? 'All 28' : z === 'coastal' ? 'Coastal Belt' : 'Inland / Rayalaseema'}
              </button>
            ))}
            <select
              aria-label="Sort 28 districts weather"
              className="ap-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              style={{ padding: '6px 10px', fontSize: 12 }}
            >
              <option value="temp">Sort: Warmest Temp</option>
              <option value="aqi">Sort: Cleanest AQI</option>
              <option value="wind">Sort: Highest Wind</option>
              <option value="rain">Sort: Rain Probability</option>
              <option value="name">Sort: District A–Z</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--ap-line)', color: 'var(--ap-muted)', fontSize: 11.5 }}>
                <th style={{ padding: '10px 8px' }}>District</th>
                <th style={{ padding: '10px 8px' }}>Zone</th>
                <th style={{ padding: '10px 8px' }}>Temp</th>
                <th style={{ padding: '10px 8px' }}>Humidity</th>
                <th style={{ padding: '10px 8px' }}>Wind</th>
                <th style={{ padding: '10px 8px' }}>Rain %</th>
                <th style={{ padding: '10px 8px' }}>US AQI</th>
                <th style={{ padding: '10px 8px' }}>Advisory</th>
              </tr>
            </thead>
            <tbody>
              {grid.length === 0 ? (
                [1, 2, 3, 4, 5].map((n) => (
                  <tr key={`sk-${n}`}>
                    <td colSpan={8} style={{ padding: '8px 4px' }}>
                      <div className="ap-skeleton" style={{ height: 34 }} />
                    </td>
                  </tr>
                ))
              ) : (
                visibleRows.map((row) => {
                  const isSelected = row.district === focusDistrict;
                  return (
                    <tr
                      key={row.district}
                      onClick={() => setSelectedDistrict(row.district)}
                      style={{
                        cursor: 'pointer',
                        borderBottom: '1px solid var(--ap-line)',
                        background: isSelected ? 'rgba(13, 148, 136, 0.12)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        {row.district} {row.coastal ? '🌊' : ''}
                      </td>
                      <td style={{ padding: '10px 8px', color: 'var(--ap-muted)' }}>{row.zone}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                        {row.temperatureC != null ? `${row.temperatureC}°C` : '—'}
                      </td>
                      <td style={{ padding: '10px 8px' }}>{row.humidityPct != null ? `${row.humidityPct}%` : '—'}</td>
                      <td style={{ padding: '10px 8px' }}>{row.windKmh != null ? `${row.windKmh} km/h` : '—'}</td>
                      <td style={{ padding: '10px 8px' }}>{row.rainProbPct != null ? `${row.rainProbPct}%` : '—'}</td>
                      <td style={{ padding: '10px 8px' }}>
                        {row.usAqi != null ? `${row.usAqi} (${row.aqiLabel})` : '—'}
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span className="ap-chip-pill">{row.advisory.tag}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
