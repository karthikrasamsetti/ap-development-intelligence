'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS, type PartyCode } from '../../lib/apElectoral';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';
import { TOURISM_DESTINATIONS } from '../../lib/apTourism';

type RegionFilter = 'All' | 'Uttarandhra' | 'Godavari Delta' | 'Coastal Andhra' | 'Rayalaseema';
type BeltFilter = 'all' | 'coastal' | 'inland';
type FocusTab = 'all' | 'electoral' | 'climate' | 'economy';
type RankMetric = 'seats' | 'pins' | 'capex' | 'temp' | 'aqi';

type WeatherRow = {
  district: string;
  coastal: boolean;
  temperatureC: number | null;
  usAqi: number | null;
  windKmh: number | null;
  rainProbPct: number | null;
};

type ReservoirRow = {
  id: string;
  name: string;
  basin: string;
  district: string;
  capacityTmc: number;
  referenceFillPct: number;
  beneficiaryDistricts: string[];
  liveCatchment?: {
    rain3DayMm?: number | null;
    rainProbPct?: number | null;
  };
};

const COASTAL_SET = new Set([
  'Srikakulam',
  'Vizianagaram',
  'Visakhapatnam',
  'Anakapalli',
  'Kakinada',
  'Dr. B.R. Ambedkar Konaseema',
  'Krishna',
  'Bapatla',
  'Prakasam',
  'Sri Potti Sriramulu Nellore',
  'Tirupati',
]);

const CAPEX_INDEX: Record<string, number> = {
  Visakhapatnam: 98,
  Anakapalli: 94,
  Tirupati: 91,
  Guntur: 90,
  Kakinada: 89,
  'Sri Potti Sriramulu Nellore': 87,
  NTR: 86,
  Vizianagaram: 85,
  Polavaram: 84,
  Kurnool: 81,
  'YSR Kadapa': 79,
  Anantapur: 78,
  'East Godavari': 77,
};

const PARTY_COLORS: Record<PartyCode, string> = {
  TDP: '#f59e0b',
  JSP: '#ef4444',
  BJP: '#f97316',
  YSRCP: '#2563eb',
};

const GSDP_SERIES = [
  { yr: 2025, total: 0.21, services: 0.09, industry: 0.06, agri: 0.06, gw: 11 },
  { yr: 2030, total: 0.42, services: 0.20, industry: 0.13, agri: 0.09, gw: 24 },
  { yr: 2035, total: 0.78, services: 0.39, industry: 0.25, agri: 0.14, gw: 36 },
  { yr: 2040, total: 1.38, services: 0.72, industry: 0.46, agri: 0.20, gw: 45 },
  { yr: 2047, total: 2.40, services: 1.32, industry: 0.79, agri: 0.29, gw: 55 },
];

