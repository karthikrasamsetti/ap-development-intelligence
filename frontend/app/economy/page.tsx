'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import APSmartImage from '../../components/APSmartImage';
import { useDistrictFilter } from '../../components/DistrictContext';
import TransitCalculator from '../../components/TransitCalculator';
import { DISTRICT_AGRICULTURE } from '../../lib/apAgriculture';
import { DISTRICT_DEMOGRAPHICS } from '../../lib/apDemographics';
import { AP_ECONOMY_METRICS } from '../../lib/apExtended';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { AP_MEDIA } from '../../lib/apMedia';
import { AP_FISCAL_BUDGET, AP_UNIVERSITIES } from '../../lib/apPhase2';

type EconomyTab = 'macro' | 'infrastructure' | 'agri';

export default function EconomyPage() {
  const { selectedDistrict, setSelectedDistrict, districtLabel } = useDistrictFilter();
  const [tab, setTab] = useState<EconomyTab>('macro');
  const [portWeather, setPortWeather] = useState<Record<string, { tempC: number | null; windKmh: number | null; rainProbPct: number | null; condition: string }>>({});

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ap-weather?mode=grid')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !Array.isArray(d?.items)) return;
        const map: Record<string, { tempC: number | null; windKmh: number | null; rainProbPct: number | null; condition: string }> = {};
        for (const row of d.items) {
          map[row.district] = {
            tempC: row.temperatureC ?? null,
            windKmh: row.windKmh ?? null,
            rainProbPct: row.rainProbPct ?? null,
            condition: row.condition || '',
          };
        }
        setPortWeather(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const airports = SATELLITE_PINS.filter(
    (p) => p.category === 'airport' && (!selectedDistrict || p.district.toLowerCase() === selectedDistrict.toLowerCase())
  );
  const ports = SATELLITE_PINS.filter(
    (p) => p.category === 'port' && (!selectedDistrict || p.district.toLowerCase() === selectedDistrict.toLowerCase())
  );
  const corridors = AP_ECONOMY_METRICS.corridors.filter(
    (c) => !selectedDistrict || c.nodes.some((n) => n.toLowerCase() === selectedDistrict.toLowerCase())
  );
  const irrigation = AP_ECONOMY_METRICS.irrigationProjects.filter(
    (i) => !selectedDistrict || i.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())
  );
  const universities = AP_UNIVERSITIES.filter(
    (u) => !selectedDistrict || u.district.toLowerCase() === selectedDistrict.toLowerCase()
  );

  return (
    <main className="ap-portal">
      <section className="ap-page-head" style={{ marginBottom: 22 }}>
        <span className="ap-eyebrow">
          SWARNA ANDHRA @ 2047 · ECONOMY, PORTS, CORRIDORS &amp; WATER GRID
        </span>
        <h1>
          {selectedDistrict ? `${districtLabel(selectedDistrict)} Economy & Connectivity` : 'Andhra Pradesh Economy & Infrastructure'}
        </h1>
        <p className="ap-page-head-lead">
          Explore AP&apos;s GSDP sector composition, industrial corridors (VCIC, CBIC, HBIC), 7 airports, 7 major &amp;
          greenfield seaports, 48.8 GW clean energy targets, and major river irrigation systems.
        </p>
        <div className="ap-page-head-actions">
          <Link href="/districts?tab=map" className="ap-btn ap-btn-teal">
            View Ports &amp; Airports on Satellite Map ↗
          </Link>
          <Link href="/projects?tab=2047" className="ap-btn">
            Future AP 2047 Mega Projects
          </Link>
          {selectedDistrict && (
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              Show Statewide Metrics ✕
            </button>
          )}
        </div>
      </section>

      {/* Clean Energy & Vision Targets */}
      <section className="ap-kpi-strip">
        {AP_ECONOMY_METRICS.cleanEnergyTargets.map((item, idx) => (
          <div key={item.label} className={`ap-kpi-card ${idx === 3 ? 'highlight' : ''}`}>
            <div className="ap-kpi-label">{item.label}</div>
            <div className="ap-kpi-value">{item.value}</div>
            <div className="ap-kpi-sub">{item.detail}</div>
          </div>
        ))}
      </section>

      <div className="ap-tabs" style={{ marginBottom: 20 }}>
        {(
          [
            ['macro', 'Macro GSDP, Corridors & Budget'],
            ['infrastructure', `Ports (${ports.length}), Airports (${airports.length}) & Irrigation`],
            ['agri', 'Agri Atlas, Universities & Transit'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`ap-tab-btn ${tab === k ? 'active' : ''}`}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* GSDP Sector Mix */}
      {tab === 'macro' && (
      <section className="ap-section" style={{ marginTop: 14 }}>
        <div className="ap-card" style={{ padding: 22 }}>
          <span className="ap-card-meta">MACROECONOMIC STRUCTURE</span>
          <h2 style={{ margin: '6px 0 14px', fontSize: 22 }}>GSDP Sectoral Composition &amp; Growth Drivers</h2>
          <div style={{ display: 'grid', gap: 14 }}>
            {AP_ECONOMY_METRICS.gsdpSectors.map((s) => (
              <div key={s.sector}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <strong>{s.sector}</strong>
                  <span style={{ fontFamily: 'var(--ap-font-mono)', fontWeight: 700 }}>{s.sharePct}%</span>
                </div>
                <div style={{ height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden', marginBottom: 4 }}>
                  <div style={{ width: `${s.sharePct}%`, height: '100%', background: '#0f766e' }} />
                </div>
                <small style={{ color: '#64748b' }}>{s.note}</small>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Industrial Corridors */}
      {tab === 'macro' && (
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">INDUSTRIAL CORRIDORS</span>
            <h2>National Industrial &amp; Export Corridors</h2>
          </div>
        </div>
        {corridors.length ? (
          <div className="ap-grid-3">
            {corridors.map((c, idx) => {
              const corridorImgs = [AP_MEDIA.vizagCoast, AP_MEDIA.amaravatiFuture, AP_MEDIA.quantumHydrogen];
              return (
                <article key={c.name} className="ap-card">
                  <div className="ap-card-media-sm">
                    <APSmartImage src={corridorImgs[idx % corridorImgs.length]} alt={c.name} district={c.nodes[0]} />
                    <span className="ap-card-badge">CORRIDOR</span>
                  </div>
                  <div style={{ padding: 18 }}>
                    <h3 style={{ margin: '0 0 6px' }}>{c.name}</h3>
                    <p style={{ fontSize: 13 }}>{c.focus}</p>
                    <div className="ap-card-foot">
                      <span>Key Nodes: {c.nodes.join(', ')}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <p style={{ margin: 0 }}>
              {selectedDistrict} connects regionally to AP’s coastal and highway feeder corridors.
            </p>
          </div>
        )}
      </section>
      )}

      {/* Seaports & Airports */}
      {tab === 'infrastructure' && (
      <section className="ap-section">
        <div className="ap-grid-2">
          <div className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">MARITIME GATEWAYS ({ports.length})</span>
            <h3 style={{ margin: '6px 0 12px' }}>Major &amp; Greenfield Seaports</h3>
            {ports.length ? (
              <div style={{ display: 'grid', gap: 10 }}>
                {ports.map((p) => {
                  const pw = portWeather[p.district];
                  const highWind = pw?.windKmh != null && pw.windKmh >= 35;
                  return (
                    <div key={p.id} style={{ paddingBottom: 10, borderBottom: '1px solid var(--ap-line)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8, flexWrap: 'wrap' }}>
                        <strong>{p.name}</strong>
                        <span style={{ color: 'var(--ap-teal-dark)', fontWeight: 700, fontSize: 11 }}>{p.badge}</span>
                      </div>
                      <small style={{ color: 'var(--ap-muted)', display: 'block', marginBottom: 4 }}>
                        {p.district} · {p.summary}
                      </small>
                      {pw && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 11, fontWeight: 700 }}>
                          <span className="ap-chip-pill">
                            🌊 {pw.windKmh ?? '—'} km/h wind · {pw.tempC ?? '—'}°C · {pw.condition || 'Live'}
                          </span>
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: highWind ? 'rgba(239,68,68,0.16)' : 'rgba(13,148,136,0.14)',
                              color: highWind ? '#ef4444' : 'var(--ap-teal-dark)',
                            }}
                          >
                            {highWind ? '⚠ High Coastal Wind Watch' : '✓ Normal Marine Berth Window'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748b' }}>No coastal port located directly inside {selectedDistrict}.</p>
            )}
          </div>

          <div className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">AVIATION HUBS ({airports.length})</span>
            <h3 style={{ margin: '6px 0 12px' }}>International &amp; Regional Airports</h3>
            {airports.length ? (
              <div style={{ display: 'grid', gap: 10 }}>
                {airports.map((a) => (
                  <div key={a.id} style={{ paddingBottom: 10, borderBottom: '1px solid var(--ap-line)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <strong>{a.name}</strong>
                      <span style={{ color: '#0284c7', fontWeight: 700, fontSize: 11 }}>{a.badge}</span>
                    </div>
                    <small style={{ color: '#64748b' }}>
                      {a.district} · {a.summary}
                    </small>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748b' }}>No commercial airport located directly inside {selectedDistrict}.</p>
            )}
          </div>
        </div>
      </section>
      )}

      {/* River Basins & Irrigation */}
      {tab === 'infrastructure' && (
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">GODAVARI · KRISHNA · PENNAR</span>
            <h2>Flagship Irrigation &amp; Water Grid Projects</h2>
          </div>
        </div>
        {irrigation.length ? (
          <div className="ap-grid-3">
            {irrigation.map((ir) => (
              <article key={ir.name} className="ap-card" style={{ padding: 20 }}>
                <span className="ap-card-meta">{ir.river} Basin</span>
                <h3 style={{ margin: '6px 0' }}>{ir.name}</h3>
                <p style={{ fontSize: 13 }}>{ir.impact}</p>
                <div className="ap-card-foot">
                  <span>{ir.districts.join(', ')}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <p style={{ margin: 0 }}>Regional basin tanks and canal grids serve {selectedDistrict}.</p>
          </div>
        )}
      </section>
      )}

      {/* Universities & Tech Talent Ecosystem */}
      {tab === 'agri' && (
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">IIT · IISER · IIM · AIIMS · NIT · IIIT · UNIVERSITIES</span>
            <h2>Higher Education &amp; Research Talent Hub ({universities.length})</h2>
          </div>
        </div>
        {universities.length ? (
          <div className="ap-grid-3">
            {universities.map((u) => (
              <article key={u.id} className="ap-card" style={{ padding: 18 }}>
                <span className="ap-card-meta">{u.kind}</span>
                <h3 style={{ margin: '6px 0 4px', fontSize: 17 }}>{u.name}</h3>
                <p style={{ fontSize: 12.5 }}>{u.focus}</p>
                <div className="ap-card-foot">
                  <span>
                    {u.city} · {u.district}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <p style={{ margin: 0 }}>No national/research university entry pinned directly in {selectedDistrict} in this registry.</p>
          </div>
        )}
      </section>
      )}

      {/* Fiscal Budget Allocation & Demographic Profile */}
      {tab === 'macro' && (
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">AP FISCAL ALLOCATION · CAPITAL VS WELFARE OUTLAY</span>
            <h2>Illustrative Budget Expenditure &amp; Demographic Mix</h2>
          </div>
          <Link href="/constituencies" className="ap-link-more">
            2011–2026 Census &amp; 225 Delimitation ↗
          </Link>
        </div>

        <div className="ap-grid-2">
          <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 12 }}>
            <span className="ap-card-meta">SECTORAL ALLOCATION SHARE (CAPITAL · HUMAN · SOCIAL)</span>
            {AP_FISCAL_BUDGET.map((b) => (
              <div key={b.sector}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <strong>{b.sector}</strong>
                  <span style={{ fontWeight: 800, fontFamily: 'var(--ap-font-mono)' }}>{b.sharePct}%</span>
                </div>
                <div style={{ height: 9, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden', marginBottom: 4 }}>
                  <div
                    style={{
                      width: `${Math.min(100, b.sharePct * 2.5)}%`,
                      height: '100%',
                      background:
                        b.type === 'Capital & Infra'
                          ? '#0f766e'
                          : b.type === 'Human Capital'
                            ? '#6d28d9'
                            : '#b45309',
                    }}
                  />
                </div>
                <small style={{ color: 'var(--ap-muted)' }}>
                  [{b.type}] {b.note}
                </small>
              </div>
            ))}
          </div>

          <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 12, alignContent: 'start' }}>
            <span className="ap-card-meta">
              DEMOGRAPHIC BASELINE · {selectedDistrict || 'TOP URBAN & GROWTH DISTRICTS'}
            </span>
            <h3 style={{ margin: 0 }}>Population (2011 vs 2026 Est.) &amp; Urbanisation</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {DISTRICT_DEMOGRAPHICS.filter(
                (d) => !selectedDistrict || d.district.toLowerCase() === selectedDistrict.toLowerCase()
              )
                .sort((a, b) => b.popNowLakh - a.popNowLakh)
                .slice(0, 6)
                .map((d) => (
                  <div key={d.district} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--ap-line)', fontSize: 13 }}>
                    <div>
                      <strong>{d.district}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>
                        Urban: {d.urbanPct}% · Literacy: {d.literacyPct}%
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong>{d.popNowLakh.toFixed(1)}L</strong>
                      <div style={{ fontSize: 11, color: 'var(--ap-muted)' }}>2011: {d.pop2011Lakh.toFixed(1)}L</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Inter-District Logistics & Transit Calculator */}
      {tab === 'agri' && (
      <section className="ap-section">
        <TransitCalculator />
      </section>
      )}

      {/* District Agricultural Crop, Aquaculture & Soil Atlas */}
      {tab === 'agri' && (
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">AGRO-CLIMATIC ZONES · HORTICULTURE &amp; GI CROPS</span>
            <h2>District Crop, Soil &amp; Allied Atlas</h2>
          </div>
          <Link href="/water-grid" className="ap-link-more">
            Link With Reservoirs Grid ↗
          </Link>
        </div>
        <div className="ap-grid-3">
          {DISTRICT_AGRICULTURE.filter(
            (a) => !selectedDistrict || a.district.toLowerCase() === selectedDistrict.toLowerCase()
          )
            .slice(0, selectedDistrict ? 1 : 9)
            .map((a) => (
              <article key={a.district} className="ap-card" style={{ padding: 18 }}>
                <span className="ap-card-meta">
                  {a.agroZone} · {a.soilType}
                </span>
                <h3 style={{ margin: '6px 0 8px' }}>{districtLabel(a.district)}</h3>
                <div style={{ display: 'grid', gap: 6, fontSize: 12.5, lineHeight: 1.5 }}>
                  <div>
                    <strong>Kharif / Rabi:</strong> {a.kharifCrops.join(', ')} · <em>{a.rabiCrops.join(', ')}</em>
                  </div>
                  <div>
                    <strong>Horticulture / GI:</strong> {a.horticultureAndGi.join(', ')}
                  </div>
                  <div style={{ color: 'var(--ap-ink-soft)' }}>
                    <strong>Allied:</strong> {a.alliedStrength}
                  </div>
                  <div style={{ color: 'var(--ap-teal-dark)', fontWeight: 700, fontSize: 11.5 }}>
                    Irrigation: {a.irrigationLink}
                  </div>
                </div>
              </article>
            ))}
        </div>
      </section>
      )}
    </main>
  );
}
