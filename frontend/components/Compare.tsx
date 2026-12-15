'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';
import TransitCalculator from './TransitCalculator';
import { allocateDelimitationSeats } from '../lib/apDemographics';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../lib/apElectoral';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../lib/apKnowledge';
import { TOURISM_DESTINATIONS } from '../lib/apTourism';

export default function Compare() {
  const { selectedDistrict } = useDistrictFilter();
  const [first, setFirst] = useState(selectedDistrict || 'Visakhapatnam');
  const [second, setSecond] = useState('Guntur');

  const a = DISTRICT_DOSSIERS.find((d) => d.name === first) ?? DISTRICT_DOSSIERS[0];
  const b = DISTRICT_DOSSIERS.find((d) => d.name === second) ?? DISTRICT_DOSSIERS[14];

  const statsFor = (name: string) => {
    const seats = ASSEMBLY_CONSTITUENCIES.filter((c) => c.district === name);
    const ls = LOK_SABHA_SEATS.filter((s) => s.districts.includes(name));
    const future = FUTURE_AP_PROJECTS.filter((p) => p.districts.includes(name));
    const tourism = TOURISM_DESTINATIONS.filter((t) => t.district === name);
    const nda = seats.filter((s) => s.alliance === 'NDA').length;
    const ysrcp = seats.length - nda;
    const delim = allocateDelimitationSeats('reorg-225', 225).find((d) => d.district === name);
    return { seats, ls, future, tourism, nda, ysrcp, delim };
  };

  const sa = useMemo(() => statsFor(a.name), [a.name]);
  const sb = useMemo(() => statsFor(b.name), [b.name]);

  const rows = [
    ['Region', a.region, b.region],
    ['Headquarters', a.hq, b.hq],
    ['Tagline', a.tagline, b.tagline],
    ['History & Heritage', a.history, b.history],
    ['Present Economy', a.present, b.present],
    ['Future AP Pipeline', a.future, b.future],
    ['Key Sectors', a.keySectors.join(', '), b.keySectors.join(', ')],
    ['GI Tags & Signature Icons', a.signatureTags.join(', '), b.signatureTags.join(', ')],
    ['Top Tourism Spots', a.topTourism.join(', '), b.topTourism.join(', ')],
    ['Lok Sabha Seats', sa.ls.map((x) => `${x.name} (${x.party})`).join(', ') || 'Mapped regionally', sb.ls.map((x) => `${x.name} (${x.party})`).join(', ') || 'Mapped regionally'],
    ['Population (2011 → 2026)', sa.delim ? `${sa.delim.pop2011Lakh}L → ${sa.delim.popNowLakh}L (${sa.delim.urbanPct}% urban)` : '—', sb.delim ? `${sb.delim.pop2011Lakh}L → ${sb.delim.popNowLakh}L (${sb.delim.urbanPct}% urban)` : '—'],
    ['225 Delimitation Est.', sa.delim ? `${sa.seats.length} → ${sa.delim.projectedSeats} MLAs (+${sa.delim.delta})` : '—', sb.delim ? `${sb.seats.length} → ${sb.delim.projectedSeats} MLAs (+${sb.delim.delta})` : '—'],
    ['2024 Assembly Seats', `${sa.seats.length} Seats (NDA ${sa.nda} · YSRCP ${sa.ysrcp})`, `${sb.seats.length} Seats (NDA ${sb.nda} · YSRCP ${sb.ysrcp})`],
    ['Future Flagship Programs', sa.future.map((p) => p.title).join(' · ') || 'Statewide corridor linkage', sb.future.map((p) => p.title).join(' · ') || 'Statewide corridor linkage'],
    ['APTDC Featured Destinations', sa.tourism.map((t) => t.name).join(' · ') || 'Regional circuits', sb.tourism.map((t) => t.name).join(' · ') || 'Regional circuits'],
  ] as const;

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            28-DISTRICT SIDE-BY-SIDE MATRIX
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(1.9rem, 3.8vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Compare Andhra Pradesh Districts
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '66ch', margin: '0 0 18px', fontSize: 14 }}>
            Compare any two of AP’s 28 districts across history, present economic engines, Future AP 2047 projects,
            Lok Sabha &amp; Assembly seats, and APTDC tourism highlights.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <label style={{ display: 'grid', gap: 6, fontSize: 12, color: '#7dd3fc', fontWeight: 700 }}>
              District A
              <select className="ap-select" value={a.name} onChange={(e) => setFirst(e.target.value)}>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.region})
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: 12, color: '#7dd3fc', fontWeight: 700 }}>
              District B
              <select className="ap-select" value={b.name} onChange={(e) => setSecond(e.target.value)}>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.region})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className="ap-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
          <thead>
            <tr style={{ background: '#07141f', color: '#fff', textAlign: 'left' }}>
              <th style={{ padding: '14px 18px', width: '22%', fontSize: 12, letterSpacing: '0.08em' }}>DIMENSION</th>
              <th style={{ padding: '14px 18px', width: '39%', fontSize: 16, fontFamily: 'var(--ap-font-display)' }}>{a.name}</th>
              <th style={{ padding: '14px 18px', width: '39%', fontSize: 16, fontFamily: 'var(--ap-font-display)' }}>{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, valA, valB]) => (
              <tr key={label} style={{ borderTop: '1px solid var(--ap-line)', verticalAlign: 'top' }}>
                <th style={{ padding: '14px 18px', textAlign: 'left', fontSize: 12.5, color: 'var(--ap-teal-dark)', background: 'rgba(13, 148, 136, 0.08)' }}>
                  {label}
                </th>
                <td style={{ padding: '14px 18px', fontSize: 13, lineHeight: 1.6, color: 'var(--ap-ink-soft)' }}>{valA}</td>
                <td style={{ padding: '14px 18px', fontSize: 13, lineHeight: 1.6, color: 'var(--ap-ink-soft)' }}>{valB}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 18, marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link href={`/ai-agents?q=${encodeURIComponent(`Compare ${a.name} and ${b.name} districts in Andhra Pradesh`)}`} className="ap-btn ap-btn-teal">
          ✦ Ask AI to Compare {a.name} vs {b.name}
        </Link>
        <Link href="/ap-map" className="ap-btn">
          View on Real Satellite Map ↗
        </Link>
      </div>

      <TransitCalculator />
    </main>
  );
}
