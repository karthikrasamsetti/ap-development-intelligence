'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../lib/apElectoral';
import { DISTRICT_DOSSIERS, ENCYCLOPEDIA_ENTRIES, FUTURE_AP_PROJECTS } from '../lib/apKnowledge';
import { TOURISM_DESTINATIONS } from '../lib/apTourism';

type SearchHit = {
  id: string;
  kind: 'District' | 'Assembly Seat' | 'Lok Sabha' | 'Future AP' | 'Tourism' | 'History & Culture' | 'Page';
  title: string;
  subtitle: string;
  district?: string;
  href: string;
};

const PAGES: SearchHit[] = [
  { id: 'p-home', kind: 'Page', title: 'Today & Daily Brief', subtitle: 'Morning executive brief, live Auto-Pilot orders, weather & master tracker', href: '/' },
  { id: 'p-amv', kind: 'Page', title: 'Amaravati Capital Hub & 3D Map', subtitle: '22 capital packages, 9 Theme Cities map, 29 LPS villages & 3D complex', href: '/amaravati' },
  { id: 'p-proj', kind: 'Page', title: 'AP Projects & 2047 Mega-Hubs', subtitle: 'Statewide Govt, Private, PPP, MoUs, 2047 corridors & policies', href: '/projects' },
  { id: 'p-dist', kind: 'Page', title: 'Districts & Satellite Atlas', subtitle: '28 Districts, Esri Satellite Map, Compare (VS), Towns & 3D Skyline', href: '/districts' },
  { id: 'p-const', kind: 'Page', title: 'Politics & 50% Delimitation (263/38)', subtitle: '175 Assembly & 25 Lok Sabha seats + 2029 Swing & Delimitation', href: '/constituencies' },
  { id: 'p-analytics', kind: 'Page', title: 'Analytics Hub (7 Charts)', subtitle: 'Interactive SVG BI charts synced by district & region', href: '/analytics' },
  { id: 'p-econ', kind: 'Page', title: 'Economy, Budget & Corridors', subtitle: 'GSDP mix, Fiscal Budget, Crops, Seaports & Transit Calculator', href: '/economy' },
  { id: 'p-weather', kind: 'Page', title: 'Weather & Climate Radar', subtitle: 'Live 28-district telemetry, US AQI, coastal winds & 5-day forecast', href: '/weather' },
  { id: 'p-water', kind: 'Page', title: 'Reservoirs & Water Grid', subtitle: 'Polavaram, Srisailam, Prakasam Barrage, Veligonda & HNSS telemetry', href: '/water-grid' },
  { id: 'p-schemes', kind: 'Page', title: 'Citizen Schemes & Public Impact', subtitle: 'Eligibility wizard, welfare benefits, universities & livelihoods', href: '/schemes' },
  { id: 'p-tour', kind: 'Page', title: 'AP Tourism (APTDC)', subtitle: 'Destinations, circuits & tourism.ap.gov.in integration', href: '/tourism' },
  { id: 'p-encyc', kind: 'Page', title: 'AP Encyclopedia (230 BCE–2047)', subtitle: 'Complete History, Present, Future & GI Tags dictionary', href: '/encyclopedia' },
  { id: 'p-gal', kind: 'Page', title: 'AP Real Photo Atlas', subtitle: 'Wikimedia Commons, Wikipedia & Openverse CC photography', href: '/gallery' },
  { id: 'p-ai', kind: 'Page', title: 'AI Studio, 2047 Lab & Notebook', subtitle: 'Multi-agent chat, 4-Agent Council, What-If Simulator, GO extractor & Notes', href: '/ai-agents' },
  { id: 'p-news', kind: 'Page', title: 'Live News, Summits & Briefings', subtitle: 'Auto-Pilot GOs/Tenders, live RSS headlines & verified daily briefings', href: '/news' },
  { id: 'p-sources', kind: 'Page', title: 'Data Sources & Methodology', subtitle: 'Allowlisted govt portals, live APIs & Open Data downloads', href: '/sources' },
  { id: 'p-uae', kind: 'Page', title: 'AP ↔ UAE Corridor Twin', subtitle: 'Experimental AP ↔ UAE maritime, energy & 7-Emirates twin', href: '/uae' },
  { id: 'p-admin', kind: 'Page', title: 'Admin & Auto-Pilot Console', subtitle: 'Auto-Pilot engine, live progress overrides & AI passkey access', href: '/admin' },
];

