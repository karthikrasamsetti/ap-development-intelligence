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
  { id: 'p-home', kind: 'Page', title: 'AP Portal & Satellite Atlas', subtitle: 'Overview, satellite map, live pulse & dictionary', href: '/' },
  { id: 'p-showcase', kind: 'Page', title: 'APDI Platform Showcase & Tour', subtitle: '6 signature pillars, shareable PNG cards & 60s guided tour', href: '/showcase' },
  { id: 'p-analytics', kind: 'Page', title: 'AP Multi-Chart Analytics Hub', subtitle: '7 interactive SVG charts with synced District & Region filters', href: '/analytics' },
  { id: 'p-const', kind: 'Page', title: 'Constituencies, Swing & 50% Delimitation', subtitle: '175->263 MLA & 25->38 MP Delimitation Predictor + 2029 Swing', href: '/constituencies' },
  { id: 'p-dist', kind: 'Page', title: '28 Districts Satellite Dossiers', subtitle: 'History, Present, Future & MLA seats per district', href: '/districts' },
  { id: 'p-dir', kind: 'Page', title: 'AP Towns, Highways & Symbols Directory', subtitle: '77 Revenue Divisions, Towns/Mandals, NH/Rail corridors & State Symbols', href: '/directory' },
  { id: 'p-map', kind: 'Page', title: 'Real Satellite District Map', subtitle: 'Esri World Imagery + Rail, Electoral & Development layers', href: '/ap-map' },
  { id: 'p-tour', kind: 'Page', title: 'AP Tourism (APTDC)', subtitle: 'Destinations, circuits & tourism.ap.gov.in integration', href: '/tourism' },
  { id: 'p-gal', kind: 'Page', title: 'AP Live Photo Atlas', subtitle: 'Wikimedia Commons, Wikipedia & Openverse CC photography across 28 districts', href: '/gallery' },
  { id: 'p-encyc', kind: 'Page', title: 'AP Encyclopedia', subtitle: 'Complete History, Present, Future & GI Tags dictionary', href: '/encyclopedia' },
  { id: 'p-fut', kind: 'Page', title: 'Future AP 2047', subtitle: 'Quantum Valley, Google $15B AI Hub, Green Hydrogen & Ports', href: '/future-ap' },
  { id: 'p-comp', kind: 'Page', title: 'Compare Districts & Projects', subtitle: 'Side-by-side census, 225 delimitation & logistics calculator', href: '/compare' },
  { id: 'p-ai', kind: 'Page', title: 'AI Agents Studio', subtitle: 'Live SSE streaming Multi-Agent LangGraph analyst squad', href: '/ai-agents' },
  { id: 'p-lab', kind: 'Page', title: 'AI Impact Lab & 2047 Simulator', subtitle: 'What-If GSDP Simulator, 4-Agent AI Council, Radar & AP Quiz', href: '/ai-lab' },
  { id: 'p-notebook', kind: 'Page', title: 'Research Notebook & PDF Dossier', subtitle: 'Watchlist + personal notes & printable PDF/Markdown compiler', href: '/notebook' },
  { id: 'p-weather', kind: 'Page', title: 'AP Weather & Climate Radar', subtitle: 'Live 28-district telemetry, US AQI, coastal winds & 5-day forecast', href: '/weather' },
  { id: 'p-3d', kind: 'Page', title: '3D AP Horizon Skyline', subtitle: 'Interactive 3D extruded isometric map of all 28 AP districts', href: '/horizon-3d' },
  { id: 'p-water', kind: 'Page', title: 'AP Reservoirs & Irrigation Grid', subtitle: 'Polavaram, Srisailam, Prakasam Barrage, Veligonda & HNSS telemetry', href: '/water-grid' },
  { id: 'p-amv', kind: 'Page', title: 'Amaravati Capital Hub & 3D Map', subtitle: 'Govt, Private, ORR/Bridges % tracker, 9 Theme Cities map & daily feed', href: '/amaravati' },
  { id: 'p-proj', kind: 'Page', title: 'AP Projects Space & Features', subtitle: 'Statewide Govt, Private & Regional portfolio + complete feature suite', href: '/projects' },
  { id: 'p-econ', kind: 'Page', title: 'Economy, Budget & Corridors', subtitle: 'GSDP mix, Fiscal Budget, Crops, Seaports & Transit Calculator', href: '/economy' },
  { id: 'p-uae', kind: 'Page', title: 'AP ↔ UAE Corridor & 7-Emirates Twin', subtitle: 'DP World ports, Masdar clean energy, NRI diaspora & UAE satellite lab', href: '/uae' },
  { id: 'p-sources', kind: 'Page', title: 'Data Sources & Provenance', subtitle: 'Allowlisted govt portals, live APIs, pipeline flow & UI badges', href: '/sources' },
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
      href: '/future-ap',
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
                    border: 0,
                    background: '#07141f',
                    color: '#5eead4',
                    fontWeight: 700,
                    fontSize: 13,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  ✦ Ask Multi-Agent AI Studio about &ldquo;{q.trim()}&rdquo; →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