export default function AnalyticsDashboardPage() {
  const { selectedDistrict, setSelectedDistrict, allDistricts, showToast } = useDistrictFilter();
  const [region, setRegion] = useState<RegionFilter>('All');
  const [belt, setBelt] = useState<BeltFilter>('all');
  const [focusTab, setFocusTab] = useState<FocusTab>('all');
  const [rankMetric, setRankMetric] = useState<RankMetric>('seats');
  const [logScale, setLogScale] = useState(false);
  const [hoverParty, setHoverParty] = useState<PartyCode | null>(null);
  const [weatherRows, setWeatherRows] = useState<WeatherRow[]>([]);
  const [reservoirs, setReservoirs] = useState<ReservoirRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ap-weather?mode=grid')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled && Array.isArray(j?.items)) setWeatherRows(j.items);
      })
      .catch(() => {});

    fetch('/api/water-grid')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled && Array.isArray(j?.items)) setReservoirs(j.items);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const weatherByDist = useMemo(() => {
    const m: Record<string, WeatherRow> = {};
    for (const row of weatherRows) m[row.district] = row;
    return m;
  }, [weatherRows]);

  // Synchronized filtered district set
  const filteredDistricts = useMemo(() => {
    return DISTRICT_DOSSIERS.filter((d) => {
      if (selectedDistrict && d.name !== selectedDistrict) return false;
      if (region !== 'All' && d.region !== region) return false;
      if (belt === 'coastal' && !COASTAL_SET.has(d.name)) return false;
      if (belt === 'inland' && COASTAL_SET.has(d.name)) return false;
      return true;
    });
  }, [selectedDistrict, region, belt]);

  const activeDistNames = useMemo(() => new Set(filteredDistricts.map((d) => d.name)), [filteredDistricts]);

  // Filtered Assembly seats + Electoral Breakdown
  const filteredSeats = useMemo(
    () => ASSEMBLY_CONSTITUENCIES.filter((s) => activeDistNames.has(s.district)),
    [activeDistNames]
  );

  const partyBreakdown = useMemo(() => {
    const counts: Record<PartyCode, number> = { TDP: 0, JSP: 0, BJP: 0, YSRCP: 0 };
    const resCounts = { GEN: 0, SC: 0, ST: 0 };
    for (const s of filteredSeats) {
      counts[s.party] = (counts[s.party] || 0) + 1;
      resCounts[s.reservation] = (resCounts[s.reservation] || 0) + 1;
    }
    const total = Math.max(1, filteredSeats.length);
    const parties = (['TDP', 'JSP', 'BJP', 'YSRCP'] as PartyCode[]).map((p) => ({
      party: p,
      seats: counts[p],
      pct: Math.round((counts[p] / total) * 100),
      color: PARTY_COLORS[p],
    }));
    return { parties, total: filteredSeats.length, resCounts };
  }, [filteredSeats]);

  // Per-District Combined Matrix (for Leaderboard Bar + Heatmap Matrix)
  const districtRows = useMemo(() => {
    return filteredDistricts.map((d) => {
      const seats = ASSEMBLY_CONSTITUENCIES.filter((s) => s.district === d.name).length;
      const airports = SATELLITE_PINS.filter((p) => p.district === d.name && p.category === 'airport').length;
      const ports = SATELLITE_PINS.filter((p) => p.district === d.name && p.category === 'port').length;
      const tourism = TOURISM_DESTINATIONS.filter((t) => t.district === d.name).length;
      const future = FUTURE_AP_PROJECTS.filter((f) => f.districts.includes(d.name)).length;
      const pins = airports + ports;
      const capex = CAPEX_INDEX[d.name] || (COASTAL_SET.has(d.name) ? 74 : 66);
      const w = weatherByDist[d.name];
      return {
        district: d.name,
        region: d.region,
        coastal: COASTAL_SET.has(d.name),
        seats,
        airports,
        ports,
        pins,
        tourism,
        future,
        capex,
        temp: w?.temperatureC ?? null,
        aqi: w?.usAqi ?? null,
      };
    });
  }, [filteredDistricts, weatherByDist]);

  const rankedRows = useMemo(() => {
    const arr = [...districtRows];
    arr.sort((a, b) => {
      if (rankMetric === 'seats') return b.seats - a.seats;
      if (rankMetric === 'pins') return b.pins - a.pins || b.capex - a.capex;
      if (rankMetric === 'capex') return b.capex - a.capex;
      if (rankMetric === 'temp') return (b.temp ?? -99) - (a.temp ?? -99);
      return (a.aqi ?? 9999) - (b.aqi ?? 9999);
    });
    return arr.slice(0, 12);
  }, [districtRows, rankMetric]);

  const filteredReservoirs = useMemo(() => {
    return reservoirs.filter(
      (r) => activeDistNames.has(r.district) || r.beneficiaryDistricts.some((bd) => activeDistNames.has(bd))
    );
  }, [reservoirs, activeDistNames]);

  const filteredWeatherScatter = useMemo(() => {
    return weatherRows.filter((w) => activeDistNames.has(w.district) && w.temperatureC != null && w.usAqi != null);
  }, [weatherRows, activeDistNames]);

  // Top KPI Aggregates
  const kpiStats = useMemo(() => {
    const temps = districtRows.map((r) => r.temp).filter((t): t is number => t != null);
    const aqis = districtRows.map((r) => r.aqi).filter((a): a is number => a != null);
    const avgTemp = temps.length ? (temps.reduce((s, x) => s + x, 0) / temps.length).toFixed(1) : '—';
    const avgAqi = aqis.length ? Math.round(aqis.reduce((s, x) => s + x, 0) / aqis.length) : '—';
    const mpCount = LOK_SABHA_SEATS.filter((ls) => ls.districts.some((d) => activeDistNames.has(d))).length;
    const totalTmc = filteredReservoirs.reduce((s, r) => s + r.capacityTmc, 0).toFixed(1);
    return { avgTemp, avgAqi, mpCount, totalTmc };
  }, [districtRows, activeDistNames, filteredReservoirs]);

  function exportCsv() {
    const header = 'district,region,coastal,assembly_seats,airports,ports,tourism_hubs,future_projects,capex_index,temp_c,us_aqi\n';
    const body = districtRows
      .map(
        (r) =>
          `"${r.district}","${r.region}",${r.coastal},${r.seats},${r.airports},${r.ports},${r.tourism},${r.future},${r.capex},${r.temp ?? ''},${r.aqi ?? ''}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apdi-analytics-${selectedDistrict || region.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('✓ Exported filtered metrics CSV');
  }

  const spokenSummary = `Andhra Pradesh Analytics Hub summary for ${selectedDistrict || `${region} region`}: ${filteredDistricts.length} districts active, covering ${partyBreakdown.total} Assembly constituencies and ${kpiStats.mpCount} Lok Sabha seats. Live average temperature ${kpiStats.avgTemp} degrees Celsius and average AQI ${kpiStats.avgAqi}. Linked reservoir gross capacity totals ${kpiStats.totalTmc} TMC.`;

  // Donut Geometry Helpers
  const circumference = 2 * Math.PI * 56;
  const donutSegments = useMemo(() => {
    const tot = Math.max(1, partyBreakdown.total);
    return partyBreakdown.parties.map((p, idx) => {
      const len = (p.seats / tot) * circumference;
      const offset = partyBreakdown.parties
        .slice(0, idx)
        .reduce((sum, prev) => sum + (prev.seats / tot) * circumference, 0);
      return { ...p, len, offset };
    });
  }, [partyBreakdown, circumference]);

  const showElectoral = focusTab === 'all' || focusTab === 'electoral';
  const showClimate = focusTab === 'all' || focusTab === 'climate';
  const showEconomy = focusTab === 'all' || focusTab === 'economy';

  return (
    <main className="ap-portal">
      {/* Header Banner */}
      <section className="ap-sat-banner" style={{ marginBottom: 22 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Statutory Dataset" label="ECI 2024 & 28-District GeoJSON" href="/sources" />
            <SourceBadge tier="Live API" label="Open-Meteo Weather & Water Grid" href="/sources" />
            <SourceBadge tier="Illustrative Sim" label="2047 Macro Curve" href="/sources" />
          </div>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '6px 0 10px', color: '#fff' }}>
            AP Unified Multi-Chart Analytics Hub
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '76ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Explore 7 interactive visualizations spanning 2024 electoral seats, district rankings, live Temp vs AQI scatter, GSDP 2047 growth, reservoir capacities, and capability heatmaps — synchronized with your global district filter.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <AudioBriefButton label="Speak Executive Summary" text={spokenSummary} />
            <button type="button" onClick={exportCsv} className="ap-btn ap-btn-teal">
              ⬇ Export Filtered Metrics CSV
            </button>
          </div>
        </div>
      </section>

      {/* Synchronized Filter Bar */}
      <section className="ap-card" style={{ padding: 16, marginBottom: 22, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              aria-label="Synchronized Global District"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="ap-select"
            >
              <option value="">All 28 Districts</option>
              {allDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by AP Region"
              value={region}
              onChange={(e) => setRegion(e.target.value as RegionFilter)}
              className="ap-select"
            >
              <option value="All">All Regions</option>
              <option value="Uttarandhra">Uttarandhra</option>
              <option value="Godavari Delta">Godavari Delta</option>
              <option value="Coastal Andhra">Coastal Andhra</option>
              <option value="Rayalaseema">Rayalaseema</option>
            </select>

            <select
              aria-label="Filter by Belt"
              value={belt}
              onChange={(e) => setBelt(e.target.value as BeltFilter)}
              className="ap-select"
            >
              <option value="all">Coastal + Inland</option>
              <option value="coastal">Coastal Belt Only</option>
              <option value="inland">Inland / Rayalaseema Only</option>
            </select>

            {(selectedDistrict || region !== 'All' || belt !== 'all') && (
              <button
                type="button"
                className="ap-chip-btn"
                onClick={() => {
                  setSelectedDistrict('');
                  setRegion('All');
                  setBelt('all');
                }}
              >
                Reset All Filters ✕
              </button>
            )}
          </div>

          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {(
              [
                ['all', 'All 7 Charts'],
                ['electoral', 'Electoral & Ranks'],
                ['climate', 'Climate & Water'],
                ['economy', '2047 & Matrix'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`ap-tab-btn ${focusTab === k ? 'active' : ''}`}
                onClick={() => setFocusTab(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Chart 1: Dynamic KPI Bento Strip */}
      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Active District Scope</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={filteredDistricts.length} suffix=" Districts" />
          </div>
          <div className="ap-kpi-sub">{selectedDistrict ? `Locked to ${selectedDistrict}` : `${region} · Click any chart bar to focus`}</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">2024 Mandate Coverage</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={partyBreakdown.total} suffix=" MLAs" />
          </div>
          <div className="ap-kpi-sub">Across {kpiStats.mpCount} Lok Sabha Constituencies</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Live Weather Avg</div>
          <div className="ap-kpi-value">{kpiStats.avgTemp}°C</div>
          <div className="ap-kpi-sub">Mean US AQI: {kpiStats.avgAqi}</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Linked Basin Capacity</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={Number(kpiStats.totalTmc) || 0} decimals={1} suffix=" TMC" />
          </div>
          <div className="ap-kpi-sub">{filteredReservoirs.length} Major Dams / Barrages</div>
        </div>
      </section>

      {/* Row 1: Chart 2 (Electoral Donut) + Chart 3 (Horizontal Bar Leaderboard) */}
      {showElectoral && (
        <section className="ap-grid-2" style={{ marginBottom: 24 }}>
          {/* Chart 2: Donut Chart */}
          <article className="ap-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="ap-card-meta">CHART 02 · 2024 ASSEMBLY MANDATE DONUT</span>
              <Link href="/constituencies" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>
                175 Seats Table ↗
              </Link>
            </div>
            <h2 style={{ margin: '0 0 14px', fontSize: 21 }}>Coalition &amp; Party Share ({partyBreakdown.total} Seats)</h2>

            <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
              <svg viewBox="0 0 150 150" width="170" height="170" style={{ flexShrink: 0 }}>
                <circle cx="75" cy="75" r="56" fill="none" stroke="var(--ap-line)" strokeWidth="20" />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.party}
                    cx="75"
                    cy="75"
                    r="56"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoverParty === seg.party ? 24 : 20}
                    strokeDasharray={`${seg.len} ${circumference}`}
                    strokeDashoffset={-seg.offset}
                    transform="rotate(-90 75 75)"
                    style={{ cursor: 'pointer', transition: 'stroke-width 0.16s ease' }}
                    onMouseEnter={() => setHoverParty(seg.party)}
                    onMouseLeave={() => setHoverParty(null)}
                  />
                ))}
                <text x="75" y="72" textAnchor="middle" fill="var(--ap-ink)" fontSize="20" fontWeight="800">
                  {hoverParty
                    ? partyBreakdown.parties.find((p) => p.party === hoverParty)?.seats ?? 0
                    : partyBreakdown.total}
                </text>
                <text x="75" y="90" textAnchor="middle" fill="var(--ap-muted)" fontSize="10" fontWeight="700">
                  {hoverParty || 'TOTAL MLAS'}
                </text>
              </svg>

              <div style={{ flex: 1, minWidth: 180, display: 'grid', gap: 8 }}>
                {partyBreakdown.parties.map((p) => (
                  <div
                    key={p.party}
                    onMouseEnter={() => setHoverParty(p.party)}
                    onMouseLeave={() => setHoverParty(null)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--ap-line)',
                      background: hoverParty === p.party ? 'rgba(13,148,136,0.08)' : 'transparent',
                      fontSize: 13,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color }} />
                      {p.party}
                    </span>
                    <strong>
                      {p.seats} ({p.pct}%)
                    </strong>
                  </div>
                ))}

                {/* Reservation Category Breakdown Bar */}
                <div style={{ fontSize: 11.5, color: 'var(--ap-muted)', marginTop: 4 }}>
                  Category: GEN {partyBreakdown.resCounts.GEN} · SC {partyBreakdown.resCounts.SC} · ST {partyBreakdown.resCounts.ST}
                </div>
              </div>
            </div>
          </article>

          {/* Chart 3: Horizontal Ranking Bar Chart */}
          <article className="ap-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <span className="ap-card-meta">CHART 03 · 28-DISTRICT LEADERBOARD</span>
              <select
                aria-label="Choose Leaderboard Metric"
                value={rankMetric}
                onChange={(e) => setRankMetric(e.target.value as RankMetric)}
                className="ap-select"
                style={{ padding: '5px 10px', fontSize: 12 }}
              >
                <option value="seats">Assembly Seats (Count)</option>
                <option value="pins">Airports &amp; Seaports Pins</option>
                <option value="capex">Corridor Capex Index</option>
                <option value="temp">Live Temperature (°C)</option>
                <option value="aqi">Cleanest Air (Lowest AQI)</option>
              </select>
            </div>
            <h2 style={{ margin: '0 0 12px', fontSize: 21 }}>Top Ranked Districts (Click Bar to Sync)</h2>

            <div style={{ display: 'grid', gap: 7 }}>
              {rankedRows.map((row) => {
                const rawVal =
                  rankMetric === 'seats'
                    ? row.seats
                    : rankMetric === 'pins'
                      ? row.pins
                      : rankMetric === 'capex'
                        ? row.capex
                        : rankMetric === 'temp'
                          ? row.temp ?? 0
                          : row.aqi ?? 0;
                const maxScale =
                  rankMetric === 'seats'
                    ? 10
                    : rankMetric === 'pins'
                      ? 5
                      : rankMetric === 'capex'
                        ? 100
                        : rankMetric === 'temp'
                          ? 45
                          : 150;
                const widthPct = Math.max(8, Math.min(100, (rawVal / maxScale) * 100));
                const isSelected = row.district === selectedDistrict;

                return (
                  <button
                    key={row.district}
                    type="button"
                    onClick={() => setSelectedDistrict(isSelected ? '' : row.district)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '132px 1fr 48px',
                      alignItems: 'center',
                      gap: 10,
                      border: 0,
                      background: isSelected ? 'rgba(13,148,136,0.12)' : 'transparent',
                      padding: '4px 6px',
                      borderRadius: 8,
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: 'inherit',
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: isSelected ? 800 : 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {row.district}
                    </span>
                    <div style={{ height: 10, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${widthPct}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: isSelected
                            ? '#f59e0b'
                            : row.coastal
                              ? 'linear-gradient(90deg, #0d9488, #0284c7)'
                              : 'linear-gradient(90deg, #4f46e5, #0284c7)',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                      {rankMetric === 'temp' && row.temp != null
                        ? `${row.temp.toFixed(0)}°`
                        : rankMetric === 'aqi' && row.aqi != null
                          ? row.aqi
                          : rawVal}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {/* Row 2: Chart 4 (Temp vs AQI Scatter) + Chart 6 (Water Reservoirs Bar) */}
      {showClimate && (
        <section className="ap-grid-2" style={{ marginBottom: 24 }}>
          {/* Chart 4: Live Scatter Plot */}
          <article className="ap-card" style={{ padding: 22, background: '#04111c', color: '#e2e8f0', borderColor: 'rgba(94,234,212,0.28)' }}>
            <span className="ap-card-meta" style={{ color: '#5eead4' }}>CHART 04 · LIVE TEMP (°C) VS US AQI SCATTER</span>
            <h2 style={{ margin: '6px 0 10px', fontSize: 21, color: '#fff' }}>Climate &amp; Air Quality Quadrants</h2>
            <svg viewBox="0 0 460 260" style={{ width: '100%', height: 'auto', borderRadius: 12, background: '#020b14' }}>
              {/* Axes & Midpoint Quadrants */}
              <line x1="48" y1="22" x2="48" y2="220" stroke="rgba(148,163,184,0.35)" />
              <line x1="48" y1="220" x2="438" y2="220" stroke="rgba(148,163,184,0.35)" />
              <line x1="48" y1="120" x2="438" y2="120" stroke="rgba(94,234,212,0.16)" strokeDasharray="4 4" />
              <line x1="245" y1="22" x2="245" y2="220" stroke="rgba(94,234,212,0.16)" strokeDasharray="4 4" />

              <text x="56" y="34" fill="#94a3b8" fontSize="9.5">Higher AQI / Cooler</text>
              <text x="330" y="34" fill="#fca5a5" fontSize="9.5">Higher AQI / Warmer</text>
              <text x="56" y="210" fill="#5eead4" fontSize="9.5">Clean &amp; Mild</text>
              <text x="330" y="210" fill="#7dd3fc" fontSize="9.5">Clean &amp; Warm</text>
              <text x="240" y="248" textAnchor="middle" fill="#cbd5e1" fontSize="10">Temperature (18°C → 42°C)</text>
              <text x="16" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="10" transform="rotate(-90 16 122)">
                US AQI (0 → 160)
              </text>

              {filteredWeatherScatter.map((w) => {
                const temp = w.temperatureC || 28;
                const aqi = w.usAqi || 45;
                const cx = 48 + Math.max(0, Math.min(1, (temp - 18) / 24)) * 380;
                const cy = 220 - Math.max(0, Math.min(1, aqi / 160)) * 190;
                const active = w.district === selectedDistrict;
                return (
                  <g
                    key={w.district}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedDistrict(active ? '' : w.district)}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={active ? 8 : 5.5}
                      fill={active ? '#fde047' : w.coastal ? '#2dd4bf' : '#38bdf8'}
                      stroke="#020b14"
                      strokeWidth={1.4}
                    />
                    {(active || w.district === 'Visakhapatnam' || w.district === 'Guntur' || w.district === 'Tirupati') && (
                      <text x={cx + 8} y={cy + 3} fill="#fff" fontSize="9.5" fontWeight="700">
                        {w.district.split(' ').slice(-1)[0]}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
            <div style={{ display: 'flex', gap: 16, fontSize: 11.5, color: '#cbd5e1', marginTop: 8 }}>
              <span>● Teal: Coastal Belt</span>
              <span>● Sky: Inland / Rayalaseema</span>
              <span>● Gold: Selected ({selectedDistrict || 'None'})</span>
            </div>
          </article>

          {/* Chart 6: Grouped Storage + Catchment Rain Bar */}
          <article className="ap-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="ap-card-meta">CHART 06 · RESERVOIR CAPACITY &amp; RAINFALL</span>
              <Link href="/water-grid" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>
                Water Grid ↗
              </Link>
            </div>
            <h2 style={{ margin: '0 0 12px', fontSize: 21 }}>Basin Storage (TMC) &amp; 3-Day Rain</h2>

            <div style={{ display: 'grid', gap: 10 }}>
              {filteredReservoirs.slice(0, 6).map((res) => {
                const capPct = Math.max(6, Math.min(100, (res.capacityTmc / 312) * 100));
                const fillWidth = Math.max(4, (capPct * res.referenceFillPct) / 100);
                const rainMm = res.liveCatchment?.rain3DayMm;
                return (
                  <div key={res.id} style={{ display: 'grid', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <strong>{res.name.split('(')[0].trim()}</strong>
                      <span>
                        {res.capacityTmc} TMC · {res.referenceFillPct}% · ☂ {rainMm != null ? `${rainMm} mm` : '—'}
                      </span>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden', position: 'relative' }}>
                      <div style={{ width: `${capPct}%`, height: '100%', background: 'rgba(148,163,184,0.35)' }} />
                      <div
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: `${fillWidth}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #0d9488, #38bdf8)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </section>
      )}

      {/* Row 3: Chart 5 (2047 Sector Stacked Area/Line) + Chart 7 (28-District Matrix Heatmap) */}
      {showEconomy && (
        <section className="ap-grid-2">
          {/* Chart 5: 2047 GSDP & Clean Energy Trajectory */}
          <article className="ap-card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="ap-card-meta">CHART 05 · SWARNA ANDHRA 2047 GSDP MIX</span>
              <button type="button" className="ap-chip-btn" onClick={() => setLogScale((v) => !v)} style={{ padding: '4px 10px', fontSize: 11 }}>
                Scale: {logScale ? 'Logarithmic' : 'Linear'}
              </button>
            </div>
            <h2 style={{ margin: '0 0 12px', fontSize: 21 }}>Services/AI, Industry &amp; Agri ($ Trillion)</h2>

            <svg viewBox="0 0 480 230" style={{ width: '100%', height: 'auto', background: '#07141f', borderRadius: 12 }}>
              {[0.5, 1.0, 1.5, 2.0, 2.4].map((v) => {
                const norm = logScale ? Math.log10(1 + v * 4) / Math.log10(1 + 2.4 * 4) : v / 2.5;
                const y = 195 - norm * 165;
                return (
                  <g key={v}>
                    <line x1="42" y1={y} x2="450" y2={y} stroke="rgba(148,163,184,0.15)" strokeDasharray="3 3" />
                    <text x="36" y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="9.5">
                      ${v}T
                    </text>
                  </g>
                );
              })}

              {(['total', 'services', 'industry', 'agri'] as const).map((seriesKey, sIdx) => {
                const colors = ['#2dd4bf', '#38bdf8', '#f59e0b', '#a78bfa'];
                const pts = GSDP_SERIES.map((pt, idx) => {
                  const x = 60 + idx * 92;
                  const val = pt[seriesKey];
                  const norm = logScale ? Math.log10(1 + val * 4) / Math.log10(1 + 2.4 * 4) : val / 2.5;
                  const y = 195 - norm * 165;
                  return `${x},${y.toFixed(1)}`;
                }).join(' ');
                return (
                  <polyline
                    key={seriesKey}
                    points={pts}
                    fill="none"
                    stroke={colors[sIdx]}
                    strokeWidth={sIdx === 0 ? 3.2 : 2}
                    strokeLinecap="round"
                  />
                );
              })}

              {GSDP_SERIES.map((pt, idx) => (
                <text key={pt.yr} x={60 + idx * 92} y="216" textAnchor="middle" fill="#cbd5e1" fontSize="10.5">
                  {pt.yr}
                </text>
              ))}
            </svg>

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--ap-muted)', marginTop: 10 }}>
              <span style={{ color: '#0d9488', fontWeight: 700 }}>━ Total GSDP ($2.4T)</span>
              <span style={{ color: '#0284c7', fontWeight: 700 }}>━ Services &amp; AI</span>
              <span style={{ color: '#d97706', fontWeight: 700 }}>━ Industry &amp; Ports</span>
              <span style={{ color: '#7c3aed', fontWeight: 700 }}>━ Agri &amp; Allied</span>
            </div>
          </article>

          {/* Chart 7: Capability Heatmap Matrix */}
          <article className="ap-card" style={{ padding: 22 }}>
            <span className="ap-card-meta">CHART 07 · DISTRICT CAPABILITY MATRIX HEATMAP</span>
            <h2 style={{ margin: '6px 0 12px', fontSize: 21 }}>Pillars Across Active Districts</h2>
            <div style={{ maxHeight: 285, overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--ap-line)', color: 'var(--ap-muted)', fontSize: 11 }}>
                    <th style={{ padding: '6px 6px' }}>District</th>
                    <th style={{ padding: '6px 6px' }}>Seats</th>
                    <th style={{ padding: '6px 6px' }}>Air/Port</th>
                    <th style={{ padding: '6px 6px' }}>Tourism</th>
                    <th style={{ padding: '6px 6px' }}>Future 2047</th>
                  </tr>
                </thead>
                <tbody>
                  {districtRows.map((row) => {
                    const isSel = row.district === selectedDistrict;
                    const cellBg = (n: number) =>
                      n >= 3 ? 'rgba(13,148,136,0.28)' : n >= 1 ? 'rgba(13,148,136,0.12)' : 'transparent';
                    return (
                      <tr
                        key={row.district}
                        onClick={() => setSelectedDistrict(isSel ? '' : row.district)}
                        style={{
                          cursor: 'pointer',
                          borderBottom: '1px solid var(--ap-line)',
                          background: isSel ? 'rgba(245,158,11,0.12)' : 'transparent',
                        }}
                      >
                        <td style={{ padding: '6px', fontWeight: 700 }}>{row.district}</td>
                        <td style={{ padding: '6px', background: cellBg(Math.floor(row.seats / 3)) }}>{row.seats}</td>
                        <td style={{ padding: '6px', background: cellBg(row.pins) }}>{row.pins}</td>
                        <td style={{ padding: '6px', background: cellBg(row.tourism) }}>{row.tourism}</td>
                        <td style={{ padding: '6px', background: cellBg(row.future) }}>{row.future}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}
    </main>
  );
}
