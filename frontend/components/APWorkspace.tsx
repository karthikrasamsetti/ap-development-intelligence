'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import APAgentCopilot from './APAgentCopilot';
import APLogo from './APLogo';
import CommandPalette from './CommandPalette';
import { DistrictProvider, useDistrictFilter } from './DistrictContext';
import NotificationBell from './NotificationBell';
import TopbarWeatherPill from './TopbarWeatherPill';
import './ap-modern.css';

type IconKey =
  | 'atlas'
  | 'book'
  | 'vote'
  | 'compass'
  | 'sat'
  | 'cube'
  | 'cloud'
  | 'water'
  | 'chart'
  | 'rocket'
  | 'shield'
  | 'spark'
  | 'news';

const SIDEBAR_GROUPS: ReadonlyArray<{
  id: string;
  title: string;
  links: ReadonlyArray<readonly [string, string, string, IconKey]>;
}> = [
  {
    id: 'daily',
    title: 'Daily Command',
    links: [
      ['Today & Brief', '/', 'LIVE', 'atlas'],
      ['Amaravati Hub', '/amaravati', 'CAP', 'cube'],
      ['AP Projects & 2047', '/projects', 'ALL', 'rocket'],
    ],
  },
  {
    id: 'spatial',
    title: 'Atlas & BI',
    links: [
      ['Districts & Map', '/districts', '28', 'sat'],
      ['Politics & 263', '/constituencies', '175', 'vote'],
      ['Analytics Hub', '/analytics', '7 BI', 'chart'],
      ['Economy & Corridors', '/economy', 'GSDP', 'chart'],
    ],
  },
  {
    id: 'climate',
    title: 'Climate & Civic',
    links: [
      ['Weather Radar', '/weather', 'LIVE', 'cloud'],
      ['Water Grid', '/water-grid', 'TMC', 'water'],
      ['Schemes & Impact', '/schemes', 'AP', 'shield'],
    ],
  },
  {
    id: 'explore',
    title: 'Explore & AI',
    links: [
      ['APTDC Tourism', '/tourism', 'APTDC', 'compass'],
      ['Encyclopedia', '/encyclopedia', 'DICT', 'book'],
      ['Photo Atlas', '/gallery', 'CC', 'sat'],
      ['News & Briefings', '/news', 'RSS', 'news'],
      ['AI Studio & Notes', '/ai-agents', 'AI', 'spark'],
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
    case 'sat':
      return <svg {...props}><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>;
    case 'cube':
      return <svg {...props}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>;
    case 'cloud':
      return <svg {...props}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z" /></svg>;
    case 'water':
      return <svg {...props}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></svg>;
    case 'chart':
      return <svg {...props}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
    case 'rocket':
      return <svg {...props}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /></svg>;
    case 'shield':
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
    case 'spark':
      return <svg {...props}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
    default:
      return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>;
  }
}

function WorkspaceShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [installPromptEvt, setInstallPromptEvt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [maintenanceBanner, setMaintenanceBanner] = useState('');
  const [platformFlags, setPlatformFlags] = useState({ uaeTwin: true, aiCopilot: true });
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
    copyShareUrl,
    toastMessage,
  } = useDistrictFilter();

  if (path === '/admin' || path.startsWith('/admin/')) return children;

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
            <APLogo size={36} />
            <span className="ap-brand-text">
              <strong>{language === 'te' ? 'ఆంధ్రప్రదేశ్' : 'ANDHRA PRADESH'}</strong>
              <small>INTELLIGENCE</small>
            </span>
          </Link>
          <button
            type="button"
            className="ap-rail-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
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
          {SIDEBAR_GROUPS.map((group) => (
            <div className="ap-nav-group" key={group.id}>
              <div className="ap-nav-heading">{group.title}</div>
              {group.links.map(([label, href, pill, icon]) => (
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
          ))}
        </nav>

        <div className="ap-sidebar-footer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <strong style={{ color: '#fff', fontSize: 11.5 }}>Auto-Pilot &amp; Provenance</strong>
            <span style={{ fontSize: 10, color: '#5eead4', fontWeight: 700 }}>LIVE</span>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 4, flexWrap: 'wrap', fontSize: 11.5 }}>
            <Link href="/sources" style={{ marginTop: 0 }}>
              Sources →
            </Link>
            {platformFlags.uaeTwin && (
              <Link href="/uae" style={{ marginTop: 0 }}>
                AP↔UAE
              </Link>
            )}
            <Link href="/admin" style={{ marginTop: 0 }}>
              Admin
            </Link>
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
                maxWidth: 195,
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
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="ap-chip-btn"
              title="Toggle Paper Light / Obsidian Dark"
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>

            <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setToolsOpen((v) => !v)}
                className="ap-chip-btn"
                aria-expanded={toolsOpen}
                title="Watchlist, Language, Share & Tools"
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
                    minWidth: 225,
                    background: 'var(--ap-surface)',
                    color: 'var(--ap-ink)',
                    border: '1px solid var(--ap-line-strong)',
                    borderRadius: 12,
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
                      setWatchOpen((v) => !v);
                      setToolsOpen(false);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    Watchlist ({watchlist.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLanguage(language === 'en' ? 'te' : 'en');
                      setToolsOpen(false);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    Language: {language === 'en' ? 'Switch to తెలుగు' : 'Switch to English'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      copyShareUrl();
                      setToolsOpen(false);
                    }}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', background: 'transparent', border: 0, textAlign: 'left', cursor: 'pointer' }}
                  >
                    Copy Share Link
                  </button>
                  {platformFlags.uaeTwin && (
                    <Link
                      href="/uae"
                      onClick={() => setToolsOpen(false)}
                      style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                    >
                      AP ↔ UAE Twin
                    </Link>
                  )}
                  <Link
                    href="/ai-agents?tab=notebook"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    Research Notebook
                  </Link>
                  <Link
                    href="/sources"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    Data Sources &amp; Flow
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setToolsOpen(false)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, fontWeight: 700, color: 'inherit', textDecoration: 'none' }}
                  >
                    Admin &amp; Auto-Pilot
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
                      Install APDI App
                    </button>
                  )}
                </div>
              )}
            </div>

            <Link href="/ai-agents" className="ap-chip-btn primary">
              AI Studio
            </Link>
          </div>
        </header>

        {maintenanceBanner && (
          <div
            role="status"
            style={{
              background: 'rgba(15, 118, 110, 0.1)',
              borderBottom: '1px solid var(--ap-line)',
              padding: '8px clamp(16px, 3vw, 36px)',
              fontSize: 12.5,
              fontWeight: 700,
              color: 'var(--ap-ink)',
            }}
          >
            Notice: {maintenanceBanner}
          </div>
        )}

        {watchOpen && (
          <div
            style={{
              background: 'var(--ap-surface)',
              borderBottom: '1px solid var(--ap-line)',
              padding: '10px clamp(16px, 3vw, 36px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <strong style={{ fontSize: 12 }}>My AP Watchlist:</strong>
              {watchlist.length === 0 ? (
                <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                  Bookmark any district or project to pin it here.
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
              <Link href="/ai-agents?tab=notebook" onClick={() => setWatchOpen(false)} className="ap-chip-btn" style={{ padding: '4px 10px' }}>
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
