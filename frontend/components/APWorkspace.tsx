'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, type ReactNode } from 'react';
import APAgentCopilot from './APAgentCopilot';
import APLogo from './APLogo';
import CommandPalette from './CommandPalette';
import { DistrictProvider, useDistrictFilter } from './DistrictContext';
import TopbarWeatherPill from './TopbarWeatherPill';
import './ap-atlas.css';
import './ap-modern.css';

const navigation = [
  {
    title: 'Flagship Hub',
    links: [
      ['AP Portal & Atlas', '/', 'LIVE'],
      ['AP Encyclopedia', '/encyclopedia', 'DICT'],
      ['Constituencies & Votes', '/constituencies', '175/25'],
      ['AP Tourism (APTDC)', '/tourism', 'NEW'],
      ['Weather & Climate Radar', '/weather', 'LIVE'],
      ['AI Agents Studio', '/ai-agents', 'AI'],
      ['AI Impact Lab & Quiz', '/ai-lab', 'LAB'],
    ],
  },
  {
    title: 'Districts, Economy & Future',
    links: [
      ['Districts (28)', '/districts', '28'],
      ['Satellite District Map', '/ap-map', 'SAT'],
      ['3D Horizon Skyline', '/horizon-3d', '3D'],
      ['Reservoirs & Water Grid', '/water-grid', 'TMC'],
      ['Economy & Corridors', '/economy', 'GSDP'],
      ['Compare Districts', '/compare', 'VS'],
      ['Future AP 2047', '/future-ap', '2026'],
      ['Government Schemes', '/schemes', 'NEW'],
      ['Investments & MoUs', '/investments', ''],
      ['Infrastructure & Projects', '/projects', ''],
      ['Public Impact', '/public-impact', ''],
      ['Policies & Opportunities', '/opportunities', ''],
    ],
  },
  {
    title: 'News & Verification',
    links: [
      ['Latest News Pulse', '/news', ''],
      ['Events & Summits', '/events', ''],
      ['Daily AP Briefing', '/briefing-history', ''],
      ['Ask AP Search', '/ask-ap', ''],
      ['Source Library', '/reports', ''],
    ],
  },
] as const;

