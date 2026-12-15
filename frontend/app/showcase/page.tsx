'use client';

import Link from 'next/link';
import AnimatedNumber from '../../components/AnimatedNumber';
import APSmartImage from '../../components/APSmartImage';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import { downloadInfographicPng } from '../../lib/apExportCard';
import { AP_MEDIA } from '../../lib/apMedia';

const PILLARS = [
  {
    id: 'sat-gis',
    eyebrow: 'SATELLITE GIS & 175 CONSTITUENCY PINS',
    title: 'Esri World Imagery Across 28 Districts',
    summary:
      'Pixel-aligned boundaries including Markapuram & Polavaram, South Coast Railway tracks, River basins, 2024 mandates, and clickable 175 MLA locator pins.',
    image: AP_MEDIA.konaseemaDelta,
    district: 'Dr. B.R. Ambedkar Konaseema',
    href: '/ap-map',
    cta: 'Launch Real Satellite Map',
  },
  {
    id: 'delimitation',
    eyebrow: 'AP-ONLY 50% DELIMITATION CALCULATOR',
    title: '175 → 263 MLAs · 25 → 38 Lok Sabha MPs',
    summary:
      'Explore both Sec. 26 (225) and the 50% expansion framework (263 MLAs / 38 MPs), 33% Women (~87 MLAs) & SC/ST estimators, 2029 swing simulator, and CSV/PNG exports.',
    image: AP_MEDIA.amaravatiFuture,
    district: 'Guntur',
    href: '/constituencies',
    cta: 'Simulate 263 / 38 Seats',
  },
  {
    id: 'live-photos',
    eyebrow: 'CLEAR PHOTOGRAPHY + CORNER ⓘ POPOVER',
    title: 'Multi-Source Wikimedia & Wikipedia Visuals',
    summary:
      'Unobstructed real CC photography from Wikimedia Commons, Wikipedia REST & Openverse across every screen, with compact corner ⓘ metadata and explicit i·AI fallback badges.',
    image: AP_MEDIA.tirumalaSunrise,
    district: 'Tirupati',
    href: '/gallery',
    cta: 'Explore Live Photo Atlas',
  },
  {
    id: 'climate-ports',
    eyebrow: 'OPEN-METEO RADAR · 7 SEAPORTS · RESERVOIRS',
    title: 'Live 28-District Weather, Flood & Marine Grid',
    summary:
      'Real-time temperature, US AQI, heatwave/gale alerts, 7-seaport marine berth readiness winds, plus Polavaram, Srisailam, Prakasam Barrage & Veligonda telemetry.',
    image: AP_MEDIA.vizagCoast,
    district: 'Visakhapatnam',
    href: '/weather',
    cta: 'Open Weather & Port Radar',
  },
  {
    id: 'directory',
    eyebrow: '28 DISTRICTS · 77 DIVISIONS · HIGHWAYS & SYMBOLS',
    title: 'Everything About AP Directory & Encyclopedia',
    summary:
      'Search 140+ towns/mandals, PIN prefixes, NH-16/SCoR Rail, Crop & Soil zones, Sports legends, Startups, State Symbols, and narrated ▶ Play AP Story history.',
    image: AP_MEDIA.lepakshiHeritage,
    district: 'Sri Sathya Sai',
    href: '/directory',
    cta: 'Open AP Complete Directory',
  },
  {
    id: 'ai-squad',
    eyebrow: 'FASTAPI + NEXT.JS SSE · RESEARCH NOTEBOOK',
    title: 'Streaming AI Squad & Custom PDF Compiler',
    summary:
      'Ask Voice/Streaming LangGraph analysts (`en-IN` / `te-IN`), debate 2047 targets in the 4-Agent AI Council, and compile Watchlist + Notes into a custom PDF dossier.',
    image: AP_MEDIA.quantumHydrogen,
    district: 'Visakhapatnam',
    href: '/ai-agents',
    cta: 'Ask Multi-Agent AI Squad',
  },
];

