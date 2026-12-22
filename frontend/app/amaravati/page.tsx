'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import Amaravati3DDiagram from '../../components/Amaravati3DDiagram';
import AmaravatiMasterplanMap from '../../components/AmaravatiMasterplanMap';
import AmaravatiProjectDrawer from '../../components/AmaravatiProjectDrawer';
import AnimatedNumber from '../../components/AnimatedNumber';
import APSmartImage from '../../components/APSmartImage';
import AudioBriefButton from '../../components/AudioBriefButton';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import {
  AMARAVATI_CAPITAL_SUMMARY,
  AMARAVATI_POOLED_VILLAGES,
  AMARAVATI_PROJECTS,
  AMARAVATI_THEME_CITIES,
  AMARAVATI_TIMELINE_PHASES,
  AMARAVATI_TRACKING_CADENCE,
  type AmaravatiCategory,
  type AmaravatiProject,
  type AmaravatiStage,
} from '../../lib/apAmaravati';

type TrackerData = {
  live: boolean;
  checkedAt: string;
  cadence: string;
  headlines: Array<{ id: string; title: string; url: string; source: string; published: string | null; topic: string }>;
  officialSnapshots: Array<{ id: string; title: string; source_url: string; source_name: string; collected_at: string | null }>;
  discoveredLinks: Array<{ id: string; title: string; source_url: string; source_key: string; status: string }>;
  dbDevelopments: Array<{ id: string; title: string; district: string | null; status: string; summary: string }>;
};

type OverrideMap = Record<string, { progressPct: number; stage?: string; weeklyNote?: string; updatedAt: string }>;

const CAT_COLORS: Record<AmaravatiCategory, string> = {
  Government: '#0f766e',
  'Private & Institutional': '#6d28d9',
  'Other Main': '#b45309',
  'Civic & Heritage': '#047857',
};

function avgPct(items: AmaravatiProject[]) {
  if (!items.length) return 0;
  return Math.round(items.reduce((s, p) => s + p.progressPct, 0) / items.length);
}

