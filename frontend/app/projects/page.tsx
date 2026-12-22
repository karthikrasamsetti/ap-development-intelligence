'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import APDaily from '../../components/APDaily';
import APSmartImage from '../../components/APSmartImage';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import { DevelopmentRecords } from '../../components/LiveIntelligenceDesk';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import { AMARAVATI_CAPITAL_SUMMARY, AMARAVATI_PROJECTS } from '../../lib/apAmaravati';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { AP_GOVERNANCE_POLICIES, MEGA_PROJECT_STEPS } from '../../lib/apGovernance';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';
import { FUTURE_GANTT_MILESTONES } from '../../lib/apPhase2';
import {
  APDI_FEATURE_CATALOG,
  STATEWIDE_PROJECT_PORTFOLIO,
  type StatewideProjectType,
} from '../../lib/apProjectsCatalog';

const TYPE_COLORS: Record<StatewideProjectType, string> = {
  Government: '#0d9488',
  'Private & Corporate': '#8b5cf6',
  'PPP / Corridors': '#f59e0b',
  'Regional & Civic': '#10b981',
};

function ProjectsPageInner() {
  const searchParams = useSearchParams();
  const qTab = searchParams.get('tab');
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [hubTab, setHubTab] = useState<'all' | '2047' | 'policies'>(
    qTab === '2047' ? '2047' : qTab === 'policies' ? 'policies' : 'all'
  );
  const [pinFilter, setPinFilter] = useState<'all' | 'airport' | 'port' | 'future'>('all');
  const [policyStatus, setPolicyStatus] = useState<'all' | 'Policy Active' | 'Execution'>('all');
  const [projectType, setProjectType] = useState<'All' | StatewideProjectType>('All');
  const [regionFilter, setRegionFilter] = useState<string>('All');

  useEffect(() => {
    if (qTab === '2047' || qTab === 'policies' || qTab === 'all') setHubTab(qTab);
  }, [qTab]);
  const [projectQuery, setProjectQuery] = useState('');
  const [featureQuery, setFeatureQuery] = useState('');
  const [statewideOverrides, setStatewideOverrides] = useState<
    Record<string, { progressPct: number; stage?: string; weeklyNote?: string; sourceUrl?: string }>
  >({});
  const [amaravatiOverrides, setAmaravatiOverrides] = useState<Record<string, { progressPct: number }>>({});
  const [autoOrders, setAutoOrders] = useState<Array<{ id: string; kind: string; title: string; source: string; url: string; district: string }>>([]);
  const [autoSignalsCount, setAutoSignalsCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/autopilot/status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        if (d.statewideOverrides) setStatewideOverrides(d.statewideOverrides);
        if (d.amaravatiOverrides) setAmaravatiOverrides(d.amaravatiOverrides);
        if (Array.isArray(d.snapshot?.officialOrders)) setAutoOrders(d.snapshot.officialOrders);
        if (Array.isArray(d.snapshot?.signals)) setAutoSignalsCount(d.snapshot.signals.length);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const portfolio = useMemo(() => {
    const dq = selectedDistrict.toLowerCase();
    const q = projectQuery.trim().toLowerCase();
    return STATEWIDE_PROJECT_PORTFOLIO.map((item) => {
      const ov = statewideOverrides[item.id];
      if (!ov) return item;
      return {
        ...item,
        progressPct: Number.isFinite(ov.progressPct) ? ov.progressPct : item.progressPct,
        stage: ov.stage || item.stage,
        doneSummary: ov.weeklyNote ? `${item.doneSummary} · Auto-Sync: ${ov.weeklyNote}` : item.doneSummary,
      };
    }).filter((item) => {
      if (projectType !== 'All' && item.type !== projectType) return false;
      if (regionFilter !== 'All' && item.region !== regionFilter) return false;
      if (dq && item.district.toLowerCase() !== dq && item.region !== 'Multi-District') return false;
      if (q && !`${item.title} ${item.sector} ${item.district} ${item.agency} ${item.doneSummary} ${item.leftSummary}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [projectType, regionFilter, selectedDistrict, projectQuery, statewideOverrides]);

  const policies = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return AP_GOVERNANCE_POLICIES.filter((p) => {
      if (policyStatus !== 'all' && p.status !== policyStatus) return false;
      if (q && p.districtScope !== 'All 28 Districts' && p.districtScope.toLowerCase() !== q) return false;
      return true;
    });
  }, [selectedDistrict, policyStatus]);

  const gantt = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return FUTURE_GANTT_MILESTONES.filter((g) => !q || g.district.toLowerCase() === q);
  }, [selectedDistrict]);

  const infraPins = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return SATELLITE_PINS.filter((p) => {
      if (p.category === 'tourism') return false;
      if (pinFilter !== 'all' && p.category !== pinFilter) return false;
      if (q && p.district.toLowerCase() !== q) return false;
      return true;
    });
  }, [selectedDistrict, pinFilter]);

  const featuresFiltered = useMemo(() => {
    const q = featureQuery.trim().toLowerCase();
    if (!q) return APDI_FEATURE_CATALOG;
    return APDI_FEATURE_CATALOG.filter((f) => `${f.title} ${f.highlight} ${f.tag}`.toLowerCase().includes(q));
  }, [featureQuery]);

  const coverImg = useMemo(() => {
    const region = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict)?.region;
    return selectedDistrict ? getDistrictMedia(selectedDistrict, region) : AP_MEDIA.amaravatiFuture;
  }, [selectedDistrict]);

  const avgProgress = gantt.length
    ? Math.round(gantt.reduce((s, x) => s + x.progressPct, 0) / gantt.length)
    : 0;

  const amvAvg = Math.round(
    AMARAVATI_PROJECTS.reduce((s, p) => s + (amaravatiOverrides[p.id]?.progressPct ?? p.progressPct), 0) /
      AMARAVATI_PROJECTS.length
  );

  return (
    <main className="ap-portal">
      {/* Visual Banner */}
      <section
        className="ap-sat-banner"
        style={{
          marginBottom: 20,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="Ports, Airports, Polavaram & APCRDA" href="/sources" />
            <SourceBadge tier="Live API" label="Live RSS Infrastructure Pulse" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            GOVT · PRIVATE · PPP CORRIDORS · REGIONAL CIVIC PROJECTS ACROSS 28 DISTRICTS
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Andhra Pradesh Projects &amp; Infrastructure Hub
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '66ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Unified project workspace covering Amaravati Capital Phase-1, Google $15B Vizag AI Hub, Bhogapuram Airport, Polavaram, Green Hydrogen, deepwater ports, Sri City/Kia private manufacturing, and district civic programs.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton
              label="Listen Project Status"
              text={`Andhra Pradesh Projects Space tracks ${STATEWIDE_PROJECT_PORTFOLIO.length} statewide government, private, and regional programs alongside ${gantt.length} flagship milestones averaging ${avgProgress} percent completion.`}
            />
            <Link href="/amaravati" className="ap-btn ap-btn-teal">
              Dedicated Amaravati Hub ↗
            </Link>
            <Link href="/horizon-3d" className="ap-btn">
              3D Horizon Skyline ↗
            </Link>
            <Link href="/ap-map" className="ap-btn">
              Satellite GIS Map ↗
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)', background: '#07141f' }}>
          <div style={{ position: 'relative', height: 215 }}>
            <APSmartImage src={coverImg} alt="Andhra Pradesh Mega Infrastructure Projects" district={selectedDistrict} />
          </div>
          <div style={{ padding: '10px 14px', color: '#cbd5e1', fontWeight: 700, fontSize: 13 }}>
            {selectedDistrict ? `${selectedDistrict} Infrastructure Pipeline` : 'Amaravati · Bhogapuram · Vizag AI · Polavaram · Sri City'}
          </div>
        </div>
      </section>

      {/* Dedicated Amaravati Capital Spotlight Strip */}
      <section
        className="ap-card"
        style={{
          padding: 18,
          marginBottom: 22,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 16,
          alignItems: 'center',
          borderLeft: '4px solid #0d9488',
        }}
      >
        <div>
          <span className="ap-eyebrow">SEPARATE CAPITAL COMMAND WORKSPACE</span>
          <h2 style={{ margin: '4px 0 6px', fontSize: 20 }}>
            Amaravati Capital City Tracker ({AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} Works · {amvAvg}% Avg Core Progress)
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
            Inspect all 22 core Amaravati Government, Private/University, Flood, ORR, Bridge &amp; Rail packages with Done vs. Left checklists, interactive 9 Theme Cities map, 3D building extrusion diagram, and official Foster + Partners / APCRDA visual comparisons.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Link href="/amaravati" className="ap-btn ap-btn-primary">
            Open Full Amaravati Page →
          </Link>
          <a href={AMARAVATI_CAPITAL_SUMMARY.officialPortal} target="_blank" rel="noopener noreferrer" className="ap-btn">
            APCRDA Portal ↗
          </a>
        </div>
      </section>

      <div className="ap-tabs" style={{ marginBottom: 18 }}>
        <button type="button" className={`ap-tab-btn ${hubTab === 'all' ? 'active' : ''}`} onClick={() => setHubTab('all')}>
          All AP Programs ({portfolio.length})
        </button>
        <button type="button" className={`ap-tab-btn ${hubTab === '2047' ? 'active' : ''}`} onClick={() => setHubTab('2047')}>
          2047 Mega-Hubs &amp; MoUs ({FUTURE_AP_PROJECTS.length})
        </button>
        <button type="button" className={`ap-tab-btn ${hubTab === 'policies' ? 'active' : ''}`} onClick={() => setHubTab('policies')}>
          Policies &amp; Corridors
        </button>
      </div>

      {hubTab === '2047' && (
        <section className="ap-section" style={{ marginBottom: 24 }}>
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">SWARNA ANDHRA 2047 · FLAGSHIP COMMITMENTS &amp; MOUS</span>
              <h2>Global Anchor Investments &amp; Industrial Corridors</h2>
            </div>
          </div>
          <div className="ap-grid-2">
            {FUTURE_AP_PROJECTS.filter(
              (p) => !selectedDistrict || p.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())
            ).map((proj) => (
              <article className="ap-card" key={proj.id}>
                <div className="ap-card-media">
                  <APSmartImage src={proj.image} alt={proj.title} district={proj.districts[0]} />
                  <span className="ap-card-badge">
                    {proj.hub} · {proj.stage}
                  </span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">
                    {proj.sector} · {proj.timeline}
                  </span>
                  <h3>{proj.title}</h3>
                  <p>{proj.summary}</p>
                  <ul className="ap-card-list">
                    {proj.keyFacts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                  <div className="ap-card-foot">
                    <span>
                      <strong>{proj.investmentLabel}</strong> · {proj.districts.join(', ')}
                    </span>
                    <a href={proj.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {proj.sourceName} ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* KPI Strip */}
      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Statewide Portfolio Tracked</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={STATEWIDE_PROJECT_PORTFOLIO.length} suffix=" Programs" />
          </div>
          <div className="ap-kpi-sub">Govt · Private · PPP · Regional Civic</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Flagship Milestone Velocity</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={avgProgress} suffix="% Avg" />
          </div>
          <div className="ap-kpi-sub">Across {gantt.length} active flagship timelines</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Aviation &amp; Seaports</div>
          <div className="ap-kpi-value">
            <AnimatedNumber
              value={SATELLITE_PINS.filter((p) => p.category === 'airport' || p.category === 'port').length}
              suffix=" Gateways"
            />
          </div>
          <div className="ap-kpi-sub">974 km Maritime + Bhogapuram International</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Platform Tools &amp; Modules</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={APDI_FEATURE_CATALOG.length} suffix=" Modules" />
          </div>
          <div className="ap-kpi-sub">Maps · 3D · BI Charts · AI · Trackers</div>
        </div>
      </section>

      {/* Interactive SVG Completion Comparison Diagram */}
      <section className="ap-section">
        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span className="ap-eyebrow">VISUAL PROGRESS DIAGRAM · MULTI-SECTOR</span>
              <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>Statewide Completion Snapshot &amp; 3D / Map Shortcuts</h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link href="/analytics" className="ap-chip-btn primary" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                Open 7 BI Charts ↗
              </Link>
              <Link href="/horizon-3d" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                3D Skyline ↗
              </Link>
              <Link href="/water-grid" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                Water Grid ↗
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {portfolio.slice(0, 10).map((item) => {
              const col = TYPE_COLORS[item.type];
              return (
                <div key={`bar-${item.id}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 260px) 1fr 56px', gap: 12, alignItems: 'center' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </div>
                  <div style={{ height: 11, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                    <div style={{ width: `${item.progressPct}%`, height: '100%', background: col, borderRadius: 999 }} />
                  </div>
                  <strong style={{ fontSize: 12.5, textAlign: 'right', color: col }}>{item.progressPct}%</strong>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statewide AP Projects Space (Govt, Private, PPP, Regional) */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">COMPLETE ANDHRA PRADESH PROJECTS SPACE ({portfolio.length} SHOWN)</span>
            <h2>Government, Private Corporate, PPP &amp; Regional Projects</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="search"
              className="ap-input"
              placeholder="Search Google AI, Polavaram, Kia, Sri City, SCoR..."
              value={projectQuery}
              onChange={(e) => setProjectQuery(e.target.value)}
              style={{ width: 250, fontSize: 13 }}
            />
            <select
              aria-label="Filter projects by AP region"
              className="ap-select"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              {['All', 'Amaravati Capital', 'Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema', 'Multi-District'].map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All AP Regions' : r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="ap-tabs" style={{ marginBottom: 18 }}>
          {(['All', 'Government', 'Private & Corporate', 'PPP / Corridors', 'Regional & Civic'] as const).map((t) => (
            <button key={t} type="button" className={`ap-tab-btn ${projectType === t ? 'active' : ''}`} onClick={() => setProjectType(t)}>
              {t}
            </button>
          ))}
        </div>

        {autoOrders.length > 0 && (
          <div className="ap-card" style={{ padding: 14, marginBottom: 16, display: 'grid', gap: 8, borderLeft: '4px solid #0f766e' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span className="ap-eyebrow" style={{ margin: 0 }}>
                AUTO-PILOT WATCHER · {autoSignalsCount} MILESTONE SIGNALS · {autoOrders.length} RECENT GOs / TENDERS
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>Auto-refreshed daily from official RSS &amp; AP portals</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
              {autoOrders.slice(0, 4).map((o) => (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--ap-line)', textDecoration: 'none', color: 'inherit', fontSize: 12 }}
                >
                  <strong style={{ color: '#0f766e', display: 'block', fontSize: 10.5 }}>
                    {o.kind} · {o.district}
                  </strong>
                  <span>{o.title}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="ap-grid-2">
          {portfolio.map((proj) => {
            const col = TYPE_COLORS[proj.type];
            return (
              <article key={proj.id} className="ap-card" style={{ padding: 18, display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: `${col}1d`, color: col, fontSize: 11, fontWeight: 800 }}>
                        {proj.type}
                      </span>
                      <span className="ap-chip-pill">{proj.region}</span>
                      <span className="ap-chip-pill">{proj.district}</span>
                    </div>
                    <h3 style={{ margin: '4px 0 2px', fontSize: 17 }}>{proj.title}</h3>
                    <small style={{ color: 'var(--ap-muted)' }}>
                      {proj.agency} · <strong>{proj.outlayLabel}</strong> · {proj.stage}
                    </small>
                  </div>
                  <strong style={{ fontSize: 20, color: col }}>{proj.progressPct}%</strong>
                </div>

                <div style={{ height: 8, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                  <div style={{ width: `${proj.progressPct}%`, height: '100%', background: col }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                  <div style={{ padding: 8, borderRadius: 9, background: 'rgba(16,185,129,0.07)' }}>
                    <strong style={{ color: '#10b981' }}>Done ✓</strong>
                    <div style={{ marginTop: 3, color: 'var(--ap-ink-soft)' }}>{proj.doneSummary}</div>
                  </div>
                  <div style={{ padding: 8, borderRadius: 9, background: 'rgba(245,158,11,0.07)' }}>
                    <strong style={{ color: '#d97706' }}>Left ○</strong>
                    <div style={{ marginTop: 3, color: 'var(--ap-ink-soft)' }}>{proj.leftSummary}</div>
                  </div>
                </div>

                <div className="ap-card-foot">
                  <Link href={proj.href} style={{ fontWeight: 700, fontSize: 12.5 }}>
                    Open Module View →
                  </Link>
                  <a href={proj.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
                    {proj.sourceLabel} ↗
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Complete Platform Features Directory inside Projects Space */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">ALL APDI PLATFORM CAPABILITIES ({featuresFiltered.length})</span>
            <h2>Complete APDI Feature Suite</h2>
          </div>
          <input
            type="search"
            className="ap-input"
            placeholder="Filter features (3D, Map, Delimitation, AI, Tourism)..."
            value={featureQuery}
            onChange={(e) => setFeatureQuery(e.target.value)}
            style={{ width: 280, fontSize: 13 }}
          />
        </div>
        <div className="ap-grid-3">
          {featuresFiltered.map((feat) => (
            <Link key={feat.route} href={feat.route} className="ap-card" style={{ padding: 16, display: 'grid', gap: 6, textDecoration: 'none', color: 'inherit' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 15, color: 'var(--ap-ink)' }}>{feat.title} →</strong>
                <span className="ap-chip-pill">{feat.tag}</span>
              </div>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ap-ink-soft)', lineHeight: 1.5 }}>{feat.highlight}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Execution Gantt Tracker */}
      <section className="ap-section" style={{ marginTop: 10 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">EXECUTION GANTT TRACKER</span>
            <h2>Milestone Completion Pipeline</h2>
          </div>
          <button type="button" className="ap-link-more" onClick={() => setHubTab('2047')}>
            2047 Anchor Mega-Hubs ↗
          </button>
        </div>

        <div className="ap-grid-2">
          {gantt.map((item) => {
            const gov = MEGA_PROJECT_STEPS.find((m) => m.projectId === item.id);
            const r = 20;
            const circ = 2 * Math.PI * r;
            const dash = circ * (1 - item.progressPct / 100);
            return (
              <article key={item.id} className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'grid', gap: 4 }}>
                    <span className="ap-card-meta">
                      {item.district} · {item.window} {gov ? `· ${gov.outlayLabel}` : ''}
                    </span>
                    <h3 style={{ margin: 0, fontSize: 17.5 }}>{item.title}</h3>
                    {gov && (
                      <small style={{ color: 'var(--ap-muted)', fontSize: 12 }}>
                        Nodal: <strong>{gov.nodalAgency}</strong> · {gov.corridor}
                      </small>
                    )}
                  </div>
                  <svg width="54" height="54" viewBox="0 0 54 54" aria-label={`${item.progressPct}% complete`} style={{ flexShrink: 0 }}>
                    <circle cx="27" cy="27" r={r} fill="none" stroke="var(--ap-line)" strokeWidth="5" />
                    <circle
                      cx="27"
                      cy="27"
                      r={r}
                      fill="none"
                      stroke="#0d9488"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dash}
                      transform="rotate(-90 27 27)"
                    />
                    <text x="27" y="31" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor">
                      {item.progressPct}%
                    </text>
                  </svg>
                </div>

                <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)' }}>
                  <strong>{item.status}:</strong> {item.milestone}
                </p>

                {gov && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 6 }}>
                    {gov.steps.map((s) => (
                      <div
                        key={s.label}
                        style={{
                          padding: '6px 9px',
                          borderRadius: 9,
                          border: '1px solid var(--ap-line)',
                          background: s.done ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                          fontSize: 11.5,
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 6,
                        }}
                      >
                        <span>
                          {s.done ? '✓' : '○'} {s.label}
                        </span>
                        <strong style={{ color: s.done ? 'var(--ap-teal-dark)' : 'var(--ap-muted)', whiteSpace: 'nowrap' }}>
                          {s.quarter}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* AP Governance & Cabinet Policies Tracker */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">CABINET DECISIONS &amp; STATUTORY MISSIONS</span>
            <h2>AP Governance Policies &amp; Policy Tracker ({policies.length})</h2>
          </div>
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {(['all', 'Policy Active', 'Execution'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`ap-tab-btn ${policyStatus === st ? 'active' : ''}`}
                onClick={() => setPolicyStatus(st)}
              >
                {st === 'all' ? 'All Policies' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="ap-grid-3">
          {policies.map((pol) => (
            <article key={pol.id} className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <span className="ap-card-meta">{pol.department}</span>
                <span className="ap-chip-pill">{pol.status}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>{pol.title}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)' }}>{pol.impactSummary}</p>
              <div className="ap-card-foot">
                <span style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>Scope: {pol.districtScope}</span>
                <a href={pol.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {pol.sourceLabel} ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Ports, Airports & Strategic GPS Infra */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">GEO-REFERENCED ASSETS</span>
            <h2>Airports, Seaports &amp; Industrial Nodes ({infraPins.length})</h2>
          </div>
        </div>

        <div className="ap-tabs" style={{ marginBottom: 18 }}>
          {(
            [
              ['all', 'All Infrastructure'],
              ['airport', 'Airports'],
              ['port', 'Seaports'],
              ['future', 'Mega Hubs'],
            ] as const
          ).map(([k, lbl]) => (
            <button key={k} type="button" className={`ap-tab-btn ${pinFilter === k ? 'active' : ''}`} onClick={() => setPinFilter(k)}>
              {lbl}
            </button>
          ))}
        </div>

        <div className="ap-grid-3">
          {infraPins.map((pin) => (
            <article key={pin.id} className="ap-card">
              <div className="ap-card-media-sm">
                <APSmartImage src={getDistrictMedia(pin.district)} alt={pin.name} district={pin.district} />
                <span className="ap-card-badge">{pin.badge}</span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">
                  {pin.district} ({pin.lat.toFixed(2)}°N, {pin.lon.toFixed(2)}°E)
                </span>
                <h3>{pin.name}</h3>
                <p>{pin.summary}</p>
                <div className="ap-card-foot">
                  <button
                    type="button"
                    onClick={() => setSelectedDistrict(pin.district)}
                    className="ap-chip-btn"
                    style={{ padding: '3px 9px', fontSize: 11 }}
                  >
                    Filter {pin.district}
                  </button>
                  <Link href={pin.href}>Explore →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Backend DB Projects */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">BACKEND PIPELINE RECORDS</span>
            <h2>Verified Infrastructure &amp; Tech Records</h2>
          </div>
        </div>
        <div className="ap-card" style={{ padding: 20 }}>
          <DevelopmentRecords area="projects" />
        </div>
      </section>

      {/* Live Infrastructure Headlines */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE RSS INFRASTRUCTURE FEED</span>
            <h2>Recent Construction &amp; Connectivity Updates</h2>
          </div>
        </div>
        <APDaily section="projects" embedded />
      </section>

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic="Polavaram Prakasam Barrage Visakhapatnam Port Bhogapuram"
          limit={6}
          compact
          title="Ports, Airports & Dam Corridors (Live Wikimedia Media)"
        />
      </section>
    </main>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<main className="ap-portal">Loading AP Projects &amp; 2047 Hub…</main>}>
      <ProjectsPageInner />
    </Suspense>
  );
}