export default function ShowcasePage() {
  const { selectedDistrict, copyShareUrl } = useDistrictFilter();

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="APDI Showcase & Platform Tour" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            FLAGSHIP PLATFORM HIGHLIGHTS · {selectedDistrict ? selectedDistrict.toUpperCase() : 'ALL 28 DISTRICTS'}
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2.1rem, 4.4vw, 3.3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Why Andhra Pradesh Development Intelligence
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '72ch', margin: '0 0 18px', fontSize: 15, lineHeight: 1.6 }}>
            A single unified encyclopedia, real satellite GIS map, 50% Delimitation (263 MLA / 38 MP) modeler, live
            climate &amp; reservoir telemetry desk, real Wikimedia photo atlas, and streaming AI studio covering all 28
            districts of Andhra Pradesh.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ap-btn ap-btn-teal"
              onClick={() => copyShareUrl('/showcase')}
            >
              🔗 Copy Shareable Link
            </button>
            <button
              type="button"
              className="ap-btn"
              onClick={() =>
                downloadInfographicPng({
                  filename: 'apdi-platform-highlights.png',
                  eyebrow: 'ANDHRA PRADESH DEVELOPMENT INTELLIGENCE',
                  title: '28 Districts · 175→263 MLAs · 2047 Vision',
                  subtitle: 'Satellite GIS · Wikimedia Photo Atlas · Live Weather/Dams · Multi-Agent AI',
                  metrics: [
                    { label: 'District Coverage', value: 'All 28 Districts' },
                    { label: '50% Delimitation', value: '263 MLA / 38 MP' },
                    { label: 'Coastline & Ports', value: '974 km · 7 Seaports' },
                    { label: 'Vision 2047 Goal', value: '$2.4T GSDP' },
                    { label: 'Clean Energy Pipeline', value: '48.8 GW Corridor' },
                    { label: 'Interactive Routes', value: '50+ Pages & APIs' },
                  ],
                  footer: 'Share APDI · Built for Andhra Pradesh Intelligence & Citizen Research',
                })
              }
            >
              ⬇ Export Highlight PNG
            </button>
            <AudioBriefButton
              label="Listen Showcase Overview"
              text="Welcome to Andhra Pradesh Development Intelligence. Explore all 28 districts on Esri satellite imagery, simulate the 50 percent expansion to 263 Assembly and 38 Lok Sabha seats, browse real Wikimedia Commons photography, monitor live Open-Meteo weather and dams, and consult our streaming AI squad."
            />
          </div>
        </div>
      </section>

      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">District &amp; Constituency Matrix</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={28} /> Dist · <AnimatedNumber value={175} />→<AnimatedNumber value={263} />
          </div>
          <div className="ap-kpi-sub">All 77 Revenue Divisions &amp; 25→38 MP Delimitation</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Interactive Screens &amp; APIs</div>
          <div className="ap-kpi-value">50+ Routes</div>
          <div className="ap-kpi-sub">Analytics, 3D Horizon, Directory, Notebook &amp; PWA</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Live Open Data Feeds</div>
          <div className="ap-kpi-value">4 Real-Time APIs</div>
          <div className="ap-kpi-sub">Open-Meteo, Wikimedia/Wikipedia, APTDC &amp; Publisher RSS</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Bilingual &amp; Adaptive Themes</div>
          <div className="ap-kpi-value">EN/తెలుగు · 3 UI</div>
          <div className="ap-kpi-sub">Light, Obsidian Dark &amp; ✦ Holo-FX Modes</div>
        </div>
      </section>

      <section className="ap-grid-3">
        {PILLARS.map((p) => (
          <article key={p.id} className="ap-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div className="ap-card-media">
              <APSmartImage src={p.image} alt={p.title} district={p.district} caption={p.title} />
            </div>
            <div className="ap-card-body">
              <span className="ap-card-meta">{p.eyebrow}</span>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <div className="ap-card-foot" style={{ marginTop: 'auto' }}>
                <Link href={p.href} style={{ fontWeight: 800, color: 'var(--ap-teal-dark)' }}>
                  {p.cta} →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
