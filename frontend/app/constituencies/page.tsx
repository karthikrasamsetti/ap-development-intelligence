'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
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

export default function ConstituenciesPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [party, setParty] = useState<'ALL' | PartyCode>('ALL');
  const [reservation, setReservation] = useState<'ALL' | ReservationType>('ALL');
  const [lokSabha, setLokSabha] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'assembly' | 'loksabha'>('assembly');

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
        style={{
          background: '#fff',
          border: '1px solid var(--ap-line)',
          borderRadius: 16,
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
        style={{
          background: '#fff',
          border: '1px solid var(--ap-line)',
          borderRadius: 16,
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

      {/* Assembly Constituencies Grid */}
      {view === 'assembly' ? (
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
                    <span style={{ fontSize: 11, fontFamily: 'var(--ap-font-mono)', color: '#0f766e' }}>
                      ({c.reservation})
                    </span>
                  )}
                </h3>
                <p style={{ margin: 0, fontSize: 13, color: '#334155' }}>
                  <strong>2024 MLA:</strong> {c.winner}
                </p>
                {c.note && <p style={{ margin: '6px 0 0', fontSize: 11.5, color: '#0f766e', fontWeight: 700 }}>{c.note}</p>}
                <div className="ap-card-foot" style={{ marginTop: 12 }}>
                  <span>Alliance: {c.alliance}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDistrict(c.district)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#0f766e',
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
      ) : (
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
                <p style={{ margin: '0 0 6px', fontSize: 13, color: '#334155' }}>
                  <strong>2024 MP:</strong> {ls.winner}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Districts: {ls.districts.join(', ')}</p>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
