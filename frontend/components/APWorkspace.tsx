'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import AllToolsModal from './AllToolsModal';
import APAgentCopilot from './APAgentCopilot';
import APLogo from './APLogo';
import CommandPalette from './CommandPalette';
import { DistrictProvider, useDistrictFilter } from './DistrictContext';
import GuidedTourModal from './GuidedTourModal';
import HubSubNav from './HubSubNav';
import LiveTickerRibbon from './LiveTickerRibbon';
import NotificationBell from './NotificationBell';
import TopbarWeatherPill from './TopbarWeatherPill';
import './ap-atlas.css';
import './ap-modern.css';

type IconKey =
  | 'atlas'
  | 'book'
  | 'vote'
  | 'compass'
  | 'district'
  | 'sat'
  | 'cube'
  | 'cloud'
  | 'water'
  | 'compare'
  | 'chart'
  | 'rocket'
  | 'shield'
  | 'spark'
  | 'lab'
  | 'search'
  | 'db'
  | 'news'
  | 'doc';

const explorerNavigation: ReadonlyArray<{
  id: string;
  title: string;
  links: ReadonlyArray<readonly [string, string, string, IconKey]>;
}> = [
  {
    id: 'core',
    title: 'Core Atlas & People',
    links: [
      ['AP Portal & Atlas', '/', 'LIVE', 'atlas'],
      ['APDI Highlights & Tour', '/showcase', 'NEW', 'spark'],
      ['Analytics Hub (7 Charts)', '/analytics', 'BI', 'chart'],
      ['AP Encyclopedia', '/encyclopedia', 'DICT', 'book'],
      ['Constituencies & Votes', '/constituencies', '175/25', 'vote'],
      ['AP Tourism (APTDC)', '/tourism', 'APTDC', 'compass'],
      ['AP Visual Atlas', '/gallery', 'LIVE', 'sat'],
      ['AP Directory & Towns', '/directory', '28/77', 'book'],
      ['Districts (28)', '/districts', '28', 'district'],
    ],
  },
  {
    id: 'spatial',
    title: 'Spatial, Weather & Water',
    links: [
      ['Satellite District Map', '/ap-map', 'SAT', 'sat'],
      ['3D Horizon Skyline', '/horizon-3d', '3D', 'cube'],
      ['Weather & Climate Radar', '/weather', 'LIVE', 'cloud'],
      ['Reservoirs & Water Grid', '/water-grid', 'TMC', 'water'],
      ['Compare Districts', '/compare', 'VS', 'compare'],
    ],
  },
  {
    id: 'economy',
    title: 'Economy, 2047 & Civic',
    links: [
      ['Amaravati Capital Hub', '/amaravati', 'CAP', 'cube'],
      ['Mega-Projects & Govt', '/projects', 'GOV', 'rocket'],
      ['Economy & Corridors', '/economy', 'GSDP', 'chart'],
      ['Future AP 2047', '/future-ap', '2047', 'rocket'],
      ['Government Schemes', '/schemes', 'NEW', 'shield'],
      ['Investments & MoUs', '/investments', '', 'chart'],
      ['Public Impact & Policies', '/public-impact', '', 'shield'],
    ],
  },
  {
    id: 'ai',
    title: 'UAE Twin & AI Labs',
    links: [
      ['AP ↔ UAE Corridor & Twin', '/uae', 'EXP', 'sat'],
      ['AI Agents Studio', '/ai-agents', 'AI', 'spark'],
      ['AI Impact Lab & Quiz', '/ai-lab', 'LAB', 'lab'],
      ['Research Notebook', '/notebook', 'NOTE', 'doc'],
    ],
  },
  {
    id: 'sources',
    title: 'Data Sources & News',
    links: [
      ['Data Sources & Flow', '/sources', 'SRC', 'db'],
      ['Source Library', '/reports', 'DOCS', 'doc'],
      ['Latest News Pulse', '/news', 'RSS', 'news'],
      ['Events & Summits', '/events', '', 'compass'],
      ['Daily AP Briefing', '/briefing-history', '', 'doc'],
    ],
  },
];