export default function CommandPalette() {
  const router = useRouter();
  const { setSelectedDistrict } = useDistrictFilter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allHits = useMemo<SearchHit[]>(() => {
    const distHits: SearchHit[] = DISTRICT_DOSSIERS.map((d) => ({
      id: `d-${d.name}`,
      kind: 'District',
      title: `${d.name} District`,
      subtitle: `${d.region} · HQ: ${d.hq} · Filter entire site`,
      district: d.name,
      href: '/districts',
    }));
    const acHits: SearchHit[] = ASSEMBLY_CONSTITUENCIES.map((c) => ({
      id: `ac-${c.district}-${c.name}`,
      kind: 'Assembly Seat',
      title: `${c.name} (${c.party})`,
      subtitle: `MLA: ${c.winner} · ${c.district} · LS: ${c.lokSabha}`,
      district: c.district,
      href: '/constituencies',
    }));
    const lsHits: SearchHit[] = LOK_SABHA_SEATS.map((ls) => ({
      id: `ls-${ls.no}`,
      kind: 'Lok Sabha',
      title: `${ls.name} Lok Sabha (${ls.party})`,
      subtitle: `MP: ${ls.winner} · ${ls.districts.join(', ')}`,
      href: '/constituencies',
    }));
    const futHits: SearchHit[] = FUTURE_AP_PROJECTS.map((p) => ({
      id: `f-${p.id}`,
      kind: 'Future AP',
      title: p.title,
      subtitle: `${p.hub} · ${p.investmentLabel}`,
      href: '/projects?tab=2047',
    }));
    const tourHits: SearchHit[] = TOURISM_DESTINATIONS.map((t) => ({
      id: `t-${t.id}`,
      kind: 'Tourism',
      title: t.name,
      subtitle: `${t.district} · ${t.harithaStay}`,
      district: t.district,
      href: '/tourism',
    }));
    const encycHits: SearchHit[] = ENCYCLOPEDIA_ENTRIES.map((e) => ({
      id: `e-${e.id}`,
      kind: 'History & Culture',
      title: e.title,
      subtitle: `${e.period} · ${e.category}`,
      href: '/encyclopedia',
    }));
    return [...PAGES, ...distHits, ...futHits, ...tourHits, ...lsHits, ...acHits, ...encycHits];
  }, []);

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return allHits.slice(0, 12);
    return allHits
      .filter((h) => `${h.kind} ${h.title} ${h.subtitle}`.toLowerCase().includes(term))
      .slice(0, 14);
  }, [allHits, q]);

  function selectHit(hit: SearchHit) {
    if (hit.district) setSelectedDistrict(hit.district);
    setOpen(false);
    setQ('');
    router.push(hit.href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="ap-chip-btn"
        style={{ minWidth: 185, justifyContent: 'space-between', color: '#475569' }}
      >
        <span>Search AP, Seats, Districts…</span>
        <kbd style={{ fontSize: 10, padding: '2px 6px', borderRadius: 6, background: '#e2e8f0', color: '#0f172a' }}>
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global AP Command Search"
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(3, 13, 22, 0.62)',
            backdropFilter: 'blur(6px)',
            display: 'grid',
            placeItems: 'start center',
            paddingTop: '10vh',
            paddingInline: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(660px, 100%)',
              background: 'var(--ap-surface)',
              color: 'var(--ap-ink)',
              borderRadius: 18,
              boxShadow: '0 28px 64px rgba(3, 13, 22, 0.5)',
              border: '1px solid var(--ap-line-strong)',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--ap-line)', gap: 10 }}>
              <span style={{ color: 'var(--ap-teal)', fontWeight: 900 }}>⌕</span>
              <input
                autoFocus
                aria-label="Search districts, constituencies, future projects, tourism"
                placeholder="Type a district (Markapuram), MLA/MP seat (Pithapuram), project (Quantum), or temple..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ flex: 1, border: 0, outline: 0, fontSize: 14, color: 'var(--ap-ink)', background: 'transparent' }}
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ap-chip-btn"
                style={{ padding: '4px 9px', fontSize: 11 }}
              >
                ESC
              </button>
            </div>

            <div style={{ maxHeight: '58vh', overflowY: 'auto', padding: 8, display: 'grid', gap: 4 }}>
              {matches.length === 0 ? (
                <p style={{ padding: 18, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                  No direct match. Press below to ask the AI Agents Studio about &ldquo;{q}&rdquo;.
                </p>
              ) : (
                matches.map((hit) => (
                  <button
                    key={hit.id}
                    type="button"
                    onClick={() => selectHit(hit)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: 0,
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(13, 148, 136, 0.14)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div>
                      <strong style={{ display: 'block', fontSize: 13.5, color: 'var(--ap-ink)' }}>{hit.title}</strong>
                      <small style={{ color: 'var(--ap-muted)', fontSize: 12 }}>{hit.subtitle}</small>
                    </div>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: 'rgba(148, 163, 184, 0.18)',
                        color: 'var(--ap-ink)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {hit.kind}
                    </span>
                  </button>
                ))
              )}

              {q.trim().length >= 3 && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push(`/ai-agents?q=${encodeURIComponent(q.trim())}`);
                  }}
                  style={{
                    marginTop: 6,
                    padding: '11px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--ap-teal)',
                    background: 'rgba(15, 118, 110, 0.1)',
                    color: 'var(--ap-teal)',
                    fontWeight: 700,
                    fontSize: 13,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  Ask Multi-Agent AI Studio about &ldquo;{q.trim()}&rdquo; →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
