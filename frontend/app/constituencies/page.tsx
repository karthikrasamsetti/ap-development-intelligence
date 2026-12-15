'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import {
  AP_POPULATION_SUMMARY,
  allocateDelimitationSeats,
  type DelimitationModel,
} from '../../lib/apDemographics';
import {
  AP_ELECTORAL_SUMMARY,
  ASSEMBLY_CONSTITUENCIES,
  LOK_SABHA_SEATS,
  type PartyCode,
  type ReservationType,
} from '../../lib/apElectoral';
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

  // Delimitation Predictor State
  const [delimModel, setDelimModel] = useState<DelimitationModel>('reorg-225');
  const [targetMlas, setTargetMlas] = useState(225);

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

  const delimitationRows = useMemo(() => {
    const rows = allocateDelimitationSeats(delimModel, targetMlas);
    if (!selectedDistrict) return rows;
    return rows.filter((r) => r.district.toLowerCase() === selectedDistrict.toLowerCase());
  }, [delimModel, targetMlas, selectedDistrict]);

  const delimTotals = useMemo(() => {
    const all = allocateDelimitationSeats(delimModel, targetMlas);
    const gainers = all.filter((r) => r.delta > 0).length;
    const netAdded = all.reduce((s, r) => s + r.delta, 0);
    return { gainers, netAdded };
  }, [delimModel, targetMlas]);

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
              2011–2026 Census &amp; 225 Delimitation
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
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <SourceBadge tier="Statutory Dataset" label="2011 Census Residuary AP (~4.958 Cr)" href="/sources" />
            <SourceBadge tier="Illustrative Sim" label="2026 Estimate & Sec. 26 (175 → 225) Delimitation Predictor" href="/sources" />
          </div>

          <div className="ap-kpi-strip" style={{ marginBottom: 0 }}>
            <div className="ap-kpi-card highlight">
              <div className="ap-kpi-label">AP 2011 Census Population</div>
              <div className="ap-kpi-value">{AP_POPULATION_SUMMARY.census2011TotalCrore} Cr</div>
              <div className="ap-kpi-sub">4,95,77,103 residents (Residuary AP, 2011)</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Present Est. Population (2026)</div>
              <div className="ap-kpi-value">{AP_POPULATION_SUMMARY.projected2026Crore} Cr</div>
              <div className="ap-kpi-sub">+{AP_POPULATION_SUMMARY.growthSince2011Pct}% growth since 2011 Census</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Delimitation Target (Sec. 26)</div>
              <div className="ap-kpi-value">
                175 → <AnimatedNumber value={targetMlas} /> MLAs
              </div>
              <div className="ap-kpi-sub">+{delimTotals.netAdded} net seats across {delimTotals.gainers} gaining districts</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Lok Sabha Scenarios</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>25 → 28 to 34 MPs</div>
              <div className="ap-kpi-sub">25 Fixed vs Pro-Rata Protected National Reapportionment</div>
            </div>
          </div>

          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <div className="ap-tabs" style={{ marginBottom: 0 }}>
                {(
                  [
                    ['reorg-225', '2011 Statutory Baseline'],
                    ['population-2026', '2026 Population Growth'],
                    ['urban-growth', 'Urban-Growth Weighted'],
                  ] as Array<[DelimitationModel, string]>
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    className={`ap-tab-btn ${delimModel === k ? 'active' : ''}`}
                    onClick={() => setDelimModel(k)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <strong>Assembly Target ({targetMlas} Seats):</strong>
                <input
                  type="range"
                  min={175}
                  max={240}
                  step={5}
                  value={targetMlas}
                  onChange={(e) => setTargetMlas(Number(e.target.value))}
                />
              </label>
            </div>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ap-muted)' }}>
              {AP_POPULATION_SUMMARY.note}
            </p>
          </div>

          <div className="ap-card" style={{ padding: 20, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--ap-line)', color: 'var(--ap-muted)', fontSize: 11.5 }}>
                  <th style={{ padding: '10px 8px' }}>District (Click to Scope)</th>
                  <th style={{ padding: '10px 8px' }}>Region</th>
                  <th style={{ padding: '10px 8px' }}>2011 Census (Lakh)</th>
                  <th style={{ padding: '10px 8px' }}>2026 Est. (Lakh)</th>
                  <th style={{ padding: '10px 8px' }}>Urban % / Literacy</th>
                  <th style={{ padding: '10px 8px' }}>Current MLAs</th>
                  <th style={{ padding: '10px 8px' }}>Predicted Delimitation</th>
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
                    <td style={{ padding: '9px 8px' }}>{row.pop2011Lakh.toFixed(2)} L</td>
                    <td style={{ padding: '9px 8px', fontWeight: 700 }}>{row.popNowLakh.toFixed(2)} L</td>
                    <td style={{ padding: '9px 8px' }}>{row.urbanPct}% / {row.literacyPct}%</td>
                    <td style={{ padding: '9px 8px' }}>{row.currentMlaSeats}</td>
                    <td style={{ padding: '9px 8px' }}>
                      <strong style={{ marginRight: 8 }}>{row.projectedSeats}</strong>
                      {row.delta > 0 && (
                        <span className="ap-chip-pill">+{row.delta}</span>
                      )}
                    </td>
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