const focusNavigation: ReadonlyArray<{
  id: string;
  title: string;
  links: ReadonlyArray<readonly [string, string, string, IconKey]>;
}> = [
  {
    id: 'home',
    title: '1. Atlas Home',
    links: [
      ['AP Portal & Atlas', '/', 'LIVE', 'atlas'],
      ['28 Districts', '/districts', '28', 'district'],
      ['Highlights & Tour', '/showcase', 'TOUR', 'spark'],
    ],
  },
  {
    id: 'spatial',
    title: '2. Maps & Grid',
    links: [
      ['Satellite District Map', '/ap-map', 'SAT', 'sat'],
      ['Weather & Water Grid', '/weather', 'LIVE', 'cloud'],
      ['Analytics & Compare', '/analytics', '7 BI', 'chart'],
    ],
  },
  {
    id: 'people',
    title: '3. People & Votes',
    links: [
      ['Constituencies & 263', '/constituencies', '175/25', 'vote'],
      ['AP Encyclopedia', '/encyclopedia', 'DICT', 'book'],
      ['APTDC Tourism & Atlas', '/tourism', 'APTDC', 'compass'],
    ],
  },
  {
    id: 'economy',
    title: '4. Economy & Govt',
    links: [
      ['Amaravati Capital Hub', '/amaravati', 'CAP', 'cube'],
      ['Mega-Projects & Govt', '/projects', 'GOV', 'rocket'],
      ['Economy & Corridors', '/economy', 'GSDP', 'chart'],
      ['Future AP 2047 & Schemes', '/future-ap', '2047', 'shield'],
    ],
  },
  {
    id: 'uae-ai',
    title: '5. UAE Twin & AI Studio',
    links: [
      ['AP ↔ UAE Twin', '/uae', 'EXP', 'sat'],
      ['AI Agents Studio', '/ai-agents', 'AI', 'spark'],
      ['Notebook & Sources', '/notebook', 'PDF', 'db'],
    ],
  },
];

