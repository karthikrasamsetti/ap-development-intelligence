'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import APSmartImage from './APSmartImage';
import { useDistrictFilter } from './DistrictContext';
import TransitCalculator from './TransitCalculator';
import { allocateDelimitationPackage } from '../lib/apDemographics';
import { SATELLITE_PINS } from '../lib/apGeoPins';
import { getDistrictMedia } from '../lib/apMedia';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../lib/apElectoral';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../lib/apKnowledge';
import { TOURISM_DESTINATIONS } from '../lib/apTourism';

export default function Compare({ embedded = false }: { embedded?: boolean }) {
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
    const pins = SATELLITE_PINS.filter((p) => p.district === name);
    const nda = seats.filter((s) => s.alliance === 'NDA').length;
    const ysrcp = seats.length - nda;
    const delim = allocateDelimitationPackage('expansion-50', 263, 38).rows.find((d) => d.district === name);
    return { seats, ls, future, tourism, pins, nda, ysrcp, delim };
  };

  const sa = useMemo(() => statsFor(a.name), [a.name]);
  const sb = useMemo(() => statsFor(b.name), [b.name]);

  const radarData = useMemo(() => {
    const axes = [
      { label: '2026 Pop', valA: ((sa.delim?.popNowLakh ?? 18) / 28) * 100, valB: ((sb.delim?.popNowLakh ?? 18) / 28) * 100 },
      { label: '263 MLAs', valA: ((sa.delim?.projectedMlaSeats ?? 9) / 14) * 100, valB: ((sb.delim?.projectedMlaSeats ?? 9) / 14) * 100 },
      { label: 'Urban %', valA: sa.delim?.urbanPct ?? 25, valB: sb.delim?.urbanPct ?? 25 },
      { label: 'Literacy %', valA: sa.delim?.literacyPct ?? 65, valB: sb.delim?.literacyPct ?? 65 },
      { label: 'Infra Pins', valA: Math.min(100, sa.pins.length * 22 + 12), valB: Math.min(100, sb.pins.length * 22 + 12) },
      { label: 'Area Scale', valA: Math.min(100, ((sa.delim?.areaKm2 ?? 4000) / 11500) * 100), valB: Math.min(100, ((sb.delim?.areaKm2 ?? 4000) / 11500) * 100) },
    ];
    const cx = 170;
    const cy = 140;
    const maxR = 96;
    const pt = (idx: number, pct: number) => {
      const ang = (idx / axes.length) * Math.PI * 2 - Math.PI / 2;
      const r = (Math.max(10, Math.min(100, pct)) / 100) * maxR;
      return `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
    };
    return {
      axes,
      cx,
      cy,
      maxR,
      polyA: axes.map((ax, i) => pt(i, ax.valA)).join(' '),
      polyB: axes.map((ax, i) => pt(i, ax.valB)).join(' '),
      outerPts: axes.map((_, i) => pt(i, 100)),
      labelPts: axes.map((ax, i) => {
        const ang = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
        return { label: ax.label, x: cx + Math.cos(ang) * (maxR + 24), y: cy + Math.sin(ang) * (maxR + 18) };
      }),
    };
  }, [sa, sb]);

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
    ['50% Delimitation (263 / 38)', sa.delim ? `${sa.seats.length} → ${sa.delim.projectedMlaSeats} MLAs (+${sa.delim.mlaDelta}) · ~${sa.delim.projectedMpShare} MPs` : '—', sb.delim ? `${sb.seats.length} → ${sb.delim.projectedMlaSeats} MLAs (+${sb.delim.mlaDelta}) · ~${sb.delim.projectedMpShare} MPs` : '—'],
    ['2024 Assembly Seats', `${sa.seats.length} Seats (NDA ${sa.nda} · YSRCP ${sa.ysrcp})`, `${sb.seats.length} Seats (NDA ${sb.nda} · YSRCP ${sb.ysrcp})`],
    ['Future Flagship Programs', sa.future.map((p) => p.title).join(' · ') || 'Statewide corridor linkage', sb.future.map((p) => p.title).join(' · ') || 'Statewide corridor linkage'],
    ['APTDC Featured Destinations', sa.tourism.map((t) => t.name).join(' · ') || 'Regional circuits', sb.tourism.map((t) => t.name).join(' · ') || 'Regional circuits'],
  ] as const;

  const content = (
    <>
      {!embedded ? (
        <section className="ap-page-head" style={{ marginBottom: 22 }}>
          <span className="ap-eyebrow">28-DISTRICT SIDE-BY-SIDE MATRIX</span>
          <h1>Compare Andhra Pradesh Districts</h1>
          <p className="ap-page-head-lead">
            Compare any two of AP&apos;s 28 districts across history, present economic engines, Future AP 2047 projects,
            Lok Sabha &amp; Assembly seats, and APTDC tourism highlights.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <label style={{ display: 'grid', gap: 6, fontSize: 12, color: 'var(--ap-teal)', fontWeight: 700 }}>
              District A
              <select className="ap-select" value={a.name} onChange={(e) => setFirst(e.target.value)}>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.region})
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: 12, color: 'var(--ap-teal)', fontWeight: 700 }}>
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
        </section>
      ) : (
        <section className="ap-card" style={{ padding: 18, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <label style={{ display: 'grid', gap: 6, fontSize: 12, color: 'var(--ap-teal)', fontWeight: 700 }}>
              District A
              <select className="ap-select" value={a.name} onChange={(e) => setFirst(e.target.value)}>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.region})
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 6, fontSize: 12, color: 'var(--ap-teal)', fontWeight: 700 }}>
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
        </section>
      )}

      <section className="ap-grid-2" style={{ marginBottom: 24 }}>
        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 10 }}>
          <span className="ap-card-meta">6-AXIS DISTRICT CAPABILITY RADAR</span>
          <h3 style={{ margin: 0 }}>{a.name} vs {b.name}</h3>
          <div style={{ display: 'flex', gap: 16, fontSize: 12.5, fontWeight: 700 }}>
            <span style={{ color: '#0d9488' }}>● {a.name}</span>
            <span style={{ color: '#0284c7' }}>● {b.name}</span>
          </div>
          <svg viewBox="0 0 340 280" role="img" aria-label={`Radar chart comparing ${a.name} and ${b.name}`} style={{ width: '100%', maxHeight: 270 }}>
            {[33, 66, 100].map((ringPct) => {
              const pts = radarData.axes
                .map((_, idx) => {
                  const ang = (idx / radarData.axes.length) * Math.PI * 2 - Math.PI / 2;
                  const r = (ringPct / 100) * radarData.maxR;
                  return `${(radarData.cx + Math.cos(ang) * r).toFixed(1)},${(radarData.cy + Math.sin(ang) * r).toFixed(1)}`;
                })
                .join(' ');
              return <polygon key={ringPct} points={pts} fill="none" stroke="var(--ap-line)" strokeWidth={1} />;
            })}
            {radarData.outerPts.map((ptStr, idx) => {
              const [x, y] = ptStr.split(',');
              return <line key={idx} x1={radarData.cx} y1={radarData.cy} x2={x} y2={y} stroke="var(--ap-line)" strokeWidth={1} />;
            })}
            <polygon points={radarData.polyA} fill="rgba(13,148,136,0.28)" stroke="#0d9488" strokeWidth={2.2} />
            <polygon points={radarData.polyB} fill="rgba(2,132,199,0.24)" stroke="#0284c7" strokeWidth={2.2} />
            {radarData.labelPts.map((lp) => (
              <text key={lp.label} x={lp.x} y={lp.y} textAnchor="middle" fill="var(--ap-ink)" fontSize={10.5} fontWeight={700}>
                {lp.label}
              </text>
            ))}
          </svg>
        </div>

        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
          <span className="ap-card-meta">REAL SIDE-BY-SIDE DISTRICT PHOTOGRAPHY</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ position: 'relative', height: 195, borderRadius: 12, overflow: 'hidden' }}>
                <APSmartImage src={getDistrictMedia(a.name, a.region)} district={a.name} alt={a.name} />
              </div>
              <strong style={{ fontSize: 13.5 }}>{a.name}</strong>
              <small style={{ color: 'var(--ap-muted)' }}>{a.hq} HQ · {a.region}</small>
            </div>
            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ position: 'relative', height: 195, borderRadius: 12, overflow: 'hidden' }}>
                <APSmartImage src={getDistrictMedia(b.name, b.region)} district={b.name} alt={b.name} />
              </div>
              <strong style={{ fontSize: 13.5 }}>{b.name}</strong>
              <small style={{ color: 'var(--ap-muted)' }}>{b.hq} HQ · {b.region}</small>
            </div>
          </div>
        </div>
      </section>

      <div className="ap-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
          <thead>
            <tr style={{ background: 'var(--ap-bg)', color: 'var(--ap-ink)', borderBottom: '2px solid var(--ap-line)', textAlign: 'left' }}>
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
          Ask AI to Compare {a.name} vs {b.name}
        </Link>
        <Link href="/districts?tab=map" className="ap-btn">
          View on Real Satellite Map ↗
        </Link>
      </div>

      <TransitCalculator />
    </>
  );

  return embedded ? <div>{content}</div> : <main className="ap-portal">{content}</main>;
}
