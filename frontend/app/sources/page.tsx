'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../../lib/apElectoral';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';
import {
  AP_DATA_SOURCES,
  DATA_PIPELINE_STAGES,
  type DataSourceRecord,
  type SourceTrustTier,
} from '../../lib/apDataSources';
import { safeExternal } from '../../lib/liveFeed';

type CatalogApiResponse = {
  backendReachable: boolean;
  backendCatalog?: {
    governancePolicy?: string;
    activeAllowlist?: Array<{ key: string; name: string; url: string; scope: string }>;
    optInGovernmentPortals?: Array<{ key: string; name: string; url: string; scope: string }>;
  } | null;
};

export default function DataSourcesPage() {
  const { showToast } = useDistrictFilter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [tier, setTier] = useState<'All' | SourceTrustTier>('All');
  const [catalogMeta, setCatalogMeta] = useState<CatalogApiResponse | null>(null);
  const [weatherLive, setWeatherLive] = useState<boolean | null>(null);
  const [newsLive, setNewsLive] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/data-sources')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled && j) setCatalogMeta(j);
      })
      .catch(() => {});

    fetch('/api/ap-weather?district=Guntur')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled) setWeatherLive(Boolean(j?.live));
      })
      .catch(() => {
        if (!cancelled) setWeatherLive(false);
      });

    fetch('/api/ap-pulse')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!cancelled) setNewsLive(Boolean(j?.live));
      })
      .catch(() => {
        if (!cancelled) setNewsLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(AP_DATA_SOURCES.map((s) => s.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AP_DATA_SOURCES.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (tier !== 'All' && s.trustTier !== tier) return false;
      if (
        q &&
        !`${s.name} ${s.whatItProvides} ${s.howShownInUI} ${s.url}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, category, tier]);

  function tierBadgeStyle(t: DataSourceRecord['trustTier']) {
    if (t === 'Live API') return { bg: 'rgba(16,185,129,0.16)', color: '#10b981' };
    if (t === 'Verified Allowlist') return { bg: 'rgba(13,148,136,0.16)', color: '#0d9488' };
    if (t === 'Official Portal' || t === 'Statutory Dataset')
      return { bg: 'rgba(2,132,199,0.16)', color: '#0284c7' };
    return { bg: 'rgba(217,119,6,0.16)', color: '#d97706' };
  }

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            DATA PROVENANCE · ALLOWLIST ARCHITECTURE · UI RENDERING MAP
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Data Sources &amp; How We Display Data
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '74ch', margin: '0 0 18px', fontSize: 14.5 }}>
            Transparent audit of every upstream API, allowlisted Andhra Pradesh portal, GIS boundary layer, electoral dataset, and illustrative model powering APDI — plus how each record flows into the UI.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <span className="ap-glass-pill">
              FastAPI Backend:{' '}
              {catalogMeta === null ? 'Checking…' : catalogMeta.backendReachable ? 'Online (8000)' : 'Standalone Fallback'}
            </span>
            <span className="ap-glass-pill">
              Open-Meteo Weather: {weatherLive === null ? 'Checking…' : weatherLive ? 'Live Stream ✓' : 'Cached / Offline'}
            </span>
            <span className="ap-glass-pill">
              AP News RSS: {newsLive === null ? 'Checking…' : newsLive ? 'Live Headlines ✓' : 'Archive Fallback'}
            </span>
            <span className="ap-glass-pill">Sources Documented: {AP_DATA_SOURCES.length}</span>
          </div>
        </div>
      </section>

      {/* How Data Flows Architecture Pipeline */}
      <section style={{ marginBottom: 28 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">DATA PIPELINE FLOW</span>
            <h2>From Upstream Source to UI Screen</h2>
          </div>
        </div>
        <div className="ap-grid-4">
          {DATA_PIPELINE_STAGES.map((stage) => (
            <article key={stage.step} className="ap-card" style={{ padding: 18 }}>
              <span className="ap-card-meta" style={{ color: 'var(--ap-teal-dark)' }}>
                {stage.step}
              </span>
              <h3 style={{ margin: '8px 0 6px', fontSize: 17 }}>{stage.title}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
                {stage.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="ap-card" style={{ padding: 18, marginBottom: 22, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            aria-label="Filter data sources"
            placeholder="Search portal, API, GIS layer, weather, elections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="ap-input"
            style={{ flex: '1 1 260px' }}
          />
          <select
            aria-label="Filter by trust tier"
            value={tier}
            onChange={(e) => setTier(e.target.value as 'All' | SourceTrustTier)}
            className="ap-select"
          >
            <option value="All">All Trust Tiers</option>
            <option value="Live API">Live API</option>
            <option value="Verified Allowlist">Verified Allowlist</option>
            <option value="Official Portal">Official Portal</option>
            <option value="Statutory Dataset">Statutory Dataset</option>
            <option value="Curated & Illustrative">Curated &amp; Illustrative</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`ap-chip-btn ${category === cat ? 'primary' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Data Source Cards */}
      <section className="ap-grid-2" style={{ marginBottom: 28 }}>
        {filtered.map((src) => {
          const badge = tierBadgeStyle(src.trustTier);
          return (
            <article key={src.key} className="ap-card" style={{ padding: 20, display: 'grid', gap: 10, alignContent: 'start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="ap-card-meta">{src.category.toUpperCase()}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: badge.bg,
                    color: badge.color,
                  }}
                >
                  {src.trustTier} · {src.status}
                </span>
              </div>

              <h3 style={{ margin: 0, fontSize: 18 }}>{src.name}</h3>

              <div style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
                <strong>Data Provided:</strong> {src.whatItProvides}
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
                <strong>How It’s Displayed in UI:</strong> {src.howShownInUI}
              </div>

              <div style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>
                <strong>Update Cadence:</strong> {src.cadence}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {src.screens.map((sc) => (
                    <Link
                      key={sc.href}
                      href={sc.href}
                      className="ap-chip-btn"
                      style={{ padding: '4px 10px', fontSize: 11 }}
                    >
                      View {sc.label} →
                    </Link>
                  ))}
                </div>
                <a
                  href={safeExternal(src.url) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 12, fontWeight: 700, color: 'var(--ap-teal-dark)' }}
                >
                  Source ↗
                </a>
              </div>
            </article>
          );
        })}
      </section>

      {/* Live FastAPI Registry View (when backend reachable) */}
      {catalogMeta?.backendCatalog && (
        <section className="ap-card" style={{ padding: 22, marginBottom: 28 }}>
          <span className="ap-card-meta">LIVE BACKEND REGISTRY SNAPSHOT (/api/v1/public/sources-catalog)</span>
          <h2 style={{ margin: '6px 0 8px' }}>Allowlist &amp; Opt-In Portals</h2>
          <p style={{ fontSize: 13, color: 'var(--ap-muted)', marginTop: 0 }}>
            {catalogMeta.backendCatalog.governancePolicy}
          </p>
          <div className="ap-grid-2">
            <div>
              <strong style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Active Ingestion Allowlist</strong>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, display: 'grid', gap: 6 }}>
                {(catalogMeta.backendCatalog.activeAllowlist || []).map((a) => (
                  <li key={a.key}>
                    <strong>{a.name}</strong> — {a.scope}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <strong style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Candidate Opt-In Portals</strong>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, display: 'grid', gap: 6 }}>
                {(catalogMeta.backendCatalog.optInGovernmentPortals || []).map((a) => (
                  <li key={a.key}>
                    <strong>{a.name}</strong> — {a.scope}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Open Data Exports Center */}
      <section className="ap-card" style={{ padding: 22 }}>
        <span className="ap-card-meta">OPEN DATA EXPORT CENTER (JSON · CSV · GEOJSON)</span>
        <h2 style={{ margin: '6px 0 8px' }}>Download APDI Datasets</h2>
        <p style={{ fontSize: 13, color: 'var(--ap-muted)', marginTop: 0, marginBottom: 16 }}>
          Export verified spatial polygons, 28 district dossiers, 2024 electoral seats, and infrastructure GPS coordinates directly for research or analysis.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ap-btn ap-btn-teal"
            onClick={() => {
              const blob = new Blob([JSON.stringify(DISTRICT_DOSSIERS, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'ap-28-districts.json';
              a.click();
              URL.revokeObjectURL(url);
              showToast('✓ Downloaded ap-28-districts.json');
            }}
          >
            ⬇ 28 Districts JSON
          </button>
          <button
            type="button"
            className="ap-btn"
            onClick={() => {
              const blob = new Blob(
                [JSON.stringify({ lokSabha: LOK_SABHA_SEATS, assembly: ASSEMBLY_CONSTITUENCIES }, null, 2)],
                { type: 'application/json' }
              );
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'ap-electoral-2024.json';
              a.click();
              URL.revokeObjectURL(url);
              showToast('✓ Downloaded ap-electoral-2024.json');
            }}
          >
            ⬇ 175 MLA + 25 MP JSON
          </button>
          <button
            type="button"
            className="ap-btn"
            onClick={() => {
              const header = 'id,name,category,district,lat,lon,badge\n';
              const rows = SATELLITE_PINS.map(
                (p) => `"${p.id}","${p.name.replace(/"/g, '""')}","${p.category}","${p.district}",${p.lat},${p.lon},"${p.badge}"`
              ).join('\n');
              const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'ap-infrastructure-gps-pins.csv';
              a.click();
              URL.revokeObjectURL(url);
              showToast('✓ Downloaded ap-infrastructure-gps-pins.csv');
            }}
          >
            ⬇ Airports &amp; Ports CSV
          </button>
          <a href="/data/ap-districts-28.geojson" download="ap-districts-28.geojson" className="ap-btn">
            ⬇ 28-District Boundaries GeoJSON
          </a>
        </div>
      </section>

      {/* Methodology & Governance (consolidated from /updates) */}
      <section className="ap-section" style={{ marginTop: 22 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">METHODOLOGY &amp; DATA GOVERNANCE</span>
            <h2>Claims, GIS Projection &amp; AI Grounding</h2>
          </div>
        </div>
        <div className="ap-grid-3">
          <article className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">01 · CLAIMS &amp; STAGES</span>
            <h3>Proposals vs Realized Outcomes</h3>
            <p style={{ fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
              MoUs and announced outlays are separated from verified expenditure and grounded civil execution. Draft queue records stay labeled until source-checked.
            </p>
          </article>
          <article className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">02 · SATELLITE &amp; GIS</span>
            <h3>Esri Imagery &amp; 28-District Polygons</h3>
            <p style={{ fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
              Esri World Imagery satellite tiles are aligned via Web Mercator projection to all 28 district polygons, including Markapuram and Polavaram.
            </p>
          </article>
          <article className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">03 · TOURISM &amp; AI AGENTS</span>
            <h3>APTDC &amp; Grounded Provenance</h3>
            <p style={{ fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
              Tourism routes link directly to tourism.ap.gov.in. Multi-agent AI responses tag every claim with verifiable source provenance.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