function NavIcon({ kind }: { kind: IconKey }) {
  const props = {
    className: 'ap-nav-icon',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (kind) {
    case 'atlas':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
    case 'book':
      return <svg {...props}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>;
    case 'vote':
      return <svg {...props}><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>;
    case 'compass':
      return <svg {...props}><circle cx="12" cy="12" r="10" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" /></svg>;
    case 'district':
    case 'sat':
      return <svg {...props}><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>;
    case 'cube':
      return <svg {...props}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>;
    case 'cloud':
      return <svg {...props}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z" /></svg>;
    case 'water':
      return <svg {...props}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></svg>;
    case 'compare':
      return <svg {...props}><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>;
    case 'chart':
      return <svg {...props}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
    case 'rocket':
      return <svg {...props}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /></svg>;
    case 'shield':
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
    case 'spark':
    case 'lab':
      return <svg {...props}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
    case 'search':
      return <svg {...props}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case 'db':
      return <svg {...props}><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>;
    default:
      return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>;
  }
}

function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const [menuFilter, setMenuFilter] = useState('');
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const [tourOpen, setTourOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [installPromptEvt, setInstallPromptEvt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [maintenanceBanner, setMaintenanceBanner] = useState('');
  const [platformFlags, setPlatformFlags] = useState({
    uaeTwin: true,
    aiCopilot: true,
    liveTicker: true,
  });
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai-access', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cancelled || !cfg) return;
        if (typeof cfg.maintenanceBanner === 'string') setMaintenanceBanner(cfg.maintenanceBanner);
        if (cfg.features) {
          setPlatformFlags({
            uaeTwin: cfg.features.uaeTwin ?? true,
            aiCopilot: cfg.features.aiCopilot ?? true,
            liveTicker: cfg.features.liveTicker ?? true,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [path]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvt(e as unknown as { prompt: () => Promise<void> });
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToolsOpen(false);
        setWatchOpen(false);
        setTourOpen(false);
      }
    };
    const onDocClick = () => setToolsOpen(false);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('click', onDocClick);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('click', onDocClick);
    };
  }, []);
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
    sidebarCollapsed,
    setSidebarCollapsed,
    navMode,
    setNavMode,
    toastMessage,
  } = useDistrictFilter();

  const filteredNav = useMemo(() => {
    const baseNav = navMode === 'explorer' ? explorerNavigation : focusNavigation;
    const activeNav = platformFlags.uaeTwin
      ? baseNav
      : baseNav
          .map((g) => ({ ...g, links: g.links.filter(([, href]) => href !== '/uae') }))
          .filter((g) => g.links.length > 0);
    const q = menuFilter.trim().toLowerCase();
    if (q) {
      return explorerNavigation
        .map((g) => ({
          ...g,
          links: g.links.filter(
            ([label, href, pill]) =>
              (platformFlags.uaeTwin || href !== '/uae') &&
              (label.toLowerCase().includes(q) ||
                href.toLowerCase().includes(q) ||
                pill.toLowerCase().includes(q))
          ),
        }))
        .filter((g) => g.links.length > 0);
    }
    return activeNav;
  }, [menuFilter, navMode, platformFlags.uaeTwin]);

  if (path === '/admin' || path.startsWith('/admin/')) return children;

  function toggleGroup(id: string) {
    setClosedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className={`ap-shell ${sidebarCollapsed ? 'collapsed' : ''}`}>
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
          <Link href="/" className="ap-brand" onClick={() => setOpenedAt(null)} title="Andhra Pradesh Development Intelligence">
            <APLogo size={38} />
            <span className="ap-brand-text">
              <strong>{language === 'te' ? 'ఆంధ్రప్రదేశ్' : 'ANDHRA PRADESH'}</strong>
              <small>INTELLIGENCE &amp; ATLAS</small>
            </span>
          </Link>
          <button
            type="button"
            className="ap-rail-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar to compact rail'}
          >
            {sidebarCollapsed ? '»' : '«'}
          </button>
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
          <div className="ap-nav-search-wrap" style={{ marginTop: 10 }}>
            <input
              type="search"
              aria-label="Filter navigation screens"
              placeholder="Filter screens (e.g. weather, 3d)..."
              value={menuFilter}
              onChange={(e) => setMenuFilter(e.target.value)}
              className="ap-nav-search"
            />
          </div>

          <div className="ap-sidebar-district-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label
                htmlFor="sidebar-district-select"
                style={{ fontSize: 10, fontWeight: 800, color: '#5eead4', letterSpacing: '0.1em' }}
              >
                DISTRICT SCOPE
              </label>
              {selectedDistrict && (
                <button
                  type="button"
                  onClick={() => setSelectedDistrict('')}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: '#94a3b8',
                    fontSize: 10,
                    cursor: 'pointer',
                    fontWeight: 700,
                  }}
                >
                  Reset ✕
                </button>
              )}
            </div>
            <select
              id="sidebar-district-select"
              aria-label="Global District Filter Sidebar"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 9px',
                borderRadius: 8,
                border: '1px solid rgba(94, 234, 212, 0.28)',
                background: 'rgba(4, 17, 29, 0.72)',
                color: '#fff',
                fontSize: 12,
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

          {filteredNav.map((group) => {
            const isClosed = !menuFilter && !sidebarCollapsed && Boolean(closedGroups[group.id]);
            return (
              <div className="ap-nav-group" key={group.id}>
                <button
                  type="button"
                  className="ap-nav-accordion-btn"
                  aria-expanded={!isClosed}
                  onClick={() => toggleGroup(group.id)}
                >
                  <span>{group.title}</span>
                  <span>{isClosed ? `+ ${group.links.length}` : '−'}</span>
                </button>
                {!isClosed &&
                  group.links.map(([label, href, pill, icon]) => (
                    <Link
                      key={href}
                      href={href}
                      className="ap-nav-link"
                      aria-current={path === href ? 'page' : undefined}
                      title={label}
                      onClick={() => setOpenedAt(null)}
                    >
                      <span className="ap-nav-link-main">
                        <NavIcon kind={icon} />
                        <span className="ap-nav-label">{t(label)}</span>
                      </span>
                      {pill ? <span className="ap-nav-pill">{pill}</span> : null}
                    </Link>
                  ))}
              </div>
            );
          })}

          <div style={{ padding: '6px 0 4px' }}>
            <AllToolsModal compactLabel />
          </div>
        </nav>

        <div className="ap-sidebar-footer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong style={{ color: '#fff' }}>Data Provenance</strong>
            <span style={{ fontSize: 10, color: '#5eead4', fontWeight: 700 }}>LIVE</span>
          </div>
          <div>Open-Meteo, Esri Satellite, ECI 2024, APTDC &amp; allowlisted portals.</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
            <Link href="/sources" style={{ marginTop: 0 }}>
              Data Sources →
            </Link>
            <a href="https://tourism.ap.gov.in/home" target="_blank" rel="noopener noreferrer" style={{ marginTop: 0 }}>
              APTDC ↗
            </a>
          </div>
        </div>
      </aside>

      <div className="ap-main-col">
        <header className="ap-topbar">
          <div className="ap-topbar-status">
            <span className="ap-pulse-dot" aria-hidden="true" />
            <label htmlFor="global-district-select" style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
              Scope:
            </label>
            <select
              id="global-district-select"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="ap-select"
              style={{
                padding: '5px 10px',
                fontSize: 12,
                borderRadius: 999,
                maxWidth: 190,
                textOverflow: 'ellipsis',
              }}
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
                title="Clear District Filter"
                style={{ padding: '4px 8px', fontSize: 11 }}
              >
                ✕
              </button>
            )}
          </div>
          <div className="ap-topbar-actions">
            <TopbarWeatherPill />
            <NotificationBell />
            <CommandPalette />
            <AllToolsModal />
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'holo' : 'light')}
              className="ap-chip-btn"
              title="Cycle Light / Obsidian Dark / Experimental Holo-Glass UI"
            >
              {theme === 'light' ? 'Dark' : theme === 'dark' ? 'Glass' : 'Light'}
            </button>

            <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setToolsOpen((v) => !v)}
                className="ap-chip-btn"
                aria-expanded={toolsOpen}
                title="Language, Watchlist, Sidebar Mode, Guided Tour & Sources"
              >
                More{watchlist.length > 0 ? ` (${watchlist.length})` : ''} ▾
              </button>
              {toolsOpen && (
                <div
                  role="menu"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    minWidth: 235,
                    background: 'var(--ap-surface)',
                    color: 'var(--ap-ink)',
                    border: '1px solid var(--ap-line-strong)',
                    borderRadius: 14,
                    boxShadow: 'var(--ap-shadow-lg)',
                    padding: 8,
                    display: 'grid',
                    gap: 4,
                    zIndex: 60,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setNavMode(navMode === 'focus' ? 'explorer' : 'focus');
                      setToolsOpen(false);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'var(--ap-teal-dark)', background: 'rgba(13, 148, 136, 0.08)', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    {navMode === 'focus' ? '▤ Switch to Full Sidebar (29)' : '▣ Switch to Focus Mode (Clean)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWatchOpen((v) => !v);
                      setToolsOpen(false);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    ★ My AP Watchlist ({watchlist.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage(language === 'en' ? 'te' : 'en');
                      setToolsOpen(false);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    🌐 Language: {language === 'en' ? 'Switch to తెలుగు' : 'Switch to English'}
                  </button>
                  {platformFlags.uaeTwin && (
                    <Link
                      href="/uae"
                      onClick={() => setToolsOpen(false)}
                      style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                    >
                      🇦🇪 AP ↔ UAE Corridor &amp; Twin
                    </Link>
                  )}
                  <Link
                    href="/showcase"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    ✦ APDI Highlights &amp; Tour
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setToolsOpen(false);
                      setTourOpen(true);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    ? Start 60s Guided Tour
                  </button>
                  <Link
                    href="/notebook"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    📓 Research Notebook
                  </Link>
                  <Link
                    href="/sources"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    ◉ Data Sources &amp; Flow
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    🛡 Admin Control &amp; AI Keys
                  </Link>
                  {installPromptEvt && (
                    <button
                      type="button"
                      onClick={() => {
                        setToolsOpen(false);
                        installPromptEvt.prompt().catch(() => {});
                        setInstallPromptEvt(null);
                      }}
                      style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'var(--ap-teal-dark)', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                    >
                      ⬇ Install APDI App
                    </button>
                  )}
                </div>
              )}
            </div>

            <Link href="/ai-agents" className="ap-chip-btn primary">
              AI Agents
            </Link>
          </div>
        </header>

        {maintenanceBanner && (
          <div
            role="status"
            style={{
              background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.16), rgba(13, 148, 136, 0.14))',
              borderBottom: '1px solid rgba(245, 158, 11, 0.35)',
              padding: '8px clamp(16px, 3vw, 40px)',
              fontSize: 12.5,
              fontWeight: 700,
              color: 'var(--ap-ink)',
            }}
          >
            ⚠ Notice: {maintenanceBanner}
          </div>
        )}

        {platformFlags.liveTicker && <LiveTickerRibbon />}
        <HubSubNav />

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
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Link href="/notebook" onClick={() => setWatchOpen(false)} className="ap-chip-btn" style={{ padding: '4px 10px' }}>
                Open Notebook ↗
              </Link>
              <button type="button" onClick={() => setWatchOpen(false)} className="ap-chip-btn" style={{ padding: '4px 10px' }}>
                Close
              </button>
            </div>
          </div>
        )}

        <div className="ad-workspace-content">{children}</div>
      </div>

      {platformFlags.aiCopilot && <APAgentCopilot />}
      <GuidedTourModal open={tourOpen} onClose={() => setTourOpen(false)} />

      {toastMessage && (
        <div className="ap-toast" role="status" aria-live="polite">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function APWorkspace({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  return (
    <DistrictProvider>
      <WorkspaceShell>{children}</WorkspaceShell>
    </DistrictProvider>
  );
}
