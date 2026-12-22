'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';

export type ToolModule = {
  href: string;
  title: string;
  summary: string;
  tag: string;
  group: 'Core & People' | 'Maps & Environment' | 'Economy & Governance' | 'UAE Twin' | 'AI & Sources';
};

export const ALL_APDI_MODULES: ToolModule[] = [
  { href: '/', title: 'AP Portal & Atlas', summary: 'Flagship overview, map & live telemetry', tag: 'HOME', group: 'Core & People' },
  { href: '/showcase', title: 'Highlights & Tour', summary: '6 signature pillars & PNG social cards', tag: 'TOUR', group: 'Core & People' },
  { href: '/districts', title: '28 Districts Dossiers', summary: 'History, culture, weather & MLA seat view', tag: '28', group: 'Core & People' },
  { href: '/constituencies', title: 'Constituencies & 50% Delimitation', summary: '175->263 MLAs, 25->38 MPs & 2029 swing', tag: '175/25', group: 'Core & People' },
  { href: '/encyclopedia', title: 'AP Encyclopedia', summary: 'Timeline 230 BCE–2047 & GI Craft Dictionary', tag: 'DICT', group: 'Core & People' },
  { href: '/tourism', title: 'AP Tourism (APTDC)', summary: 'Circuits, festivals, stays & AI itinerary', tag: 'APTDC', group: 'Core & People' },
  { href: '/directory', title: 'Towns, Highways & Symbols', summary: '77 Revenue Divisions, PINs & Rail corridors', tag: '28/77', group: 'Core & People' },
  { href: '/gallery', title: 'AP Visual Photo Atlas', summary: 'Wikimedia & Openverse real district photography', tag: 'PHOTO', group: 'Core & People' },

  { href: '/ap-map', title: 'Satellite District Map', summary: 'Esri imagery, Rail GIS, 175 MLA & +Δ layers', tag: 'SAT', group: 'Maps & Environment' },
  { href: '/horizon-3d', title: '3D Horizon Skyline', summary: 'Interactive 3D extruded district landscape', tag: '3D', group: 'Maps & Environment' },
  { href: '/weather', title: 'Weather & Climate Radar', summary: 'Live Open-Meteo temps, AQI & seaport winds', tag: 'LIVE', group: 'Maps & Environment' },
  { href: '/water-grid', title: 'Reservoirs & Water Grid', summary: 'Polavaram, Srisailam, Prakasam & Veligonda', tag: 'TMC', group: 'Maps & Environment' },
  { href: '/compare', title: 'Compare Districts', summary: '6-axis radar, census & logistics side-by-side', tag: 'VS', group: 'Maps & Environment' },
  { href: '/analytics', title: 'Analytics Hub (7 Charts)', summary: 'Mandate donut, scatter, GSDP curves & heatmap', tag: 'BI', group: 'Maps & Environment' },

  { href: '/amaravati', title: 'Amaravati Capital Hub & 3D Map', summary: 'Govt, Private & Civic % tracker, 9 Theme Cities map & 3D complex', tag: 'CAP', group: 'Economy & Governance' },
  { href: '/projects', title: 'AP Projects Space & Features', summary: 'Amaravati, Polavaram, Bhogapuram, private parks & feature hub', tag: 'GOV', group: 'Economy & Governance' },
  { href: '/economy', title: 'Economy & Corridors', summary: 'GSDP sectors, budget, crop grid & transit calc', tag: 'GSDP', group: 'Economy & Governance' },
  { href: '/future-ap', title: 'Future AP 2047', summary: 'Quantum Valley, AI Hub & 48.8 GW Clean Energy', tag: '2047', group: 'Economy & Governance' },
  { href: '/schemes', title: 'Citizen Schemes Wizard', summary: 'Eligibility matcher & welfare delivery metrics', tag: 'CITIZEN', group: 'Economy & Governance' },
  { href: '/investments', title: 'Investments & MoUs', summary: 'Industrial corridors, ports & global MoU tracker', tag: 'CAPEX', group: 'Economy & Governance' },
  { href: '/public-impact', title: 'Public Impact & Policies', summary: 'Service delivery outcomes & civic scorecards', tag: 'POLICY', group: 'Economy & Governance' },

  { href: '/uae', title: 'AP ↔ UAE Corridor & 7-Emirates Twin', summary: 'DP World ports, Masdar, diaspora & UAE satellite sandbox', tag: 'EXP', group: 'UAE Twin' },

  { href: '/ai-agents', title: 'AI Agents Studio', summary: 'Voice & SSE LangGraph 6-agent analyst team', tag: 'AI', group: 'AI & Sources' },
  { href: '/ai-lab', title: 'AI Impact Lab & Quiz', summary: '2047 GSDP What-If Simulator & 4-Agent Council', tag: 'LAB', group: 'AI & Sources' },
  { href: '/notebook', title: 'Research Notebook', summary: 'Watchlist + personal notes PDF dossier builder', tag: 'NOTE', group: 'AI & Sources' },
  { href: '/sources', title: 'Data Sources & Flow', summary: 'Govt registries, API provenance & Open Data CSV', tag: 'SRC', group: 'AI & Sources' },
  { href: '/news', title: 'Latest News Pulse', summary: 'Live publisher feeds filtered by active district', tag: 'RSS', group: 'AI & Sources' },
  { href: '/reports', title: 'Source Library', summary: 'Verified official PDFs, press notes & reports', tag: 'DOCS', group: 'AI & Sources' },
  { href: '/events', title: 'Events & Summits', summary: 'Global investor summits, APTDC & civic calendar', tag: 'CAL', group: 'AI & Sources' },
  { href: '/briefing-history', title: 'Daily AP Briefing', summary: 'Published daily editions & historical timeline', tag: 'DAILY', group: 'AI & Sources' },
  { href: '/admin', title: 'Admin Command Center', summary: 'AI access modes, passkeys, OpenAI caps & cache control', tag: 'ADMIN', group: 'AI & Sources' },
];

