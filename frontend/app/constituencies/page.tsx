'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import {
  AP_POPULATION_SUMMARY,
  DELIMITATION_PRESETS,
  allocateDelimitationPackage,
  type DelimitationModel,
} from '../../lib/apDemographics';
import {
  AP_ELECTORAL_SUMMARY,
  ASSEMBLY_CONSTITUENCIES,
  LOK_SABHA_SEATS,
  type PartyCode,
  type ReservationType,
} from '../../lib/apElectoral';
import { downloadInfographicPng } from '../../lib/apExportCard';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';

const PARTY_COLORS: Record<PartyCode, { bg: string; fg: string; border: string }> = {
  TDP: { bg: '#fef3c7', fg: '#92400e', border: '#fcd34d' },
  JSP: { bg: '#fee2e2', fg: '#991b1b', border: '#fca5a5' },
  BJP: { bg: '#ffedd5', fg: '#9a3412', border: '#fdba74' },
  YSRCP: { bg: '#dbeafe', fg: '#1e40af', border: '#93c5fd' },
};

type RegKey = 'Uttarandhra' | 'Godavari Delta' | 'Coastal Andhra' | 'Rayalaseema';

export default function ConstituenciesPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [party, setParty] = useState<'ALL' | PartyCode>('ALL');
  const [reservation, setReservation] = useState<'ALL' | ReservationType>('ALL');
  const [lokSabha, setLokSabha] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'assembly' | 'loksabha' | 'swing' | 'delimitation'>('assembly');

  // 2029 Swing Sandbox State
  const [swings, setSwings] = useState<Record<RegKey, number>>({
    Uttarandhra: 0,
    'Godavari Delta': 0,
    'Coastal Andhra': 0,
    Rayalaseema: 0,
  });

  // Delimitation Predictor State (50% Expansion Default: 263 MLA / 38 MP)
  const [delimModel, setDelimModel] = useState<DelimitationModel>('expansion-50');
  const [targetMlas, setTargetMlas] = useState(263);
  const [targetMps, setTargetMps] = useState(38);

  const q = query.trim().toLowerCase();

  const filteredLokSabha = useMemo(
    () =>
      LOK_SABHA_SEATS.filter((seat) => {
        if (selectedDistrict && !seat.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())) {
          return false;
        }
        if (party !== 'ALL' && seat.party !== party) return false;
        if (reservation !== 'ALL' && seat.reservation !== reservation) return false;
        if (q && ![seat.name, seat.winner, seat.party, ...seat.districts].join(' ').toLowerCase().includes(q)) {
          return false;
        }
        return true;
      }),
    [selectedDistrict, party, reservation, q]
  );

  const filteredAssembly = useMemo(
    () =>
      ASSEMBLY_CONSTITUENCIES.filter((c) => {
        if (selectedDistrict && c.district.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
        if (lokSabha !== 'ALL' && c.lokSabha !== lokSabha) return false;
        if (party !== 'ALL' && c.party !== party) return false;
        if (reservation !== 'ALL' && c.reservation !== reservation) return false;
        if (q && ![c.name, c.district, c.lokSabha, c.winner, c.party].join(' ').toLowerCase().includes(q)) {
          return false;
        }
        return true;
      }),
    [selectedDistrict, lokSabha, party, reservation, q]
  );

  const districtPartySummary = useMemo(() => {
    const counts: Record<PartyCode, number> = { TDP: 0, JSP: 0, BJP: 0, YSRCP: 0 };
    for (const c of filteredAssembly) counts[c.party] += 1;
    return counts;
  }, [filteredAssembly]);

  const districtRegionMap = useMemo(() => {
    const m: Record<string, RegKey> = {};
    for (const d of DISTRICT_DOSSIERS) m[d.name] = d.region;
    return m;
  }, []);

  const swingResult = useMemo(() => {
    const regionBreakdown: Record<RegKey, { total: number; nda: number; ysrcp: number }> = {
      Uttarandhra: { total: 0, nda: 0, ysrcp: 0 },
      'Godavari Delta': { total: 0, nda: 0, ysrcp: 0 },
      'Coastal Andhra': { total: 0, nda: 0, ysrcp: 0 },
      Rayalaseema: { total: 0, nda: 0, ysrcp: 0 },
    };
    let ndaSeats = 0;
    let ysrcpSeats = 0;
    for (const seat of ASSEMBLY_CONSTITUENCIES) {
      const reg = districtRegionMap[seat.district] || 'Coastal Andhra';
      regionBreakdown[reg].total += 1;
      const swing = swings[reg] || 0;
      const seatIndex = (seat.name.charCodeAt(0) + seat.district.length) % 14;
      let winsNda = seat.alliance === 'NDA';
      if (swing < -4 && winsNda && seatIndex < Math.abs(swing) * 0.72) winsNda = false;
      if (swing > 4 && !winsNda && seatIndex < swing * 0.75) winsNda = true;
      if (winsNda) {
        ndaSeats += 1;
        regionBreakdown[reg].nda += 1;
      } else {
        ysrcpSeats += 1;
        regionBreakdown[reg].ysrcp += 1;
      }
    }
    const projectedMp = Math.max(1, Math.min(25, Math.round((ndaSeats / 175) * 25)));
    return { ndaSeats, ysrcpSeats, projectedMp, regionBreakdown };
  }, [swings, districtRegionMap]);

  const delimPackage = useMemo(
    () => allocateDelimitationPackage(delimModel, targetMlas, targetMps),
    [delimModel, targetMlas, targetMps]
  );

  const delimitationRows = useMemo(() => {
    if (!selectedDistrict) return delimPackage.rows;
    return delimPackage.rows.filter((r) => r.district.toLowerCase() === selectedDistrict.toLowerCase());
  }, [delimPackage, selectedDistrict]);

  const regionalDelimTotals = useMemo(() => {
    const map: Record<RegKey, { currentMla: number; projectedMla: number; projectedMp: number }> = {
      Uttarandhra: { currentMla: 0, projectedMla: 0, projectedMp: 0 },
      'Godavari Delta': { currentMla: 0, projectedMla: 0, projectedMp: 0 },
      'Coastal Andhra': { currentMla: 0, projectedMla: 0, projectedMp: 0 },
      Rayalaseema: { currentMla: 0, projectedMla: 0, projectedMp: 0 },
    };
    for (const r of delimPackage.rows) {
      map[r.region].currentMla += r.currentMlaSeats;
      map[r.region].projectedMla += r.projectedMlaSeats;
      map[r.region].projectedMp += r.projectedMpShare;
    }
    return map;
  }, [delimPackage]);

  function exportDelimitationCsv() {
    const headers = ['District', 'Region', 'Pop_2011_Lakh', 'Pop_2026_Lakh', 'Current_MLA', 'Projected_MLA', 'MLA_Delta', 'Current_MP_Est', 'Projected_MP_Est', 'Women_33_MLA', 'People_Per_MLA_2011L'];
    const lines = [
      headers.join(','),
      ...delimPackage.rows.map((r) =>
        [
          `"${r.district}"`,
          `"${r.region}"`,
          r.pop2011Lakh.toFixed(2),
          r.popNowLakh.toFixed(2),
          r.currentMlaSeats,
          r.projectedMlaSeats,
          r.mlaDelta,
          r.currentMpShare,
          r.projectedMpShare,
          r.womenReserved33Mla,
          r.peoplePerMla2011Lakh,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ap-delimitation-${targetMlas}mla-${targetMps}mp.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="ap-portal">
      {/* Satellite-themed Electoral Hero */}
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            25 LOK SABHA · 175 ASSEMBLY CONSTITUENCIES · 2024 MANDATE
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3.2rem)', margin: '10px 0 12px', color: '#fff' }}>
            Constituency &amp; Electoral Intelligence
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '70ch', lineHeight: 1.65, margin: '0 0 18px', fontSize: 14.5 }}>
            Explore all <strong>175 Andhra Pradesh Legislative Assembly</strong> segments and{' '}
            <strong>25 Lok Sabha Parliamentary</strong> constituencies mapped across all 28 districts—with reservation
            categories (GEN / SC / ST), 2024 winning representatives, and coalition totals.
          </p>

          <div className="ap-hero-actions">
            <Link
              href={`/ai-agents?q=${encodeURIComponent(
                selectedDistrict
                  ? `Electoral profile, assembly constituencies, and development projects in ${selectedDistrict} district`
                  : 'Andhra Pradesh 2024 election mandate, 175 assembly seats and 25 Lok Sabha constituencies'
              )}`}
              className="ap-btn ap-btn-teal"
            >
              ✦ Ask AI Electoral Analyst
            </Link>
            <Link href="/districts" className="ap-btn">
              28 District Dossiers ↗
            </Link>
            <Link href="/ap-map" className="ap-btn">
              Satellite District Map ↗
            </Link>
          </div>
        </div>
      </section>

      {/* State Electoral KPIs */}
      <section className="ap-kpi-strip" aria-label="2024 Election Mandate Summary">
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">AP Assembly (175 Seats)</div>
          <div className="ap-kpi-value">NDA 164 · YSRCP 11</div>
          <div className="ap-kpi-sub">TDP 135 · JSP 21 · BJP 8 · Majority 88</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Lok Sabha (25 Seats)</div>
          <div className="ap-kpi-value">NDA 21 · YSRCP 4</div>
          <div className="ap-kpi-sub">TDP 16 · BJP 3 · JSP 2 · YSRCP 4</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">State Executive Leadership</div>
          <div className="ap-kpi-value" style={{ fontSize: 17 }}>
            {AP_ELECTORAL_SUMMARY.chiefMinister.name} (CM)
          </div>
          <div className="ap-kpi-sub">Dy CM: {AP_ELECTORAL_SUMMARY.deputyChiefMinister.name} (Pithapuram)</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Upper Chambers</div>
          <div className="ap-kpi-value" style={{ fontSize: 18 }}>
            11 RS · 58 MLC
          </div>
          <div className="ap-kpi-sub">Polled {AP_ELECTORAL_SUMMARY.pollingDate} · Declared {AP_ELECTORAL_SUMMARY.resultDate}</div>
        </div>
      </section>

      {/* Seat Share Bar */}
      <section
        className="ap-card"
        style={{
          padding: 20,
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          <strong style={{ fontSize: 14 }}>
            {selectedDistrict ? `${selectedDistrict} District — Assembly Seat Breakdown` : 'Statewide Assembly Seat Share (175 Seats)'}
          </strong>
          <span style={{ fontSize: 12, color: '#64748b', fontFamily: 'var(--ap-font-mono)' }}>
            Showing {filteredAssembly.length} Assembly · {filteredLokSabha.length} Lok Sabha
          </span>
        </div>
        <div style={{ display: 'flex', height: 14, borderRadius: 999, overflow: 'hidden', background: '#e2e8f0' }}>
          {(['TDP', 'JSP', 'BJP', 'YSRCP'] as const).map((p) => {
            const count = districtPartySummary[p];
            const total = Math.max(1, filteredAssembly.length);
            const pct = (count / total) * 100;
            if (!count) return null;
            const color = AP_ELECTORAL_SUMMARY.assembly.parties.find((x) => x.party === p)?.color || '#64748b';
            return <div key={p} style={{ width: `${pct}%`, background: color }} title={`${p}: ${count} seats`} />;
          })}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 10, fontSize: 12 }}>
          {(['TDP', 'JSP', 'BJP', 'YSRCP'] as const).map((p) => (
            <span key={p} style={{ fontWeight: 700, color: PARTY_COLORS[p].fg }}>
              {p}: {districtPartySummary[p]}
            </span>
          ))}
        </div>
      </section>

      {/* Controls & Filters */}
      <section
        className="ap-card"
        style={{
          padding: 18,
          marginBottom: 22,
          display: 'grid',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`ap-tab-btn ${view === 'assembly' ? 'active' : ''}`}
              onClick={() => setView('assembly')}
            >
              175 Assembly Segments ({filteredAssembly.length})
            </button>
            <button
              type="button"
              className={`ap-tab-btn ${view === 'loksabha' ? 'active' : ''}`}
              onClick={() => setView('loksabha')}
            >
              25 Lok Sabha Seats ({filteredLokSabha.length})
            </button>
            <button
              type="button"
              className={`ap-tab-btn ${view === 'swing' ? 'active' : ''}`}
              onClick={() => setView('swing')}
            >
              2029 Swing Simulator
            </button>
            <button
              type="button"
              className={`ap-tab-btn ${view === 'delimitation' ? 'active' : ''}`}
              onClick={() => setView('delimitation')}
            >
              50% Delimitation (263 MLA / 38 MP)
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            aria-label="Filter by District"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="ap-select"
          >
            <option value="">All 28 Districts</option>
            {DISTRICT_DOSSIERS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          {view === 'assembly' && (
            <select
              aria-label="Filter by Lok Sabha Constituency"
              value={lokSabha}
              onChange={(e) => setLokSabha(e.target.value)}
              className="ap-select"
            >
              <option value="ALL">All 25 Lok Sabha Seats</option>
              {LOK_SABHA_SEATS.map((ls) => (
                <option key={ls.name} value={ls.name}>
                  {ls.name} ({ls.reservation})
                </option>
              ))}
            </select>
          )}

          <select aria-label="Filter by Party" value={party} onChange={(e) => setParty(e.target.value as 'ALL' | PartyCode)} className="ap-select">
            <option value="ALL">All Parties</option>
            <option value="TDP">TDP</option>
            <option value="JSP">JSP</option>
            <option value="BJP">BJP</option>
            <option value="YSRCP">YSRCP</option>
          </select>

          <select
            aria-label="Filter by Reservation"
            value={reservation}
            onChange={(e) => setReservation(e.target.value as 'ALL' | ReservationType)}
            className="ap-select"
          >
            <option value="ALL">All Categories (GEN/SC/ST)</option>
            <option value="GEN">General (GEN)</option>
            <option value="SC">Scheduled Caste (SC)</option>
            <option value="ST">Scheduled Tribe (ST)</option>
          </select>

          <input
            aria-label="Search constituency or winner"
            placeholder="Search constituency, MLA/MP, district..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="ap-input"
            style={{ flex: '1 1 220px' }}
          />
        </div>
      </section>

      {/* Assembly / Lok Sabha / Swing / Delimitation Views */}
      {view === 'assembly' && (
        <div className="ap-grid-3">
          {filteredAssembly.map((c) => {
            const pStyle = PARTY_COLORS[c.party];
            return (
              <article className="ap-card" key={`${c.district}-${c.name}`} style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="ap-card-meta">
                    {c.district} · LS: {c.lokSabha}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: pStyle.bg,
                      color: pStyle.fg,
                      border: `1px solid ${pStyle.border}`,
                    }}
                  >
                    {c.party}
                  </span>
                </div>
                <h3 style={{ margin: '8px 0 4px', fontSize: 18 }}>
                  {c.name}{' '}
                  {c.reservation !== 'GEN' && (
                    <span style={{ fontSize: 11, fontFamily: 'var(--ap-font-mono)', color: 'var(--ap-teal-dark)' }}>
                      ({c.reservation})
                    </span>
                  )}
                </h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)' }}>
                  <strong>2024 MLA:</strong> {c.winner}
                </p>
                {c.note && <p style={{ margin: '6px 0 0', fontSize: 11.5, color: 'var(--ap-teal-dark)', fontWeight: 700 }}>{c.note}</p>}
                <div className="ap-card-foot" style={{ marginTop: 12 }}>
                  <span>Alliance: {c.alliance}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDistrict(c.district)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: 'var(--ap-teal-dark)',
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    Filter {c.district} →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {view === 'loksabha' && (
        <div className="ap-grid-3">
          {filteredLokSabha.map((ls) => {
            const pStyle = PARTY_COLORS[ls.party];
            return (
              <article className="ap-card" key={ls.no} style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="ap-card-meta" style={{ fontFamily: 'var(--ap-font-mono)' }}>
                    PARLIAMENT #{ls.no} · {ls.reservation}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: pStyle.bg,
                      color: pStyle.fg,
                      border: `1px solid ${pStyle.border}`,
                    }}
                  >
                    {ls.party} ({ls.alliance})
                  </span>
                </div>
                <h3 style={{ margin: '8px 0 4px', fontSize: 19 }}>{ls.name} Lok Sabha</h3>
                <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--ap-ink-soft)' }}>
                  <strong>2024 MP:</strong> {ls.winner}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--ap-muted)' }}>Districts: {ls.districts.join(', ')}</p>
              </article>
            );
          })}
        </div>
      )}

      {view === 'swing' && (
        <section style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <SourceBadge tier="Illustrative Sim" label="2024 Mandate + Regional Vote Swing Sandbox" href="/sources" />
          </div>
          <div className="ap-kpi-strip" style={{ marginBottom: 0 }}>
            <div className="ap-kpi-card highlight">
              <div className="ap-kpi-label">Projected NDA Coalition</div>
              <div className="ap-kpi-value">
                <AnimatedNumber value={swingResult.ndaSeats} suffix=" / 175" />
              </div>
              <div className="ap-kpi-sub">Majority threshold: 88 seats</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Projected Opposition (YSRCP)</div>
              <div className="ap-kpi-value">
                <AnimatedNumber value={swingResult.ysrcpSeats} suffix=" / 175" />
              </div>
              <div className="ap-kpi-sub">2024 Baseline was 11 MLAs</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Implied Lok Sabha Share</div>
              <div className="ap-kpi-value">
                {swingResult.projectedMp} / 25 MPs
              </div>
              <div className="ap-kpi-sub">NDA estimated Parliamentary haul</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Scenario Controls</div>
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="ap-btn"
                  onClick={() =>
                    setSwings({ Uttarandhra: 0, 'Godavari Delta': 0, 'Coastal Andhra': 0, Rayalaseema: 0 })
                  }
                >
                  Reset to 2024 Mandate ↺
                </button>
              </div>
            </div>
          </div>

          <div className="ap-grid-2">
            <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
              <span className="ap-card-meta">REGIONAL VOTE-SHARE SWING (% TOWARD / AGAINST NDA)</span>
              {(['Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema'] as RegKey[]).map((reg) => (
                <label key={reg} style={{ display: 'grid', gap: 5, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{reg} Swing</strong>
                    <span>{swings[reg] >= 0 ? `+${swings[reg]}% NDA` : `${swings[reg]}% Opp`}</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={1}
                    value={swings[reg]}
                    onChange={(e) => setSwings((p) => ({ ...p, [reg]: Number(e.target.value) }))}
                  />
                </label>
              ))}
            </div>

            <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 12, alignContent: 'start' }}>
              <span className="ap-card-meta">PROJECTED REGIONAL SEATS</span>
              <h3 style={{ margin: 0 }}>Belt Breakdown</h3>
              {(['Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema'] as RegKey[]).map((reg) => {
                const st = swingResult.regionBreakdown[reg];
                return (
                  <div key={reg} style={{ display: 'grid', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <strong>{reg} ({st.total} MLAs)</strong>
                      <span>NDA {st.nda} · YSRCP {st.ysrcp}</span>
                    </div>
                    <div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: '#2563eb' }}>
                      <div style={{ width: `${(st.nda / Math.max(1, st.total)) * 100}%`, background: '#f59e0b' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {view === 'delimitation' && (
        <section style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <SourceBadge tier="Statutory Dataset" label="2011 Census Residuary AP (4.958 Cr) · Current 175 MLA / 25 MP" href="/sources" />
              <SourceBadge tier="Illustrative Sim" label="50% National Delimitation Model (263 MLA / 38 MP) & Sec. 26 (225)" href="/sources" />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="ap-chip-btn"
                onClick={() =>
                  downloadInfographicPng({
                    filename: `ap-delimitation-${targetMlas}mla-${targetMps}mp-card.png`,
                    eyebrow: `AP DELIMITATION SIMULATOR · ${delimModel.toUpperCase()}`,
                    title: `175 → ${targetMlas} MLAs · 25 → ${targetMps} MPs`,
                    subtitle: `${selectedDistrict || 'All 28 Districts'} · Majority ${delimPackage.summary.majorityMlas} · National LS ~${delimPackage.summary.nationalLsSharePct}%`,
                    metrics: [
                      { label: 'Assembly MLAs', value: `175 → ${targetMlas} (+${delimPackage.summary.netMlaAdded})` },
                      { label: 'Lok Sabha MPs', value: `25 → ${targetMps} (+${delimPackage.summary.netMpAdded})` },
                      { label: 'Women 33% Est.', value: `${delimPackage.summary.womenMlas33} MLA / ${delimPackage.summary.womenMps33} MP` },
                      { label: 'SC / ST Est.', value: `SC ~${delimPackage.summary.scEstimatedMlas} · ST ~${delimPackage.summary.stEstimatedMlas}` },
                      { label: 'People / MLA (2011)', value: `${delimPackage.summary.peoplePerMla2011Lakh} Lakh` },
                      { label: 'People / MP (2011)', value: `${delimPackage.summary.peoplePerMp2011Lakh} Lakh` },
                    ],
                    footer: 'Illustrative Delimitation Model · Andhra Pradesh Development Intelligence (APDI)',
                  })
                }
              >
                ⬇ Export PNG Card
              </button>
              <button type="button" className="ap-chip-btn primary" onClick={exportDelimitationCsv}>
                Download Delimitation CSV ↓
              </button>
            </div>
          </div>

          <div className="ap-kpi-strip" style={{ marginBottom: 0 }}>
            <div className="ap-kpi-card highlight">
              <div className="ap-kpi-label">Assembly Projection (50% Expansion)</div>
              <div className="ap-kpi-value">
                175 → <AnimatedNumber value={targetMlas} /> MLAs
              </div>
              <div className="ap-kpi-sub">
                +{delimPackage.summary.netMlaAdded} seats · Majority: {delimPackage.summary.majorityMlas} · ~{delimPackage.summary.peoplePerMla2011Lakh}L / MLA
              </div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Lok Sabha Expansion (AP Only)</div>
              <div className="ap-kpi-value">
                25 → <AnimatedNumber value={targetMps} /> MPs
              </div>
              <div className="ap-kpi-sub">
                +{delimPackage.summary.netMpAdded} MPs · ~{delimPackage.summary.nationalLsSharePct}% LS share · ~{delimPackage.summary.peoplePerMp2011Lakh}L / MP
              </div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">33% Women + SC/ST Quota Est.</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>
                {delimPackage.summary.womenMlas33} Women MLA · {delimPackage.summary.womenMps33} MP
              </div>
              <div className="ap-kpi-sub">
                SC Est: ~{delimPackage.summary.scEstimatedMlas} · ST Est: ~{delimPackage.summary.stEstimatedMlas} MLAs
              </div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">AP Census → 2026 Baseline</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>
                {AP_POPULATION_SUMMARY.census2011TotalCrore} → {AP_POPULATION_SUMMARY.projected2026Crore} Cr
              </div>
              <div className="ap-kpi-sub">+{AP_POPULATION_SUMMARY.growthSince2011Pct}% growth across 28 districts</div>
            </div>
          </div>

          {/* Preset Modes & Dual Sliders */}
          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <div className="ap-tabs" style={{ marginBottom: 0 }}>
                {DELIMITATION_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`ap-tab-btn ${delimModel === preset.id && targetMlas === preset.mlas && targetMps === preset.mps ? 'active' : ''}`}
                    onClick={() => {
                      setDelimModel(preset.id);
                      setTargetMlas(preset.mlas);
                      setTargetMps(preset.mps);
                    }}
                  >
                    {preset.shortLabel}
                  </button>
                ))}
                <button
                  type="button"
                  className="ap-tab-btn"
                  onClick={() => {
                    setDelimModel('expansion-50');
                    setTargetMlas(175);
                    setTargetMps(25);
                  }}
                >
                  Current (175 / 25)
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
              <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Assembly MLAs Target</strong>
                  <span>{targetMlas} seats (+{targetMlas - 175})</span>
                </div>
                <input
                  type="range"
                  min={175}
                  max={300}
                  step={1}
                  value={targetMlas}
                  onChange={(e) => setTargetMlas(Number(e.target.value))}
                />
              </label>

              <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Lok Sabha MPs Target (AP)</strong>
                  <span>{targetMps} seats (+{targetMps - 25})</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={45}
                  step={1}
                  value={targetMps}
                  onChange={(e) => setTargetMps(Number(e.target.value))}
                />
              </label>
            </div>

            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ap-muted)' }}>
              {AP_POPULATION_SUMMARY.note}
            </p>
          </div>

          {/* Regional Expansion + Coalition Scale */}
          <div className="ap-grid-2">
            <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
              <span className="ap-card-meta">REGIONAL SEAT GAIN BREAKDOWN</span>
              <h3 style={{ margin: 0 }}>4-Belt Expansion ({targetMlas} MLAs · {targetMps} MPs)</h3>
              {(['Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema'] as RegKey[]).map((reg) => {
                const st = regionalDelimTotals[reg];
                const gain = st.projectedMla - st.currentMla;
                return (
                  <div key={reg} style={{ display: 'grid', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <strong>{reg}</strong>
                      <span>
                        {st.currentMla} → <strong>{st.projectedMla} MLAs</strong> (+{gain}) · {st.projectedMp} MPs
                      </span>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.min(100, (st.projectedMla / Math.max(1, targetMlas)) * 100 * 2.2)}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #0d9488, #0284c7)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 10, alignContent: 'start' }}>
              <span className="ap-card-meta">2024 COALITION SCALED TO {targetMlas} SEATS</span>
              <h3 style={{ margin: 0 }}>Projected Alliance Scale &amp; Satellite Overlay</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
                Applying the 2024 NDA (164/175) &amp; YSRCP (11/175) seat ratios proportionally across{' '}
                <strong>{targetMlas} MLAs</strong> yields ~<strong>{Math.round((164 / 175) * targetMlas)} NDA</strong> vs{' '}
                <strong>{targetMlas - Math.round((164 / 175) * targetMlas)} YSRCP</strong> (Majority threshold:{' '}
                <strong>{delimPackage.summary.majorityMlas}</strong>).
              </p>
              <Link href="/ap-map" className="ap-btn ap-btn-teal" style={{ justifySelf: 'start', marginTop: 4 }}>
                View 263 Delimitation +Δ on Real Satellite Map ↗
              </Link>
            </div>
          </div>

          <div className="ap-card" style={{ padding: 20, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--ap-line)', color: 'var(--ap-muted)', fontSize: 11.5 }}>
                  <th style={{ padding: '10px 8px' }}>District (Click to Scope)</th>
                  <th style={{ padding: '10px 8px' }}>Region</th>
                  <th style={{ padding: '10px 8px' }}>2011 → 2026 Pop</th>
                  <th style={{ padding: '10px 8px' }}>People / MLA</th>
                  <th style={{ padding: '10px 8px' }}>Current MLAs</th>
                  <th style={{ padding: '10px 8px' }}>Predicted MLAs ({targetMlas})</th>
                  <th style={{ padding: '10px 8px' }}>Est. MPs ({targetMps})</th>
                  <th style={{ padding: '10px 8px' }}>Women 33%</th>
                </tr>
              </thead>
              <tbody>
                {delimitationRows.map((row) => (
                  <tr
                    key={row.district}
                    onClick={() => setSelectedDistrict(selectedDistrict === row.district ? '' : row.district)}
                    style={{
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--ap-line)',
                      background: selectedDistrict === row.district ? 'rgba(13,148,136,0.12)' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '9px 8px', fontWeight: 700 }}>{row.district}</td>
                    <td style={{ padding: '9px 8px', color: 'var(--ap-muted)' }}>{row.region}</td>
                    <td style={{ padding: '9px 8px' }}>
                      {row.pop2011Lakh.toFixed(1)}L → <strong>{row.popNowLakh.toFixed(1)}L</strong>
                    </td>
                    <td style={{ padding: '9px 8px' }}>{row.peoplePerMla2011Lakh}L</td>
                    <td style={{ padding: '9px 8px' }}>{row.currentMlaSeats}</td>
                    <td style={{ padding: '9px 8px' }}>
                      <strong style={{ marginRight: 6 }}>{row.projectedMlaSeats}</strong>
                      {row.mlaDelta !== 0 && (
                        <span className="ap-chip-pill">
                          {row.mlaDelta > 0 ? `+${row.mlaDelta}` : row.mlaDelta}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '9px 8px' }}>
                      {row.currentMpShare} → <strong>{row.projectedMpShare}</strong>
                    </td>
                    <td style={{ padding: '9px 8px' }}>{row.womenReserved33Mla}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