function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const open = openedAt === path;
  const {
    selectedDistrict,
    setSelectedDistrict,
    allDistricts,
    language,
    setLanguage,
    theme,
    setTheme,
    t,
    districtLabel,
    watchlist,
    toggleWatchlist,
  } = useDistrictFilter();

  if (path === '/design-preview' || path === '/admin' || path.startsWith('/admin/')) return children;

  return (
    <div className="ap-shell">
      <aside
        className="ap-sidebar"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            setOpenedAt(null);
            toggle.current?.focus();
          }
        }}
      >
        <div className="ap-sidebar-top">
          <Link href="/" className="ap-brand" onClick={() => setOpenedAt(null)}>
            <APLogo size={40} />
            <span className="ap-brand-text">
              <strong>{language === 'te' ? 'ఆంధ్రప్రదేశ్' : 'ANDHRA PRADESH'}</strong>
              <small>INTELLIGENCE &amp; ATLAS</small>
            </span>
          </Link>
          <button
            ref={toggle}
            className="ap-menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="ap-side-menu"
            onClick={() => setOpenedAt(open ? null : path)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>

        <nav id="ap-side-menu" className={open ? 'ap-nav-scroll open' : 'ap-nav-scroll'} aria-label="APDI navigation">
          <div style={{ margin: '6px 4px 14px' }}>
            <label
              style={{
                display: 'block',
                fontSize: 10,
                fontWeight: 800,
                color: '#7ca5be',
                letterSpacing: '0.12em',
                marginBottom: 6,
              }}
            >
              GLOBAL DISTRICT FILTER
            </label>
            <select
              aria-label="Global District Filter Sidebar"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 10,
                border: '1px solid rgba(94, 234, 212, 0.3)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: 12.5,
              }}
            >
              <option value="" style={{ color: '#0f172a' }}>
                {t('All 28 Districts')}
              </option>
              {allDistricts.map((d) => (
                <option key={d} value={d} style={{ color: '#0f172a' }}>
                  {districtLabel(d)}
                </option>
              ))}
            </select>
          </div>

          {navigation.map((group) => (
            <div className="ap-nav-group" key={group.title}>
              <p className="ap-nav-group-title">{group.title}</p>
              {group.links.map(([label, href, pill]) => (
                <Link
                  key={href}
                  href={href}
                  className="ap-nav-link"
                  aria-current={path === href ? 'page' : undefined}
                  onClick={() => setOpenedAt(null)}
                >
                  <span>{t(label)}</span>
                  {pill ? <span className="ap-nav-pill">{pill}</span> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="ap-sidebar-footer">
          <strong>Official APTDC Tourism</strong>
          <div>Integrated AP circuits, Haritha stays &amp; heritage atlas.</div>
          <a href="https://tourism.ap.gov.in/home" target="_blank" rel="noopener noreferrer">
            tourism.ap.gov.in ↗
          </a>
        </div>
      </aside>

      <div className="ap-main-col">
        <header className="ap-topbar">
          <div className="ap-topbar-status">
            <span className="ap-pulse-dot" aria-hidden="true" />
            <label htmlFor="global-district-select" style={{ fontSize: 12, fontWeight: 700 }}>
              District:
            </label>
            <select
              id="global-district-select"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="ap-select"
              style={{ padding: '6px 10px', fontSize: 12, borderRadius: 999 }}
            >
              <option value="">{t('All 28 Districts')}</option>
              {allDistricts.map((d) => (
                <option key={d} value={d}>
                  {districtLabel(d)}
                </option>
              ))}
            </select>
            {selectedDistrict && (
              <button
                type="button"
                onClick={() => setSelectedDistrict('')}
                className="ap-chip-btn"
                style={{ padding: '5px 10px', fontSize: 11 }}
              >
                Clear ✕
              </button>
            )}
          </div>
          <div className="ap-topbar-actions">
            <TopbarWeatherPill />
            <CommandPalette />
            <button
              type="button"
              onClick={() => setWatchOpen((v) => !v)}
              className="ap-chip-btn"
              title="My Saved AP Watchlist"
            >
              ★ Saved ({watchlist.length})
            </button>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
              className="ap-chip-btn"
              title="Toggle English / Telugu"
            >
              {language === 'en' ? 'తెలుగు' : 'English'}
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'holo' : 'light')}
              className="ap-chip-btn"
              title="Cycle Light / Obsidian Dark / Experimental Holo-Glass UI"
            >
              {theme === 'light' ? '☾ Dark' : theme === 'dark' ? '✦ Holo-FX' : '☀ Light'}
            </button>
            <Link href="/ai-agents" className="ap-chip-btn primary">
              ✦ AI Agents
            </Link>
          </div>
        </header>

        {watchOpen && (
          <div
            style={{
              background: 'var(--ap-surface)',
              borderBottom: '1px solid var(--ap-line)',
              padding: '12px clamp(16px, 3vw, 40px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <strong style={{ fontSize: 12 }}>★ My AP Watchlist:</strong>
              {watchlist.length === 0 ? (
                <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                  Bookmark any district, project, or destination to pin it here.
                </span>
              ) : (
                watchlist.map((w) => (
                  <span
                    key={w.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: '1px solid var(--ap-line-strong)',
                      fontSize: 12,
                    }}
                  >
                    <Link
                      href={w.href}
                      onClick={() => {
                        if (w.kind === 'District') setSelectedDistrict(w.title);
                        setWatchOpen(false);
                      }}
                      style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}
                    >
                      {w.kind}: {w.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(w)}
                      aria-label={`Remove ${w.title}`}
                      style={{ border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--ap-muted)' }}
                    >
                      ✕
                    </button>
                  </span>
                ))
              )}
            </div>
            <button type="button" onClick={() => setWatchOpen(false)} className="ap-chip-btn" style={{ padding: '4px 10px' }}>
              Close
            </button>
          </div>
        )}

        <div className="ad-workspace-content">{children}</div>
      </div>

      <APAgentCopilot />
    </div>
  );
}

export default function APWorkspace({ children }: { children: ReactNode }) {
  return (
    <DistrictProvider>
      <WorkspaceShell>{children}</WorkspaceShell>
    </DistrictProvider>
  );
}