const GROUPS: ToolModule['group'][] = [
  'Core & People',
  'Maps & Environment',
  'Economy & Governance',
  'UAE Twin',
  'AI & Sources',
];

export default function AllToolsModal({ compactLabel = false }: { compactLabel?: boolean }) {
  const path = usePathname();
  const { navMode, setNavMode } = useDistrictFilter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_APDI_MODULES;
    return ALL_APDI_MODULES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        m.tag.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={compactLabel ? 'ap-launcher-btn' : 'ap-chip-btn'}
        title="Open All 29 APDI Modules in one calm grid"
      >
        <span>⊞ {compactLabel ? 'All 30 APDI Tools' : 'All Tools'}</span>
        {compactLabel && <span className="ap-nav-pill">GRID</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All APDI Tools Launcher"
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            background: 'rgba(3, 13, 22, 0.68)',
            backdropFilter: 'blur(8px)',
            display: 'grid',
            placeItems: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(960px, 100%)',
              maxHeight: '86dvh',
              background: 'var(--ap-surface)',
              color: 'var(--ap-ink)',
              borderRadius: 20,
              border: '1px solid var(--ap-line-strong)',
              boxShadow: 'var(--ap-shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid var(--ap-line)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div>
                <strong style={{ fontSize: 15, display: 'block' }}>All APDI Workspaces &amp; Experimental Labs</strong>
                <small style={{ color: 'var(--ap-muted)', fontSize: 12 }}>
                  Jump straight to any module without cluttering the sidebar.
                </small>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setNavMode(navMode === 'focus' ? 'explorer' : 'focus')}
                  className="ap-chip-btn"
                  title="Switch sidebar between calm Focus Mode and full Explorer list"
                >
                  Sidebar: {navMode === 'focus' ? 'Focus (Clean)' : 'Explorer (Full)'}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="ap-chip-btn"
                >
                  ESC ✕
                </button>
              </div>
            </div>

            <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--ap-line)' }}>
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter modules (e.g. UAE, Delimitation, Polavaram, Satellite, Quiz, AI)..."
                aria-label="Filter APDI tools"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--ap-line-strong)',
                  background: 'var(--ap-bg)',
                  color: 'var(--ap-ink)',
                  fontSize: 13.5,
                }}
              />
            </div>

            <div style={{ overflowY: 'auto', padding: 18, display: 'grid', gap: 18 }}>
              {GROUPS.map((group) => {
                const items = filtered.filter((m) => m.group === group);
                if (items.length === 0) return null;
                return (
                  <section key={group}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: '0.09em',
                        textTransform: 'uppercase',
                        color: 'var(--ap-teal-dark)',
                        marginBottom: 8,
                      }}
                    >
                      {group} ({items.length})
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
                        gap: 10,
                      }}
                    >
                      {items.map((item) => {
                        const active = path === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            style={{
                              display: 'grid',
                              gap: 4,
                              padding: '11px 12px',
                              borderRadius: 12,
                              border: active
                                ? '1.5px solid var(--ap-teal)'
                                : '1px solid var(--ap-line)',
                              background: active ? 'rgba(13, 148, 136, 0.1)' : 'var(--ap-bg)',
                              textDecoration: 'none',
                              color: 'var(--ap-ink)',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                              <strong style={{ fontSize: 13 }}>{item.title}</strong>
                              <span
                                style={{
                                  fontSize: 9.5,
                                  fontWeight: 800,
                                  padding: '2px 6px',
                                  borderRadius: 999,
                                  background: 'rgba(13, 148, 136, 0.14)',
                                  color: 'var(--ap-teal-dark)',
                                }}
                              >
                                {item.tag}
                              </span>
                            </div>
                            <span style={{ fontSize: 11.5, color: 'var(--ap-muted)', lineHeight: 1.35 }}>
                              {item.summary}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
              {filtered.length === 0 && (
                <p style={{ textAlign: 'center', color: 'var(--ap-muted)', fontSize: 13, margin: 16 }}>
                  No modules match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