export default function AmaravatiCapitalPage() {
  const [category, setCategory] = useState<'All' | AmaravatiCategory>('All');
  const [themeFilter, setThemeFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [villageQuery, setVillageQuery] = useState('');
  const [mandalFilter, setMandalFilter] = useState<'All' | 'Thullur' | 'Mangalagiri' | 'Tadepalle'>('All');
  const [timelineIdx, setTimelineIdx] = useState<number>(3);
  const [selectedId, setSelectedId] = useState<string>('amv-secretariat-towers');
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [tracker, setTracker] = useState<TrackerData | null>(null);
  const [overrides, setOverrides] = useState<OverrideMap>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pParam = params.get('project');
    if (pParam && AMARAVATI_PROJECTS.some((p) => p.id === pParam)) {
      setDrawerId(pParam);
      setSelectedId(pParam);
    }

    let cancelled = false;
    fetch('/api/amaravati-tracker')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) setTracker(d);
      })
      .catch(() => {});

    fetch('/api/amaravati-overrides', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.overrides) setOverrides(d.overrides);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const projectsList = useMemo<AmaravatiProject[]>(() => {
    return AMARAVATI_PROJECTS.map((p) => {
      const ov = overrides[p.id];
      if (!ov) return p;
      return {
        ...p,
        progressPct: Number.isFinite(ov.progressPct) ? ov.progressPct : p.progressPct,
        stage: (ov.stage as AmaravatiStage) || p.stage,
        weeklyNote: ov.weeklyNote,
        updatedAt: ov.updatedAt,
      };
    });
  }, [overrides]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projectsList.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (themeFilter !== 'All' && p.themeCity !== themeFilter) return false;
      if (
        q &&
        !`${p.title} ${p.themeCity} ${p.locationNode} ${p.agency} ${p.architect} ${p.contractors} ${p.summary} ${p.doneItems.join(' ')} ${p.leftItems.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [projectsList, category, themeFilter, search]);

  const villagesFiltered = useMemo(() => {
    const q = villageQuery.trim().toLowerCase();
    return AMARAVATI_POOLED_VILLAGES.filter((v) => {
      if (mandalFilter !== 'All' && v.mandal !== mandalFilter) return false;
      if (q && !`${v.name} ${v.mandal} ${v.lpsZone} ${v.themeCity} ${v.highlight}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [villageQuery, mandalFilter]);

  const govProjects = useMemo(() => projectsList.filter((p) => p.category === 'Government'), [projectsList]);
  const privateProjects = useMemo(() => projectsList.filter((p) => p.category === 'Private & Institutional'), [projectsList]);
  const otherProjects = useMemo(
    () => projectsList.filter((p) => p.category === 'Other Main' || p.category === 'Civic & Heritage'),
    [projectsList]
  );

  const overallPct = avgPct(projectsList);
  const govPct = avgPct(govProjects);
  const privatePct = avgPct(privateProjects);
  const otherPct = avgPct(otherProjects);

  const drawerProject = useMemo(
    () => (drawerId ? projectsList.find((p) => p.id === drawerId) || null : null),
    [drawerId, projectsList]
  );

  const syncUrlProject = (id: string | null) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('project', id);
    else url.searchParams.delete('project');
    window.history.replaceState({}, '', url.pathname + url.search);
  };

  const openProjectDossier = (p: AmaravatiProject) => {
    setSelectedId(p.id);
    setDrawerId(p.id);
    syncUrlProject(p.id);
  };

  const closeProjectDossier = () => {
    setDrawerId(null);
    syncUrlProject(null);
  };

  const cycleDrawer = (dir: -1 | 1) => {
    if (!drawerProject) return;
    const idx = projectsList.findIndex((p) => p.id === drawerProject.id);
    const nextIdx = (idx + dir + projectsList.length) % projectsList.length;
    const target = projectsList[nextIdx];
    openProjectDossier(target);
  };

  const exportCsv = () => {
    const header = [
      'ID',
      'Title',
      'Category',
      'Theme City',
      'Location',
      'Architect',
      'Contractors',
      'Outlay',
      'Progress %',
      'Stage',
      'Target Window',
      'Done Highlights',
      'Remaining Work',
      'Live Admin Note',
    ];
    const rows = filtered.map((p) => [
      p.id,
      `"${p.title.replace(/"/g, '""')}"`,
      p.category,
      p.themeCity,
      `"${p.locationNode}"`,
      `"${p.architect}"`,
      `"${p.contractors}"`,
      `"${p.costLabel}"`,
      String(p.progressPct),
      p.stage,
      `"${p.targetWindow}"`,
      `"${p.doneItems.join(' | ').replace(/"/g, '""')}"`,
      `"${p.leftItems.join(' | ').replace(/"/g, '""')}"`,
      `"${(p.weeklyNote || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `amaravati-projects-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const designMatches = useMemo(
    () =>
      projectsList.filter((p) =>
        [
          'amv-assembly',
          'amv-secretariat-towers',
          'amv-high-court',
          'amv-srm-ap',
          'amv-happy-nest',
          'amv-quantum-valley',
        ].includes(p.id)
      ),
    [projectsList]
  );

  const activePhase = AMARAVATI_TIMELINE_PHASES[timelineIdx] || AMARAVATI_TIMELINE_PHASES[3];

  return (
    <main className="ap-portal">
      {/* Flagship Amaravati Hero Banner */}
      <section
        className="ap-sat-banner"
        style={{
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="APCRDA (crda.ap.gov.in)" href={AMARAVATI_CAPITAL_SUMMARY.officialPortal} />
            <SourceBadge tier="Live API" label="Daily RSS + Redis Live Overrides" href="/admin" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#99f6e4' }}>
            PEOPLE&apos;S CAPITAL COMMAND · 217 SQ KM CORE · 9 THEME CITIES · 29 POOLED VILLAGES
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 3.8vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Amaravati Capital Intelligence &amp; Blueprint Ledger
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '68ch', margin: '0 0 16px', fontSize: 14.5, lineHeight: 1.6 }}>
            Click any project to open its full architectural &amp; engineering dossier: real Wikimedia site/construction photos, Esri satellite aerial coordinates, 3D models, Foster + Partners &amp; Genesis Planners designs, EPC contractors, Done vs. Left milestones, and live weekly tracking.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton
              label="Listen Brief"
              text={`Amaravati Capital Command tracks ${projectsList.length} packages across Government, Private Institutional, and Civil Infrastructure averaging ${overallPct} percent completion, anchored by ${AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} revived APCRDA projects and Quantum Valley.`}
            />
            <a href={AMARAVATI_CAPITAL_SUMMARY.officialPortal} target="_blank" rel="noopener noreferrer" className="ap-btn ap-btn-teal">
              APCRDA Official Portal ↗
            </a>
            <a href={AMARAVATI_CAPITAL_SUMMARY.fosterUrl} target="_blank" rel="noopener noreferrer" className="ap-btn">
              Foster + Partners Renders ↗
            </a>
            <Link href="/admin" className="ap-btn">
              Update % Live (/admin)
            </Link>
            <button type="button" onClick={exportCsv} className="ap-btn">
              Export CSV ↓
            </button>
          </div>
        </div>

        {/* Hero Visual (Real Site Photo + Metrics) */}
        <div style={{ position: 'relative', zIndex: 1, display: 'grid', gap: 12 }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.14)', background: '#0b1220' }}>
            <div style={{ position: 'relative', height: 220 }}>
              <APSmartImage
                src="https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Highcourt_of_AP.jpg/1280px-Highcourt_of_AP.jpg"
                alt="High Court of Andhra Pradesh at Nelapadu, Amaravati"
                caption="High Court of Andhra Pradesh at Amaravati (Wikimedia Commons)"
              />
            </div>
            <div style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#e2e8f0', fontSize: 12.5 }}>
              <span>High Court · 5 Secretariat Towers · Assembly Spire</span>
              <strong style={{ color: '#5eead4' }}>{overallPct}% Avg Core Progress</strong>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              ['Government (10)', govPct, '#5eead4'],
              ['Private & Edu (6)', privatePct, '#c4b5fd'],
              ['Other & Civic (6)', otherPct, '#fcd34d'],
            ].map(([lbl, pct, col]) => (
              <div
                key={String(lbl)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#f8fafc',
                }}
              >
                <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{lbl}</div>
                <strong style={{ fontSize: 20, color: String(col) }}>{pct}%</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capital Macro KPI Strip */}
      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Revived APCRDA Portfolio</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} suffix=" Works" />
          </div>
          <div className="ap-kpi-sub">{AMARAVATI_CAPITAL_SUMMARY.revivedOutlayLabel}</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Deep-Dive Projects</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={projectsList.length} suffix=" Packages" />
          </div>
          <div className="ap-kpi-sub">Shareable Deep-Links + PNG Card Export</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Land Pooling Scheme</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={AMARAVATI_CAPITAL_SUMMARY.pooledVillages} suffix=" Villages" />
          </div>
          <div className="ap-kpi-sub">{AMARAVATI_CAPITAL_SUMMARY.pooledAcres} Acres · 9 Theme Cities</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Trunk Grid + ORR</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={AMARAVATI_CAPITAL_SUMMARY.trunkGridKm + AMARAVATI_CAPITAL_SUMMARY.orrKm} suffix=" km" />
          </div>
          <div className="ap-kpi-sub">350 km E/N Grid + 195 km 6-Lane ORR</div>
        </div>
      </section>

      {/* Interactive Amaravati Masterplan + Esri Satellite Map */}
      <section className="ap-section">
        <AmaravatiMasterplanMap
          selectedId={selectedId}
          activeCategory={category}
          projectsList={projectsList}
          onSelectProject={(p) => openProjectDossier(p)}
        />
      </section>

      {/* Interactive 3D Isometric Complex Diagram */}
      <section className="ap-section">
        <Amaravati3DDiagram projectsList={projectsList} onSelect={(p) => openProjectDossier(p)} />
      </section>

      {/* Execution Timeline Scrubber (2014 -> 2028) */}
      <section className="ap-section">
        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span className="ap-eyebrow">CAPITAL EVOLUTION TIMELINE (2014 – 2028 TARGET)</span>
              <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>Interactive Phase Scrubber</h2>
            </div>
            <span className="ap-chip-pill">{activePhase.window} · Milestone Velocity {activePhase.milestonePct}%</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
            {AMARAVATI_TIMELINE_PHASES.map((ph, idx) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => setTimelineIdx(idx)}
                className={`ap-tab-btn ${timelineIdx === idx ? 'active' : ''}`}
                style={{ textAlign: 'left', display: 'grid', gap: 2 }}
              >
                <span style={{ fontSize: 10.5, opacity: 0.78 }}>{ph.window}</span>
                <strong style={{ fontSize: 12.5 }}>{ph.title.split('&')[0].trim().slice(0, 28)}</strong>
              </button>
            ))}
          </div>

          <div style={{ padding: 14, borderRadius: 10, background: 'var(--ap-bg)', border: '1px solid var(--ap-line)', display: 'grid', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 17 }}>{activePhase.title}</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{activePhase.summary}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {activePhase.keyOutputs.map((out) => (
                <span key={out} className="ap-chip-pill">
                  ✓ {out}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Design Vision vs Real Site / 3D Model Match */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">DESIGN IMAGES VS. ACTUAL SITE &amp; 3D MODELS</span>
            <h2>Architectural Designs, Real Site Photos &amp; Execution Match</h2>
            <p>
              Real Wikimedia site/construction photos and 3D architectural models paired with official Foster + Partners, Perkins&amp;Will, and Genesis Planners design portals.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/horizon-3d" className="ap-link-more">
              Statewide 3D Skyline ↗
            </Link>
            <Link href="/gallery" className="ap-link-more">
              Real Photo Atlas ↗
            </Link>
          </div>
        </div>

        <div className="ap-grid-2">
          {designMatches.map((p) => (
            <article key={`match-${p.id}`} className="ap-card" style={{ padding: 18, display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <span className="ap-card-meta">
                    {p.architect} · {p.themeCity}
                  </span>
                  <h3 style={{ margin: '2px 0 0', fontSize: 17 }}>{p.title}</h3>
                </div>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 8,
                    background: `${CAT_COLORS[p.category]}1a`,
                    color: CAT_COLORS[p.category],
                    fontWeight: 800,
                    fontSize: 12.5,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {p.progressPct}% Built
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--ap-line)', background: '#0b1220' }}>
                  <div style={{ position: 'relative', height: 150 }}>
                    <APSmartImage src={p.leadPhotoUrl} alt={`${p.title} site or model photo`} aiConcept={!p.leadPhotoIsReal} />
                  </div>
                  <div style={{ padding: '6px 10px', fontSize: 11, color: '#5eead4', fontWeight: 700 }}>
                    {p.leadPhotoIsReal ? 'Real Site / 3D Model Photo' : 'Target 3D Concept (AI Visual)'}
                  </div>
                </div>
                <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--ap-line)', background: '#0b1220' }}>
                  <div style={{ position: 'relative', height: 150 }}>
                    <APSmartImage
                      src={p.mediaGallery[1]?.url || p.conceptImage}
                      alt={`${p.title} architectural vision`}
                      aiConcept={p.mediaGallery[1]?.aiConcept ?? true}
                    />
                  </div>
                  <div style={{ padding: '6px 10px', fontSize: 11, color: '#cbd5e1', fontWeight: 700 }}>
                    {p.mediaGallery[1]?.kind || 'Design Concept Render'}
                  </div>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: 12.8, color: 'var(--ap-ink-soft)' }}>
                <strong>Design &amp; Contractors:</strong> {p.designVision} <em>(EPC: {p.contractors})</em>
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                <div style={{ padding: 8, borderRadius: 8, background: 'rgba(16,185,129,0.08)' }}>
                  <strong style={{ color: '#047857' }}>Done ✓</strong>
                  <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{p.doneItems[0]}</div>
                </div>
                <div style={{ padding: 8, borderRadius: 8, background: 'rgba(217,119,6,0.08)' }}>
                  <strong style={{ color: '#b45309' }}>Left ○</strong>
                  <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{p.leftItems[0]}</div>
                </div>
              </div>

              <div className="ap-card-foot">
                <button type="button" onClick={() => openProjectDossier(p)} className="ap-chip-btn primary">
                  Open Blueprint &amp; Gallery →
                </button>
                <a href={p.designGalleryLinks[0]?.url || p.officialRefUrl} target="_blank" rel="noopener noreferrer">
                  {p.designGalleryLinks[0]?.label || p.officialRefLabel} ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Complete Categorized Project Ledger */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">COMPLETE AMARAVATI PROJECT LEDGER ({filtered.length} PACKAGES)</span>
            <h2>Government, Private &amp; Civic Projects: Click Any Project for Full Dossier</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="search"
              className="ap-input"
              placeholder="Search Secretariat, Happy Nest, VIT, L&T, NCC, ORR..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 280, fontSize: 13 }}
            />
            <select
              aria-label="Filter by Amaravati Theme City"
              className="ap-select"
              value={themeFilter}
              onChange={(e) => setThemeFilter(e.target.value)}
            >
              <option value="All">All 9 Theme Cities</option>
              {AMARAVATI_THEME_CITIES.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="ap-tabs" style={{ marginBottom: 18 }}>
          {(
            [
              ['All', `All Projects (${projectsList.length})`],
              ['Government', `Government (${govProjects.length})`],
              ['Private & Institutional', `Private & Institutional (${privateProjects.length})`],
              ['Other Main', 'Other Main (Flood, ORR, Bridges, Rail)'],
              ['Civic & Heritage', 'Civic & Heritage'],
            ] as const
          ).map(([k, lbl]) => (
            <button key={k} type="button" className={`ap-tab-btn ${category === k ? 'active' : ''}`} onClick={() => setCategory(k)}>
              {lbl}
            </button>
          ))}
        </div>

        <div className="ap-grid-2">
          {filtered.map((p) => {
            const col = CAT_COLORS[p.category];
            return (
              <article key={p.id} className="ap-card" style={{ padding: 0, overflow: 'hidden', display: 'grid' }}>
                <div style={{ position: 'relative', height: 155, background: '#0b1220', cursor: 'pointer' }} onClick={() => openProjectDossier(p)}>
                  <APSmartImage src={p.leadPhotoUrl} alt={p.title} aiConcept={!p.leadPhotoIsReal} />
                </div>
                <div style={{ padding: 18, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span style={{ padding: '2px 8px', borderRadius: 6, background: `${col}18`, color: col, fontSize: 11, fontWeight: 700 }}>
                          {p.category}
                        </span>
                        <span className="ap-chip-pill">{p.themeCity}</span>
                        <span className="ap-chip-pill">{p.stage}</span>
                        {p.weeklyNote && <span className="ap-chip-pill">Live Updated</span>}
                      </div>
                      <h3 style={{ margin: '4px 0 2px', fontSize: 17, cursor: 'pointer' }} onClick={() => openProjectDossier(p)}>
                        {p.title}
                      </h3>
                      <small style={{ color: 'var(--ap-muted)' }}>
                        {p.locationNode} · EPC: <strong>{p.contractors}</strong> · {p.dimensions.floorsOrStructure}
                      </small>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <strong style={{ fontSize: 21, color: col }}>{p.progressPct}%</strong>
                      <div style={{ fontSize: 10.5, color: 'var(--ap-muted)' }}>{100 - p.progressPct}% left</div>
                    </div>
                  </div>

                  <div style={{ height: 8, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                    <div style={{ width: `${p.progressPct}%`, height: '100%', background: col, borderRadius: 999 }} />
                  </div>

                  {p.weeklyNote ? (
                    <p style={{ margin: 0, fontSize: 12.5, padding: '7px 10px', borderRadius: 8, background: 'rgba(15,118,110,0.08)', color: 'var(--ap-ink)' }}>
                      <strong>Field Note:</strong> {p.weeklyNote}
                    </p>
                  ) : (
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.5 }}>{p.summary}</p>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8, fontSize: 12 }}>
                    <div style={{ padding: 9, borderRadius: 8, border: '1px solid rgba(16,185,129,0.24)', background: 'rgba(16,185,129,0.05)' }}>
                      <strong style={{ color: '#047857' }}>Done ✓</strong>
                      <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{p.doneItems[0]}</div>
                    </div>
                    <div style={{ padding: 9, borderRadius: 8, border: '1px solid rgba(217,119,6,0.24)', background: 'rgba(217,119,6,0.05)' }}>
                      <strong style={{ color: '#b45309' }}>Left ○</strong>
                      <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{p.leftItems[0]}</div>
                    </div>
                  </div>

                  <div className="ap-card-foot">
                    <button type="button" onClick={() => openProjectDossier(p)} className="ap-chip-btn primary">
                      Inspect Blueprint &amp; Gallery ({p.mediaGallery.length}) →
                    </button>
                    <a href={p.officialRefUrl} target="_blank" rel="noopener noreferrer">
                      {p.officialRefLabel} ↗
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 29-Village Land Pooling Scheme Explorer */}
      <section className="ap-section">
        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span className="ap-eyebrow">LAND POOLING SCHEME DIRECTORY ({villagesFiltered.length} OF 29 HABITATIONS)</span>
              <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>29 Pooled Villages Explorer (Thullur · Mangalagiri · Tadepalle)</h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="search"
                className="ap-input"
                placeholder="Search village, zone, university..."
                value={villageQuery}
                onChange={(e) => setVillageQuery(e.target.value)}
                style={{ width: 220, fontSize: 12.5 }}
              />
              {(['All', 'Thullur', 'Mangalagiri', 'Tadepalle'] as const).map((m) => (
                <button key={m} type="button" className={`ap-chip-btn ${mandalFilter === m ? 'primary' : ''}`} onClick={() => setMandalFilter(m)}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: 'auto', maxHeight: 340, overflowY: 'auto' }}>
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Village / Habitation</th>
                  <th>Mandal</th>
                  <th>LPS Zone</th>
                  <th>Theme City</th>
                  <th>Key Projects &amp; Role</th>
                </tr>
              </thead>
              <tbody>
                {villagesFiltered.map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.name}</strong></td>
                    <td>{v.mandal}</td>
                    <td><code>{v.lpsZone}</code></td>
                    <td>{v.themeCity}</td>
                    <td style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)' }}>{v.highlight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Daily / Weekly Tracking Architecture & Live Feed */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">DAILY &amp; WEEKLY AUTOMATIC TRACKING ENGINE</span>
            <h2>Live Amaravati Tracker (RSS + Daily APCRDA Crawl + Redis Overrides)</h2>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link href="/admin" className="ap-link-more">
              Update % in Admin ↗
            </Link>
            <Link href="/admin/discovery-workflow" className="ap-link-more">
              Admin Discovery Desk ↗
            </Link>
          </div>
        </div>

        <div className="ap-grid-3" style={{ marginBottom: 18 }}>
          {AMARAVATI_TRACKING_CADENCE.map((c) => (
            <article key={c.title} className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <span className="ap-chip-pill" style={{ width: 'fit-content' }}>
                {c.cadence}
              </span>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>{c.title}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{c.detail}</p>
              <small style={{ color: 'var(--ap-teal-dark)', fontFamily: 'var(--ap-font-mono)', fontSize: 11 }}>{c.source}</small>
            </article>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
          <div className="ap-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 17 }}>
              Live Amaravati News &amp; Construction Updates ({tracker?.headlines?.length || 0})
            </h3>
            {tracker?.headlines?.length ? (
              <ul className="atlas-timeline" style={{ margin: 0 }}>
                {tracker.headlines.slice(0, 10).map((h) => (
                  <li key={h.id}>
                    <a href={h.url} target="_blank" rel="noopener noreferrer">
                      {h.title} ↗
                    </a>
                    <small>
                      {h.topic} · {h.source}
                      {h.published ? ` · ${new Date(h.published).toLocaleDateString('en-IN')}` : ''}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'var(--ap-muted)', fontSize: 13 }}>
                {tracker ? 'No matching Amaravati RSS headlines in the current window.' : 'Loading live Amaravati RSS pulse…'}
              </p>
            )}
          </div>

          <div className="ap-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 17 }}>
              APCRDA &amp; Official Portal Links in Supabase ({(tracker?.officialSnapshots?.length || 0) + (tracker?.discoveredLinks?.length || 0)})
            </h3>
            {tracker?.discoveredLinks?.length || tracker?.officialSnapshots?.length ? (
              <ul className="atlas-timeline" style={{ margin: 0 }}>
                {tracker.officialSnapshots.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <a href={s.source_url} target="_blank" rel="noopener noreferrer">
                      {s.title} ↗
                    </a>
                    <small>Snapshot · {s.source_name}</small>
                  </li>
                ))}
                {tracker.discoveredLinks.slice(0, 8).map((l) => (
                  <li key={l.id}>
                    <a href={l.source_url} target="_blank" rel="noopener noreferrer">
                      {l.title} ↗
                    </a>
                    <small>Discovered link ({l.source_key}) · {l.status}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <div style={{ display: 'grid', gap: 10, fontSize: 13, color: 'var(--ap-ink-soft)' }}>
                <p style={{ margin: 0 }}>
                  Official APCRDA portal (crda.ap.gov.in) is wired into the daily 08:00 IST GitHub Actions crawler. As snapshots accumulate, newly discovered tender &amp; press links appear here automatically.
                </p>
                <a href={AMARAVATI_CAPITAL_SUMMARY.officialPortal} target="_blank" rel="noopener noreferrer" className="ap-btn ap-btn-teal" style={{ width: 'fit-content' }}>
                  Browse APCRDA Live Portal ↗
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Real Wikimedia Photography */}
      <section className="ap-section">
        <LivePhotoGallery
          district="Guntur"
          topic="Amaravati Prakasam Barrage Undavalli Stupa"
          limit={6}
          compact
          title="Amaravati, Krishna River & Heritage (Live Wikimedia Media)"
        />
      </section>

      {/* Interactive Deep-Dive Modal Dossier */}
      <AmaravatiProjectDrawer
        project={drawerProject}
        onClose={closeProjectDossier}
        onPrev={() => cycleDrawer(-1)}
        onNext={() => cycleDrawer(1)}
        headlines={tracker?.headlines || []}
      />
    </main>
  );
}
