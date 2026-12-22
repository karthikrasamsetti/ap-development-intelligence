'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import APBoundaryMap from './APBoundaryMap';
import APSmartImage from './APSmartImage';
import AudioBriefButton from './AudioBriefButton';
import { useDistrictFilter } from './DistrictContext';
import LivePhotoGallery from './LivePhotoGallery';
import {
  ActivitySection,
  BriefingSection,
  useIntelligence,
  type Candidate,
  type Developments,
} from './LiveIntelligenceDesk';
import { AP_DISTRICT_TOWN_ATLAS } from '../lib/apDirectory';
import { AP_ELECTORAL_SUMMARY, ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../lib/apElectoral';
import { downloadInfographicPng } from '../lib/apExportCard';
import {
  AP_STATE_SNAPSHOT,
  CULTURAL_HERITAGE_DICTIONARY,
  DISTRICT_DOSSIERS,
  ENCYCLOPEDIA_ENTRIES,
  FUTURE_AP_PROJECTS,
  type EraKey,
} from '../lib/apKnowledge';
import { AMARAVATI_CAPITAL_SUMMARY, AMARAVATI_PROJECTS } from '../lib/apAmaravati';
import { STATEWIDE_PROJECT_PORTFOLIO, type StatewideProjectType } from '../lib/apProjectsCatalog';
import { APTDC_PORTAL, TOURISM_DESTINATIONS } from '../lib/apTourism';
import { getDistrictMedia, getModuleMedia } from '../lib/apMedia';
import { safeExternal, type LiveItem } from '../lib/liveFeed';

type News = {
  id: string;
  title: string;
  url: string;
  source: string;
  published: string | null;
  category: string;
};
type RecordItem = Candidate | LiveItem;

const HERO_SLIDES = [
  {
    src: '/media/ap-vizag-coast.webp',
    badge: 'ECONOMIC & AI POWERHOUSE',
    title: 'Visakhapatnam Coast & Tech Horizon',
    caption: 'Google $15B AI Data Center Hub, Bay Tech City, Blue Flag Rushikonda Beach & Eastern Naval Command.',
    href: '/future-ap',
    cta: 'Explore Future AP',
    region: 'Uttarandhra',
  },
  {
    src: '/media/ap-amaravati-future.webp',
    badge: 'GREENFIELD CAPITAL & QUANTUM VALLEY',
    title: 'Amaravati Blue-Green Smart Capital',
    caption: 'Krishna Riverfront masterplan, Quantum Valley (IBM/TCS/L&T ecosystem) & 2,200-year Satavahana heritage.',
    href: '/amaravati',
    cta: 'Open Amaravati Hub',
    region: 'Coastal Andhra',
  },
  {
    src: '/media/ap-araku-valley.webp',
    badge: 'APTDC ECO-TOURISM · EASTERN GHATS',
    title: 'Araku Valley & Borra Caves',
    caption: 'GI-tagged tribal Arabica coffee estates, misty Eastern Ghats peaks, and 150-million-year limestone caverns.',
    href: '/tourism',
    cta: 'Open AP Tourism',
    region: 'Uttarandhra',
  },
  {
    src: '/media/ap-quantum-hydrogen.webp',
    badge: 'CLEAN ENERGY · ₹2.2L CR COMMITMENTS',
    title: 'Green Hydrogen Valley & Coastal Ports',
    caption: '48.8 GW clean corridor linked to Pudimadaka, Kakinada, Machilipatnam, Ramayapatnam & Mulapeta ports.',
    href: '/future-ap',
    cta: 'See Mega Projects',
    region: 'Godavari Delta',
  },
  {
    src: '/media/ap-gandikota-canyon.webp',
    badge: 'RAYALASEEMA WONDER · APTDC',
    title: 'Gandikota Gorge & Belum Caves',
    caption: 'Dramatic Pennar River red-sandstone cliffs alongside Kopparthy & Orvakal smart industrial cities.',
    href: '/tourism',
    cta: 'Plan Trip',
    region: 'Rayalaseema',
  },
  {
    src: '/media/ap-tirumala-sunrise.webp',
    badge: 'SPIRITUAL & SPACE CORRIDOR',
    title: 'Tirumala Seven Hills & Sriharikota',
    caption: 'Tirumala Venkateswara sacred heritage paired with ISRO SDSC SHAR spaceport & Sri City electronics.',
    href: '/constituencies',
    cta: 'Constituencies',
    region: 'Rayalaseema',
  },
];

const modules = [
  ['Amaravati Capital Hub & Map', '/amaravati', 'Govt, Private & Civic tracker, 9 Theme Cities map, 3D Skyline & CRDA live feed.'],
  ['AP Encyclopedia & Pioneers', '/encyclopedia', 'Timeline scrubber (230 BCE–2047), Pioneers, Food & GI Trail, 28 districts.'],
  ['Analytics Hub (7 Charts)', '/analytics', 'Interactive Donut, Bar Rankings, Temp vs AQI Scatter, GSDP & Matrix Charts.'],
  ['Constituencies, Swing & Delimitation', '/constituencies', '175 Assembly & 25 Lok Sabha seats, 2029 Swing & 225 Delimitation Predictor.'],
  ['AP Tourism & Festivals', '/tourism', 'Official tourism.ap.gov.in circuits, Haritha stays, weather & 3-day AI planner.'],
  ['APDI Highlights & Showcase', '/showcase', 'Platform tour, shareable PNG fact cards & OpenGraph showcase hub.'],
  ['AP Visual Atlas (Live)', '/gallery', 'Multi-source Wikimedia Commons, Wikipedia & Openverse CC photos for 28 districts.'],
  ['AP Towns, Highways & Symbols', '/directory', 'Search towns, 77 divisions, PIN prefixes, NH corridors, SCoR rail & state symbols.'],
  ['AI Agents Studio & SSE Stream', '/ai-agents', 'Live streaming LangGraph squad, GO/PDF extractor & investor advisor.'],
  ['AI Impact Lab & 2047 Sim', '/ai-lab', 'What-If 2047 GSDP Simulator, 4-Agent AI Council, Radar & AP Quiz.'],
  ['Research Notebook & Dossier', '/notebook', 'Synced Watchlist + personal notes & printable PDF/Markdown report compiler.'],
  ['Weather & Climate Radar', '/weather', 'Live 28-district telemetry, AQI, coastal wind radar & 5-day outlooks.'],
  ['3D Horizon Skyline (28)', '/horizon-3d', 'Interactive isometric 3D district columns for capex, clean energy & weather.'],
  ['Reservoirs & Water Grid', '/water-grid', 'Polavaram, Dowleswaram, Prakasam, Srisailam & Veligonda command simulator.'],
  ['Economy, Ports & Universities', '/economy', 'GSDP mix, VCIC/CBIC/HBIC corridors, seaports, airports & IIT/IIM/AIIMS hub.'],
  ['Government Schemes Wizard', '/schemes', 'Eligibility finder for Farmers, Students, Women, Seniors & MSMEs.'],
  ['Future AP 2047 & Gantt', '/future-ap', 'Swarna Andhra 2047, Google AI Hub, Quantum Valley & milestone tracker.'],
  ['Districts (28) & PDF Export', '/districts', 'Satellite dossiers, live weather/AQI & printable PDF/Markdown export.'],
  ['Real Satellite Map + GPS Pins', '/ap-map', 'Esri World Imagery + rivers, corridors, electoral & development layers.'],
  ['Compare Districts (28)', '/compare', 'Compare any two AP districts across economy, history, seats & tourism.'],
  ['Live News & AI Digest', '/news', 'Real-time publisher headlines summarized by the AI News Digest.'],
  ['Data Sources & Pipeline', '/sources', 'Transparent upstream APIs, allowlisted govt portals & UI trust badges.'],
  ['Daily AP Briefing', '/briefing-history', 'Read and revisit published, source-linked daily editions.'],
] as const;

const stageLabel = (stage: string) =>
  stage === 'mou_signed' ? 'MoU signed' : stage === 'unknown' ? 'Stage unconfirmed' : stage.replaceAll('_', ' ');
const number = (value?: number | null) => (value == null ? '—' : value.toLocaleString('en-IN'));
const money = (value?: number | null) => (value == null ? '—' : `₹${number(value)} cr`);
const date = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

function RecordEntry({ item }: { item: RecordItem }) {
  const draft = 'evidence' in item ? item : null;
  const source = safeExternal(item.source_url);
  const dateValue = item.source_published_on || item.source_collected_at;
  return (
    <details className="atlas-record">
      <summary>
        <span className="atlas-record-title">{item.title}</span>
        <span className="atlas-record-meta">
          {draft ? 'Unverified AI lead' : 'Verified record'} · {stageLabel(item.stage)}
          {item.district && ` · ${item.district}`}
          {dateValue && (
            <>
              {' '}
              · {item.source_published_on ? 'Published' : 'Collected'}{' '}
              <time dateTime={dateValue}>{date(dateValue)}</time>
            </>
          )}
        </span>
      </summary>
      <div className="atlas-record-body">
        <p>
          {item.district ?? 'District unconfirmed'} · {item.sector || item.category}
        </p>
        <dl className="atlas-record-facts">
          <div>
            <dt>Reported investment</dt>
            <dd>{money(item.investment_inr_crore)}</dd>
          </div>
          <div>
            <dt>Expected jobs</dt>
            <dd>{number(item.expected_jobs)}</dd>
          </div>
          <div>
            <dt>Actual jobs created</dt>
            <dd>{number(item.jobs_created)}</dd>
          </div>
        </dl>
        {'summary' in item && item.summary && <p>{item.summary}</p>}
        {draft?.warnings.length ? (
          <ul>
            {draft.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        ) : null}
        {source && (
          <a href={source} target="_blank" rel="noopener noreferrer">
            {item.source_name || 'Original source'} ↗
          </a>
        )}
        {draft &&
          Object.entries(draft.field_evidence).map(([field, quote]) => (
            <blockquote key={field}>
              <strong>{field.replaceAll('_', ' ')}</strong>
              <br />
              {quote}
            </blockquote>
          ))}
        {draft?.evidence.map((evidence) => (
          <blockquote key={`${evidence.snapshot_id}-${evidence.quote}`}>
            {evidence.quote}
            {safeExternal(evidence.url) && (
              <footer>
                <a href={evidence.url} target="_blank" rel="noopener noreferrer">
                  {evidence.source_name} ↗
                </a>
              </footer>
            )}
          </blockquote>
        ))}
      </div>
    </details>
  );
}

function DistrictImpact({ district }: { district: string }) {
  const result = useIntelligence<Developments>(`/api/live-intelligence?district=${encodeURIComponent(district)}`);
  const data = result?.data;
  const dossier = DISTRICT_DOSSIERS.find(
    (d) => d.name.toLowerCase() === district.toLowerCase() || d.geoKey?.toLowerCase() === district.toLowerCase()
  );
  const seats = ASSEMBLY_CONSTITUENCIES.filter((c) => c.district.toLowerCase() === district.toLowerCase());
  const lokSabha = LOK_SABHA_SEATS.filter((ls) =>
    ls.districts.some((d) => d.toLowerCase() === district.toLowerCase())
  );

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {dossier && (
        <div className="ap-card-media-sm" style={{ borderRadius: 12 }}>
          <APSmartImage src={getDistrictMedia(district, dossier.region)} district={district} alt={district} />
          <span className="ap-card-badge">{dossier.region}</span>
        </div>
      )}
      <div>
        <p className="atlas-district-label" style={{ margin: 0, fontFamily: 'var(--ap-font-mono)', fontSize: 11 }}>
          {dossier ? `${dossier.region.toUpperCase()} · HQ: ${dossier.hq.toUpperCase()}` : 'DISTRICT SATELLITE DOSSIER'}
        </p>
        <h3 style={{ margin: '4px 0', fontFamily: 'var(--ap-font-display)' }}>{district}</h3>
        {dossier && (
          <p style={{ fontSize: 12.5, color: 'var(--ap-teal-dark)', fontWeight: 700, margin: '2px 0 6px' }}>{dossier.tagline}</p>
        )}
      </div>

      {dossier && (
        <div
          style={{
            display: 'grid',
            gap: 8,
            padding: 12,
            borderRadius: 12,
            background: 'var(--ap-bg)',
            border: '1px solid var(--ap-line)',
            fontSize: 12.5,
            lineHeight: 1.5,
          }}
        >
          <div>
            <strong style={{ color: 'var(--ap-ink)' }}>History: </strong>
            <span style={{ color: 'var(--ap-ink-soft)' }}>{dossier.history}</span>
          </div>
          <div>
            <strong style={{ color: 'var(--ap-ink)' }}>Present: </strong>
            <span style={{ color: 'var(--ap-ink-soft)' }}>{dossier.present}</span>
          </div>
          <div>
            <strong style={{ color: 'var(--ap-teal-dark)' }}>Future AP: </strong>
            <span style={{ color: 'var(--ap-ink-soft)' }}>{dossier.future}</span>
          </div>
          <div>
            <strong style={{ color: 'var(--ap-ink)' }}>Tourism &amp; GI: </strong>
            <span style={{ color: 'var(--ap-ink-soft)' }}>
              {dossier.topTourism.join(' · ')} ({dossier.signatureTags.join(', ')})
            </span>
          </div>
        </div>
      )}

      {seats.length > 0 && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: '#07141f',
            color: '#e2edf5',
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <strong style={{ color: '#5eead4' }}>Electoral Profile ({seats.length} MLA Seats)</strong>
            <Link href="/constituencies" style={{ color: '#7dd3fc', fontWeight: 700 }}>
              Full 2024 Data ↗
            </Link>
          </div>
          {lokSabha.length > 0 && (
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 6 }}>
              Lok Sabha: {lokSabha.map((ls) => `${ls.name} (${ls.party})`).join(', ')}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {seats.map((s) => (
              <span
                key={s.name}
                style={{
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.08)',
                  fontSize: 11,
                }}
              >
                {s.name} · <strong style={{ color: '#fbbf24' }}>{s.party}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {!data ? (
        <p role="status" style={{ fontSize: 12, color: '#64748b' }}>
          {result?.error
            ? 'Live backend database offline — showing curated district dossier & electoral seats above.'
            : 'Checking live district database…'}
        </p>
      ) : (
        <>
          <dl className="atlas-district-facts" style={{ margin: '6px 0' }}>
            <div>
              <dt>Proposed investment</dt>
              <dd>{money(data.metrics.proposed_investment_inr_crore)}</dd>
              <small>Source-backed AI leads</small>
            </div>
            <div>
              <dt>Actual jobs created</dt>
              <dd>{number(data.metrics.verified_jobs_created)}</dd>
              <small>Verified records</small>
            </div>
          </dl>
          {data.verified.length === 0 && data.candidates.length === 0 ? (
            <p style={{ fontSize: 12, color: '#64748b' }}>No live database records matched for {district} yet.</p>
          ) : (
            [...data.verified, ...data.candidates].slice(0, 4).map((item) => <RecordEntry key={item.id} item={item} />)
          )}
        </>
      )}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, fontWeight: 700 }}>
        <Link href={`/ai-agents?q=${encodeURIComponent(`Full executive dossier on ${district} district`)}`}>
          AI Brief ↗
        </Link>
        <Link href="/districts">Satellite Dossier ↗</Link>
        <Link href="/constituencies">Constituencies ↗</Link>
        <Link href="/compare">Compare ↗</Link>
      </div>
    </div>
  );
}

export default function APAtlas() {
  const router = useRouter();
  const { selectedDistrict, setSelectedDistrict, copyShareUrl } = useDistrictFilter();

  const news = useIntelligence<{ news: News[] }>('/api/ap-pulse');
  const developments = useIntelligence<Developments>(
    selectedDistrict
      ? `/api/live-intelligence?limit=6&district=${encodeURIComponent(selectedDistrict)}`
      : '/api/live-intelligence?limit=6'
  );
  const data = developments?.data;

  const [slide, setSlide] = useState(0);
  const [era, setEra] = useState<EraKey>('future');
  const [feed, setFeed] = useState<'updates' | 'events'>('updates');
  const [showDrafts, setShowDrafts] = useState(false);
  const [heroPrompt, setHeroPrompt] = useState('');
  const [omniQuery, setOmniQuery] = useState('');
  const [dashProjType, setDashProjType] = useState<'All' | StatewideProjectType>('All');
  const [dashProjRegion, setDashProjRegion] = useState<
    'All Regions' | 'Amaravati Capital' | 'Uttarandhra' | 'Godavari Delta' | 'Coastal Andhra' | 'Rayalaseema' | 'Multi-District'
  >('All Regions');
  const [selectedDashProjectId, setSelectedDashProjectId] = useState<string>(STATEWIDE_PROJECT_PORTFOLIO[0]?.id ?? '');
  const autopilotStatusRes = useIntelligence<{
    autoPilot?: { enabled: boolean; lastRunAt: string | null; lastStatus: string; lastSummary: string };
    amaravatiOverrides?: Record<string, { progressPct: number; stage?: string; weeklyNote?: string; sourceUrl?: string }>;
    statewideOverrides?: Record<string, { progressPct: number; stage?: string; weeklyNote?: string; sourceUrl?: string }>;
    snapshot?: {
      ranAt: string;
      officialOrders?: Array<{ id: string; kind: string; title: string; source: string; url: string; district: string }>;
      districtPulse?: Array<{ district: string; pulseScore: number; newsVelocity: number }>;
    };
  }>('/api/autopilot/status');
  const weather = useIntelligence<{
    district: string;
    temperatureC: number | null;
    condition: string;
    usAqi: number | null;
    aqiLabel: string;
  }>(`/api/ap-weather?district=${encodeURIComponent(selectedDistrict || 'Guntur')}`);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const selectedDossier = useMemo(
    () => DISTRICT_DOSSIERS.find((d) => d.name.toLowerCase() === selectedDistrict.toLowerCase()),
    [selectedDistrict]
  );

  // Strict filtering when a district is selected!
  const articles = useMemo(() => {
    const raw = (news?.data?.news ?? []).filter((item) => safeExternal(item.url));
    if (!selectedDistrict) return raw;
    const keys = [selectedDistrict.toLowerCase(), selectedDossier?.hq.toLowerCase()].filter(Boolean) as string[];
    return raw.filter((item) => keys.some((k) => item.title.toLowerCase().includes(k)));
  }, [news, selectedDistrict, selectedDossier]);

  const events = articles.filter(
    (item) =>
      item.category === 'summits' || /\b(?:summit|conference|expo|conclave|convention|forum)\b/i.test(item.title)
  );
  const headlines = (feed === 'updates' ? articles : events).slice(0, 6);
  const records = showDrafts ? data?.candidates : data?.verified;

  const matchingSlides = useMemo(() => {
    if (!selectedDossier) return HERO_SLIDES;
    const regional = HERO_SLIDES.filter((s) => s.region === selectedDossier.region);
    return regional.length ? regional : HERO_SLIDES;
  }, [selectedDossier]);
  const activeSlide = matchingSlides[slide % matchingSlides.length];

  const eraEntries = useMemo(() => {
    const base = ENCYCLOPEDIA_ENTRIES.filter((entry) => entry.era === era);
    if (!selectedDistrict) return base;
    return base.filter((e) => e.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase()));
  }, [era, selectedDistrict]);

  const futureProjects = useMemo(() => {
    if (!selectedDistrict) return FUTURE_AP_PROJECTS.slice(0, 4);
    return FUTURE_AP_PROJECTS.filter((p) =>
      p.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())
    );
  }, [selectedDistrict]);

  const tourismHighlights = useMemo(() => {
    if (!selectedDistrict) return TOURISM_DESTINATIONS.slice(0, 6);
    return TOURISM_DESTINATIONS.filter((t) => t.district.toLowerCase() === selectedDistrict.toLowerCase());
  }, [selectedDistrict]);

  const culturalHighlights = useMemo(() => {
    if (!selectedDistrict) return CULTURAL_HERITAGE_DICTIONARY.slice(0, 3);
    return CULTURAL_HERITAGE_DICTIONARY.filter((c) =>
      c.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())
    );
  }, [selectedDistrict]);

  const districtSeats = useMemo(() => {
    if (!selectedDistrict) return ASSEMBLY_CONSTITUENCIES;
    return ASSEMBLY_CONSTITUENCIES.filter((c) => c.district.toLowerCase() === selectedDistrict.toLowerCase());
  }, [selectedDistrict]);

  const amaravatiLiveProjects = useMemo(() => {
    const ovMap = autopilotStatusRes?.data?.amaravatiOverrides ?? {};
    return AMARAVATI_PROJECTS.map((p) => {
      const ov = ovMap[p.id];
      return ov && Number.isFinite(ov.progressPct) ? { ...p, progressPct: ov.progressPct } : p;
    });
  }, [autopilotStatusRes]);

  const filteredDashProjects = useMemo(() => {
    const amvAvg = Math.round(
      amaravatiLiveProjects.reduce((s, p) => s + p.progressPct, 0) / Math.max(1, amaravatiLiveProjects.length)
    );
    const stOvMap = autopilotStatusRes?.data?.statewideOverrides ?? {};
    const syncedList = STATEWIDE_PROJECT_PORTFOLIO.map((item) => {
      if (item.id === 'st-amaravati-core') return { ...item, progressPct: amvAvg };
      const ov = stOvMap[item.id];
      if (!ov) return item;
      return {
        ...item,
        progressPct: Number.isFinite(ov.progressPct) ? ov.progressPct : item.progressPct,
        stage: ov.stage || item.stage,
        doneSummary: ov.weeklyNote ? `${item.doneSummary} · Auto-Sync: ${ov.weeklyNote}` : item.doneSummary,
      };
    });
    const matchesBase = syncedList.filter((item) => {
      if (dashProjType !== 'All' && item.type !== dashProjType) return false;
      if (dashProjRegion !== 'All Regions' && item.region !== dashProjRegion) return false;
      return true;
    });
    if (!selectedDistrict) return matchesBase;
    const distLow = selectedDistrict.toLowerCase();
    const direct = matchesBase.filter(
      (item) => item.district.toLowerCase() === distLow || item.region === 'Multi-District'
    );
    if (direct.length > 0) return direct;
    if (selectedDossier) {
      const byRegion = matchesBase.filter((item) => item.region === selectedDossier.region);
      if (byRegion.length > 0) return byRegion;
    }
    return matchesBase;
  }, [amaravatiLiveProjects, autopilotStatusRes, dashProjType, dashProjRegion, selectedDistrict, selectedDossier]);

  const autoOrders = useMemo(() => {
    const raw = autopilotStatusRes?.data?.snapshot?.officialOrders ?? [];
    if (!selectedDistrict) return raw.slice(0, 4);
    const distHits = raw.filter((o) => o.district.toLowerCase() === selectedDistrict.toLowerCase());
    return (distHits.length ? distHits : raw).slice(0, 4);
  }, [autopilotStatusRes, selectedDistrict]);

  const selectedPulse = useMemo(() => {
    const list = autopilotStatusRes?.data?.snapshot?.districtPulse ?? [];
    if (!selectedDistrict) return null;
    return list.find((p) => p.district.toLowerCase() === selectedDistrict.toLowerCase()) ?? null;
  }, [autopilotStatusRes, selectedDistrict]);

  const activeDashProject = useMemo(
    () => filteredDashProjects.find((p) => p.id === selectedDashProjectId) ?? filteredDashProjects[0] ?? null,
    [filteredDashProjects, selectedDashProjectId]
  );

  const regionalStats = useMemo(() => {
    const regions = ['Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema'] as const;
    return regions.map((region) => {
      const dists = DISTRICT_DOSSIERS.filter((d) => d.region === region);
      const distNames = new Set(dists.map((d) => d.name));
      const seats = ASSEMBLY_CONSTITUENCIES.filter((c) => distNames.has(c.district)).length;
      const projects = FUTURE_AP_PROJECTS.filter((p) => p.districts.some((d) => distNames.has(d))).length;
      const tourism = TOURISM_DESTINATIONS.filter((t) => t.region === region).length;
      return { region, districts: dists.length, seats, projects, tourism };
    });
  }, []);

  const omniHits = useMemo(() => {
    const q = omniQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: Array<{ label: string; meta: string; district?: string; href: string }> = [];
    for (const row of AP_DISTRICT_TOWN_ATLAS) {
      if (
        row.district.toLowerCase().includes(q) ||
        row.hq.toLowerCase().includes(q) ||
        row.pinPrefix.includes(q) ||
        row.majorTownsAndMandals.some((m) => m.toLowerCase().includes(q)) ||
        row.revenueDivisions.some((rv) => rv.toLowerCase().includes(q))
      ) {
        hits.push({
          label: `${row.district} (${row.hq} · PIN ${row.pinPrefix}xx)`,
          meta: `Towns: ${row.majorTownsAndMandals.slice(0, 4).join(', ')}`,
          district: row.district,
          href: '/directory',
        });
      }
    }
    for (const s of ASSEMBLY_CONSTITUENCIES) {
      if (s.name.toLowerCase().includes(q) || s.winner.toLowerCase().includes(q)) {
        hits.push({
          label: `${s.name} Assembly (${s.party})`,
          meta: `${s.district} · MLA: ${s.winner}`,
          district: s.district,
          href: '/constituencies',
        });
      }
    }
    return hits.slice(0, 6);
  }, [omniQuery]);

  function handleHeroAsk(e: FormEvent) {
    e.preventDefault();
    const q = heroPrompt.trim();
    if (!q) return;
    router.push(`/ai-agents?q=${encodeURIComponent(q)}`);
  }

  return (
    <main className="ap-portal">
      {/* Live AP Ticker */}
      <div className="ap-ticker">
        <span className="ap-ticker-badge">{selectedDistrict ? `${selectedDistrict.toUpperCase()} LIVE` : 'LIVE AP PULSE'}</span>
        <div className="ap-ticker-text">
          {articles[0]
            ? `${articles[0].title} (${articles[0].source})`
            : selectedDistrict && selectedDossier
              ? `${selectedDossier.name} (${selectedDossier.region}) · HQ: ${selectedDossier.hq} · ${selectedDossier.future}`
              : 'Swarna Andhra @ 2047 · Amaravati Quantum Valley · Google $15B Vizag AI Hub · 175 Assembly & 25 Lok Sabha Constituencies · APTDC Tourism'}
        </div>
        <Link href="/news" className="ap-ticker-link">
          All News ↗
        </Link>
      </div>

      {/* Easy-Use Quick-Start Task Strip + Instant AP Town/Mandal/MLA Omni-Find */}
      <section
        className="ap-card"
        aria-label="Quick start and find anything in AP"
        style={{
          padding: '12px 16px',
          marginBottom: 18,
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--ap-teal-dark)', letterSpacing: '0.06em' }}>
            QUICK START:
          </span>
          <Link href="/amaravati" className="ap-chip-btn primary" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            Amaravati Capital &amp; 3D
          </Link>
          <Link href="/projects" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            AP Projects Space
          </Link>
          <Link href="/constituencies" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            50% Delimitation (263/38)
          </Link>
          <a href="#district-atlas" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            28-District Satellite Map
          </a>
          <Link href="/directory" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            Towns, Highways &amp; Symbols
          </Link>
          <Link href="/gallery" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            Real AP Photo Atlas
          </Link>
          <Link href="/weather" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            Weather &amp; Reservoirs
          </Link>
          <Link href="/notebook" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
            My Notebook
          </Link>
        </div>

        <div style={{ position: 'relative' }}>
          <input
            type="search"
            aria-label="Instant find town, mandal, PIN code, district, or MLA"
            placeholder="Instant Find: Type any AP town, mandal, PIN prefix, MLA constituency, or district (e.g. Bhimavaram, Araku, 517, Pithapuram)..."
            value={omniQuery}
            onChange={(e) => setOmniQuery(e.target.value)}
            className="ap-input"
            style={{ fontSize: 13 }}
          />
          {omniHits.length > 0 && (
            <div
              style={{
                marginTop: 8,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 8,
              }}
            >
              {omniHits.map((hit) => (
                <Link
                  key={`${hit.href}-${hit.label}`}
                  href={hit.href}
                  onClick={() => {
                    if (hit.district) setSelectedDistrict(hit.district);
                    setOmniQuery('');
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--ap-line)',
                    background: 'var(--ap-surface)',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: 12.5, color: 'var(--ap-teal-dark)' }}>{hit.label} →</strong>
                  <small style={{ color: 'var(--ap-muted)', fontSize: 11.5 }}>{hit.meta}</small>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Global District Context Banner */}
      {selectedDistrict && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            padding: '12px 18px',
            marginBottom: 20,
            borderRadius: 10,
            background: '#0b1220',
            borderLeft: '4px solid #0d9488',
            color: '#fff',
          }}
        >
          <div style={{ fontSize: 13 }}>
            <strong>District Filter:</strong> {selectedDistrict} · HQ: {selectedDossier?.hq || '—'} ·{' '}
            {districtSeats.length} MLA Constituencies
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link
              href={`/ai-agents?q=${encodeURIComponent(`Complete briefing on ${selectedDistrict} district history, future projects, constituencies and tourism`)}`}
              className="ap-chip-btn"
              style={{ padding: '5px 12px' }}
            >
              AI Brief
            </Link>
            <Link href="/constituencies" className="ap-chip-btn" style={{ padding: '5px 12px' }}>
              {districtSeats.length} Seats ↗
            </Link>
            <button
              type="button"
              onClick={() => setSelectedDistrict('')}
              className="ap-chip-btn"
              style={{ padding: '5px 12px', cursor: 'pointer' }}
            >
              Reset Filter ✕
            </button>
          </div>
        </div>
      )}

      {/* Hero Bento */}
      <section className="ap-hero" aria-label="Andhra Pradesh Flagship Overview">
        <div className="ap-hero-card">
          <div>
            <span className="ap-eyebrow">
              <span>◆</span> {selectedDistrict ? `${selectedDistrict.toUpperCase()} DISTRICT PORTAL` : 'ANDHRA PRADESH · DICTIONARY & LIVE INTELLIGENCE'}
            </span>
            <h1>
              {selectedDistrict ? (
                <>
                  <em>{selectedDistrict}</em> in Focus.
                </>
              ) : (
                <>
                  History, Present &amp; <em>Future AP</em> in one Atlas.
                </>
              )}
            </h1>
            <p className="ap-hero-lead">
              {selectedDossier
                ? `${selectedDossier.tagline}. ${selectedDossier.present} ${selectedDossier.future}`
                : 'Explore 2,200+ years of Telugu heritage, all 28 districts on real satellite imagery, 175 Assembly & 25 Lok Sabha constituencies, Swarna Andhra @ 2047 mega-projects, official APTDC Tourism & multi-agent AI analysts.'}
            </p>

            <form onSubmit={handleHeroAsk} className="ap-hero-prompt">
              <input
                aria-label="Ask AP AI Agents anything"
                placeholder={
                  selectedDistrict
                    ? `Ask AI Agents about ${selectedDistrict}: future projects, MLA seats, history, tourism...`
                    : 'Ask AI Agents: Amaravati Quantum Valley, Vizag Google AI, 2024 election, Araku trip...'
                }
                value={heroPrompt}
                onChange={(e) => setHeroPrompt(e.target.value)}
              />
              <button type="submit">Ask AI Agents</button>
            </form>
          </div>

          <div className="ap-hero-actions">
            <a className="ap-btn ap-btn-primary" href="#district-atlas">
              Real Satellite Map ↓
            </a>
            <Link href="/constituencies" className="ap-btn">
              {selectedDistrict ? `${districtSeats.length} MLA Seats` : '175 Constituencies'}
            </Link>
            <Link href="/tourism" className="ap-btn ap-btn-teal">
              AP Tourism (APTDC) ↗
            </Link>
            <Link href="/economy" className="ap-btn">
              Economy &amp; Ports
            </Link>
            <AudioBriefButton
              label="Listen Brief"
              text={
                selectedDossier
                  ? `${selectedDossier.name} district briefing. ${selectedDossier.tagline}. ${selectedDossier.present} ${selectedDossier.future}`
                  : 'Andhra Pradesh Intelligence Portal. Swarna Andhra 2047 targets a 2.4 trillion dollar economy anchored by Visakhapatnam AI Hub, Amaravati Quantum Valley, and Tirupati.'
              }
            />
          </div>
          {weather?.data && weather.data.temperatureC != null && (
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
              Live Weather ({weather.data.district}): {weather.data.temperatureC}°C · {weather.data.condition}
              {weather.data.usAqi != null ? ` · AQI ${weather.data.usAqi} (${weather.data.aqiLabel})` : ''}
            </div>
          )}
        </div>

        <div className="ap-hero-visual">
          <div className="ap-hero-photo-frame">
            <APSmartImage
              src={activeSlide.src}
              alt={activeSlide.title}
              caption={`${activeSlide.badge} · ${activeSlide.title}`}
              district={selectedDistrict}
            />
          </div>
          <div className="ap-hero-visual-overlay">
            <div className="ap-visual-top">
              <span className="ap-glass-pill">{activeSlide.badge}</span>
              <div className="ap-carousel-nav">
                <button
                  type="button"
                  aria-label="Previous Andhra Pradesh slide"
                  onClick={() => setSlide((slide - 1 + matchingSlides.length) % matchingSlides.length)}
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next Andhra Pradesh slide"
                  onClick={() => setSlide((slide + 1) % matchingSlides.length)}
                >
                  ›
                </button>
              </div>
            </div>

            <div className="ap-visual-caption">
              <h2>{activeSlide.title}</h2>
              <p>{activeSlide.caption}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div className="ap-visual-dots">
                  {matchingSlides.map((s, idx) => (
                    <button
                      key={s.title}
                      type="button"
                      aria-label={`View ${s.title}`}
                      className={idx === slide % matchingSlides.length ? 'active' : ''}
                      onClick={() => setSlide(idx)}
                    />
                  ))}
                </div>
                <Link href={activeSlide.href} className="ap-glass-pill">
                  {activeSlide.cta} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statewide / District Dynamic KPI Bento */}
      <section className="ap-kpi-strip" aria-label="Andhra Pradesh Key Indicators">
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">{selectedDistrict ? `${selectedDistrict} Region` : 'Swarna Andhra @ 2047'}</div>
          <div className="ap-kpi-value">{selectedDossier ? selectedDossier.region : '$2.4 Trillion'}</div>
          <div className="ap-kpi-sub">
            {selectedDossier ? `HQ: ${selectedDossier.hq} · ${selectedDossier.keySectors.slice(0, 2).join(', ')}` : '3 Mega Hubs: Vizag · Amaravati · Tirupati'}
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Electoral Representation</div>
          <div className="ap-kpi-value">
            {selectedDistrict ? `${districtSeats.length} MLA Seats` : '175 MLA · 25 MP'}
          </div>
          <div className="ap-kpi-sub">
            {selectedDistrict
              ? `NDA ${districtSeats.filter((s) => s.alliance === 'NDA').length} · YSRCP ${districtSeats.filter((s) => s.alliance === 'YSRCP').length} · `
              : `2024 Mandate: NDA ${AP_ELECTORAL_SUMMARY.assembly.ndaTotal}/175 · `}
            <Link href="/constituencies" style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
              View Seats ↗
            </Link>
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">{selectedDistrict ? 'Future & Tourism Match' : 'Administrative Scale'}</div>
          <div className="ap-kpi-value">
            {selectedDistrict
              ? `${futureProjects.length} Future · ${tourismHighlights.length} Spots`
              : `${AP_STATE_SNAPSHOT.districtsCount} Districts`}
          </div>
          <div className="ap-kpi-sub">
            {selectedDistrict
              ? `${selectedDossier?.topTourism.slice(0, 2).join(', ') || 'District highlights'}`
              : `${AP_STATE_SNAPSHOT.coastlineKm} km coastline (Incl. Markapuram & Polavaram)`}
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Official AP Tourism</div>
          <div className="ap-kpi-value">{selectedDistrict ? `${tourismHighlights.length} Featured` : '10+ Circuits'}</div>
          <div className="ap-kpi-sub">
            <a href={APTDC_PORTAL.homeUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
              tourism.ap.gov.in Integrated ↗
            </a>
          </div>
        </div>
      </section>

      {/* Spotlight Highlights & One-Click Share */}
      <section className="ap-card" style={{ padding: 18, marginBottom: 24, display: 'grid', gap: 12 }} aria-label="AP Spotlight Fact Cards">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="ap-eyebrow">HIGHLIGHT &amp; SHARE ANDHRA PRADESH</span>
            <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>Signature Spotlight Facts</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => copyShareUrl()} className="ap-chip-btn">
              🔗 Copy Share Link
            </button>
            <button
              type="button"
              onClick={() =>
                downloadInfographicPng({
                  filename: `apdi-${(selectedDistrict || 'andhra-pradesh').toLowerCase().replace(/\s+/g, '-')}-spotlight.png`,
                  eyebrow: 'ANDHRA PRADESH DEVELOPMENT INTELLIGENCE',
                  title: selectedDistrict ? `${selectedDistrict} District Spotlight` : 'Swarna Andhra @ 2047 Spotlight',
                  subtitle: selectedDossier?.tagline || '974 km Coastline · 28 Districts · 175→263 Delimitation · $2.4T Vision',
                  metrics: [
                    { label: 'Districts Mapped', value: '28 Districts' },
                    { label: '50% Delimitation', value: '263 MLA / 38 MP' },
                    { label: 'Vizag Compute', value: '$15B Google AI Hub' },
                    { label: 'Clean Grid', value: '48.8 GW Target' },
                    { label: 'Coastline & Ports', value: '974 km · 7 Seaports' },
                    { label: 'Aquaculture Rank', value: '#1 in India' },
                  ],
                  footer: 'Explore interactively at APDI Showcase (/showcase)',
                })
              }
              className="ap-chip-btn primary"
            >
              ⬇ Share Fact PNG
            </button>
            <Link href="/showcase" className="ap-chip-btn">
              Full Showcase ↗
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 10 }}>
          {[
            { k: 'AMARAVATI CAPITAL', v: `${AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} Works · 9 Theme Cities`, href: '/amaravati' },
            { k: '50% DELIMITATION', v: '175→263 MLA · 25→38 MP', href: '/constituencies' },
            { k: 'GOVT & MEGA-PROJECTS', v: 'Bhogapuram 92% · Polavaram 76%', href: '/projects' },
            { k: 'AP ↔ UAE CORRIDOR', v: 'Ports, Masdar & 7-Emirates Twin', href: '/uae' },
            { k: 'GLOBAL AI & QUANTUM', v: '$15B Vizag AI + Amaravati', href: '/future-ap' },
            { k: 'REAL PHOTO ATLAS', v: 'Wikimedia + Corner ⓘ Info', href: '/gallery' },
          ].map((item) => (
            <Link
              key={item.k}
              href={item.href}
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--ap-line)',
                background: 'var(--ap-surface)',
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--ap-teal-dark)', display: 'block' }}>{item.k}</span>
              <strong style={{ fontSize: 13 }}>{item.v} →</strong>
            </Link>
          ))}
        </div>
      </section>

      {/* All Andhra Pradesh Projects Command & Amaravati Hub Overview */}
      <section className="ap-section" aria-label="Andhra Pradesh Statewide Projects and Amaravati Overview">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">ALL 28 DISTRICTS · GOVERNMENT · PRIVATE · PPP CORRIDORS · AMARAVATI</span>
            <h2>Andhra Pradesh Master Project Tracker ({filteredDashProjects.length} Active Programs)</h2>
            <p>
              Track every major AP program end-to-end — from Vizag&apos;s $15B AI Hub, Bhogapuram Airport &amp; Polavaram
              to Sri City, Ramayapatnam Port, Veligonda and all 22 Amaravati Capital packages.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link href="/projects" className="ap-btn ap-btn-primary">
              Full Projects Space ({STATEWIDE_PROJECT_PORTFOLIO.length + AMARAVATI_PROJECTS.length}) →
            </Link>
            <Link href="/amaravati" className="ap-btn">
              Amaravati Hub &amp; 3D Map ↗
            </Link>
          </div>
        </div>

        {/* Region & Project Type Filter Bar */}
        <div
          className="ap-card"
          style={{ padding: 14, marginBottom: 16, display: 'grid', gap: 10 }}
          aria-label="Filter dashboard projects by type and region"
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--ap-muted)', letterSpacing: '0.08em', marginRight: 4 }}>
              CATEGORY:
            </span>
            {(['All', 'Government', 'Private & Corporate', 'PPP / Corridors', 'Regional & Civic'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`ap-chip-btn ${dashProjType === t ? 'primary' : ''}`}
                onClick={() => setDashProjType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--ap-muted)', letterSpacing: '0.08em', marginRight: 4 }}>
              REGION:
            </span>
            {(
              ['All Regions', 'Amaravati Capital', 'Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema', 'Multi-District'] as const
            ).map((r) => (
              <button
                key={r}
                type="button"
                className={`ap-tab-btn ${dashProjRegion === r ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 11.5 }}
                onClick={() => setDashProjRegion(r)}
              >
                {r}
              </button>
            ))}
            {selectedDistrict && (
              <span className="ap-chip-pill" style={{ marginLeft: 'auto', fontSize: 11 }}>
                Synced: {selectedDistrict} ({selectedDossier?.region ?? 'District'})
                {selectedPulse ? ` · Pulse ${selectedPulse.pulseScore}/100` : ''}
              </span>
            )}
          </div>
          {autoOrders.length > 0 && (
            <div style={{ borderTop: '1px solid var(--ap-line)', paddingTop: 8, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 11.5 }}>
              <strong style={{ color: '#0f766e', letterSpacing: '0.06em' }}>AUTO-PILOT ORDERS &amp; TENDERS:</strong>
              {autoOrders.slice(0, 2).map((o) => (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--ap-ink-soft)', textDecoration: 'underline', maxWidth: 360, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  title={o.title}
                >
                  [{o.kind}] {o.title}
                </a>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
          {/* Left: Interactive All-AP Statewide Project List */}
          <article className="ap-card" style={{ padding: 20, display: 'grid', gap: 12, alignContent: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <span className="ap-card-meta">CLICK ANY PROJECT TO INSPECT DONE VS LEFT</span>
                <h3 style={{ margin: '2px 0 0', fontSize: 18 }}>Statewide Execution Leaderboard</h3>
              </div>
              <Link href="/analytics" className="ap-chip-pill">
                7 BI Charts ↗
              </Link>
            </div>

            <div style={{ display: 'grid', gap: 8, maxHeight: 380, overflowY: 'auto', paddingRight: 4 }}>
              {filteredDashProjects.map((item) => {
                const active = activeDashProject?.id === item.id;
                const barCol =
                  item.type === 'Government'
                    ? '#0f766e'
                    : item.type === 'Private & Corporate'
                      ? '#6d28d9'
                      : item.type === 'PPP / Corridors'
                        ? '#b45309'
                        : '#0369a1';
                return (
                  <button
                    key={`dash-${item.id}`}
                    type="button"
                    onClick={() => setSelectedDashProjectId(item.id)}
                    style={{
                      display: 'grid',
                      gap: 6,
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: active ? `1.5px solid ${barCol}` : '1px solid var(--ap-line)',
                      background: active ? 'var(--ap-surface-2)' : 'var(--ap-surface)',
                      cursor: 'pointer',
                      color: 'inherit',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                      <strong style={{ fontSize: 12.5, lineHeight: 1.3 }}>{item.title}</strong>
                      <strong style={{ fontSize: 12.5, fontFamily: 'var(--ap-font-mono)', color: barCol, flexShrink: 0 }}>
                        {item.progressPct}%
                      </strong>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                      <div style={{ width: `${item.progressPct}%`, height: '100%', background: barCol }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ap-muted)', gap: 8 }}>
                      <span>{item.district} · {item.type}</span>
                      <span>{item.outlayLabel}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeDashProject && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--ap-line)',
                  background: 'var(--ap-surface-2)',
                  display: 'grid',
                  gap: 6,
                  fontSize: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 13 }}>{activeDashProject.title}</strong>
                  <span className="ap-chip-pill">{activeDashProject.stage}</span>
                </div>
                <div style={{ color: 'var(--ap-muted)' }}>
                  {activeDashProject.agency} · {activeDashProject.region} ({activeDashProject.district})
                </div>
                <div>
                  <strong style={{ color: '#0f766e' }}>Done:</strong> {activeDashProject.doneSummary}
                </div>
                <div>
                  <strong style={{ color: '#b45309' }}>Remaining:</strong> {activeDashProject.leftSummary}
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                  <Link href={activeDashProject.href} style={{ fontWeight: 700 }}>
                    Open Deep Dossier →
                  </Link>
                  <a href={activeDashProject.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
                    {activeDashProject.sourceLabel} ↗
                  </a>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--ap-line)' }}>
              <Link href="/horizon-3d" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                3D Horizon Skyline ↗
              </Link>
              <Link href="/water-grid" className="ap-chip-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                Reservoirs &amp; Water ↗
              </Link>
              <Link href="/projects" className="ap-chip-btn primary" style={{ padding: '4px 10px', fontSize: 11.5 }}>
                Open Full Projects Hub →
              </Link>
            </div>
          </article>

          {/* Right: Amaravati Capital Command Summary (synced with live Redis overrides) */}
          <article className="ap-card" style={{ padding: 20, display: 'grid', gap: 14, alignContent: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <span className="ap-card-meta">217 SQ KM CORE · {AMARAVATI_CAPITAL_SUMMARY.pooledVillages} LPS VILLAGES</span>
                <h3 style={{ margin: '2px 0 0', fontSize: 18 }}>Amaravati Capital Breakdown</h3>
              </div>
              <span className="ap-chip-pill">{AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} Works</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--ap-line)', background: '#0b1220' }}>
                <div style={{ position: 'relative', height: 118 }}>
                  <APSmartImage src="/media/amaravati-assembly-render.webp" alt="Amaravati Legislative Assembly 3D Concept" aiConcept />
                </div>
                <div style={{ padding: '6px 8px', fontSize: 10.5, color: '#cbd5e1', fontWeight: 700 }}>
                  Assembly Spire ({amaravatiLiveProjects.find((p) => p.id === 'amv-assembly-complex')?.progressPct ?? 42}% · ₹661 Cr+)
                </div>
              </div>
              <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--ap-line)', background: '#0b1220' }}>
                <div style={{ position: 'relative', height: 118 }}>
                  <APSmartImage
                    src="https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Highcourt_of_AP.jpg/1280px-Highcourt_of_AP.jpg"
                    alt="High Court of Andhra Pradesh at Amaravati"
                  />
                </div>
                <div style={{ padding: '6px 8px', fontSize: 10.5, color: '#cbd5e1', fontWeight: 700 }}>
                  High Court 52 Halls ({amaravatiLiveProjects.find((p) => p.id === 'amv-high-court')?.progressPct ?? 54}%)
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 9, fontSize: 12.5 }}>
              {[
                ['Government (10 Packages: MLA 100%, IAS 88%, Secretariat & Assembly)', amaravatiLiveProjects.filter((p) => p.category === 'Government'), '#0f766e'],
                ['Private & Institutional (VIT, SRM, AIIMS, NID, Amrita, BITS)', amaravatiLiveProjects.filter((p) => p.category === 'Private & Institutional'), '#6d28d9'],
                ['Other Main & Civic (Kondaveeti Flood, 195km ORR, Bridges, Rail)', amaravatiLiveProjects.filter((p) => p.category === 'Other Main' || p.category === 'Civic & Heritage'), '#b45309'],
              ].map(([label, list, col]) => {
                const arr = list as typeof AMARAVATI_PROJECTS;
                const pct = arr.length ? Math.round(arr.reduce((s, p) => s + p.progressPct, 0) / arr.length) : 0;
                return (
                  <div key={String(label)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ color: 'var(--ap-ink-soft)' }}>{String(label)}</span>
                      <strong style={{ color: String(col), fontFamily: 'var(--ap-font-mono)' }}>{pct}%</strong>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: String(col) }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--ap-line)',
                background: 'var(--ap-surface-2)',
                display: 'grid',
                gap: 6,
                fontSize: 12,
              }}
            >
              <strong style={{ fontSize: 12.5 }}>What&apos;s Live Inside Amaravati Hub:</strong>
              <span style={{ color: 'var(--ap-ink-soft)' }}>
                • 22 packages with Done vs Left checklists, Esri Satellite &amp; 9 Theme Cities map, 3D tower skyline,
                29 LPS villages explorer &amp; weekly /admin live progress sync.
              </span>
            </div>

            <div className="ap-card-foot">
              <span style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>15m RSS + 08:00 IST APCRDA Crawl</span>
              <Link href="/amaravati" style={{ fontWeight: 700 }}>
                Explore Map, 3D &amp; 22 Packages →
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Real Satellite Imagery District Atlas */}
      <section id="district-atlas" className="ap-section" aria-labelledby="atlas-map-title">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">ESRI WORLD IMAGERY SATELLITE GIS · 28 DISTRICTS &amp; 175 CONSTITUENCIES</span>
            <h2 id="atlas-map-title">Real Satellite District &amp; Electoral Map</h2>
            <p>
              Inspect live satellite imagery aligned with AP district boundaries. Click any district to auto-zoom onto
              its terrain and strictly filter the entire platform.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`ap-tab-btn ${selectedDistrict === 'Markapuram' ? 'active' : ''}`}
              onClick={() => setSelectedDistrict(selectedDistrict === 'Markapuram' ? '' : 'Markapuram')}
            >
              Markapuram (New)
            </button>
            <button
              type="button"
              className={`ap-tab-btn ${selectedDistrict === 'Polavaram' ? 'active' : ''}`}
              onClick={() => setSelectedDistrict(selectedDistrict === 'Polavaram' ? '' : 'Polavaram')}
            >
              Polavaram (New)
            </button>
            <Link href="/ap-map" className="ap-btn">
              Full Satellite View ↗
            </Link>
          </div>
        </div>

        <APBoundaryMap
          embedded
          renderDistrict={(district) =>
            district ? (
              <DistrictImpact key={district} district={district} />
            ) : (
              <div className="atlas-map-empty">
                <span className="ap-eyebrow">LIVE SATELLITE TELEMETRY</span>
                <h3 style={{ marginTop: 8 }}>Select a District on the Satellite Map</h3>
                <p>
                  Click any polygon or choose one of the 28 districts above to zoom onto real satellite imagery and
                  inspect its History, Present economy, Future AP flagship pipeline, Assembly &amp; Lok Sabha
                  representatives, and live database records.
                </p>
                <p>Switch layers in the HUD to view 2024 Electoral Mandate or Development Heatmaps over satellite.</p>
              </div>
            )
          }
        />
      </section>

      {/* District Constituency Matrix (visible immediately when a district is selected) */}
      {selectedDistrict && districtSeats.length > 0 && (
        <section className="ap-section" aria-label={`${selectedDistrict} Assembly Constituencies`}>
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">2024 ELECTORAL MANDATE · {selectedDistrict.toUpperCase()}</span>
              <h2>Assembly Constituencies in {selectedDistrict} ({districtSeats.length})</h2>
            </div>
            <Link href="/constituencies" className="ap-link-more">
              All 175 Constituencies ↗
            </Link>
          </div>
          <div className="ap-grid-4">
            {districtSeats.map((s) => (
              <article className="ap-card" key={s.name} style={{ padding: 16 }}>
                <span className="ap-card-meta">
                  LS: {s.lokSabha} · {s.reservation}
                </span>
                <h3 style={{ margin: '6px 0 4px', fontSize: 16 }}>{s.name}</h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ap-ink-soft)' }}>
                  <strong>{s.party}</strong> · {s.winner}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Regional Distribution Visual Analytics (when statewide) */}
      {!selectedDistrict && (
        <section className="ap-section" aria-label="Regional Intelligence Breakdown">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">REGIONAL ARCHITECTURE · 4 BELTS</span>
              <h2>Andhra Pradesh Regional Footprint</h2>
            </div>
            <Link href="/compare" className="ap-link-more">
              Compare Any Two Districts ↗
            </Link>
          </div>
          <div className="ap-grid-4">
            {regionalStats.map((r) => (
              <div key={r.region} className="ap-card" style={{ padding: 18 }}>
                <span className="ap-card-meta">{r.region}</span>
                <h3 style={{ margin: '6px 0 10px', fontSize: 19 }}>{r.districts} Districts</h3>
                <div style={{ display: 'grid', gap: 8, fontSize: 12 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span>Assembly Seats</span>
                      <strong>{r.seats} / 175</strong>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ width: `${(r.seats / 175) * 100}%`, height: '100%', background: '#0d9488' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ap-muted)' }}>
                    <span>Mega Future Hubs</span>
                    <strong>{r.projects}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ap-muted)' }}>
                    <span>APTDC Circuits</span>
                    <strong>{r.tourism}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* History · Present · Future Interactive Dictionary */}
      <section className="ap-section" aria-labelledby="ap-dict-heading">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">COMPLETE ANDHRA PRADESH DICTIONARY</span>
            <h2 id="ap-dict-heading">
              History, Present &amp; Future {selectedDistrict ? `in ${selectedDistrict}` : 'AP'}
            </h2>
          </div>
          <Link href="/encyclopedia" className="ap-link-more">
            Open Full Encyclopedia &amp; GI Tags ↗
          </Link>
        </div>

        <div className="ap-tabs" role="tablist" aria-label="Andhra Pradesh Era Filter">
          {(
            [
              ['history', '1. History & Heritage (230 BCE–2024)'],
              ['present', '2. Present Economy & Culture'],
              ['future', '3. Future AP & Vision 2047'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`ap-tab-btn ${era === key ? 'active' : ''}`}
              aria-pressed={era === key}
              onClick={() => setEra(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {eraEntries.length > 0 ? (
          <div className="ap-grid-3">
            {eraEntries.map((entry) => (
              <article className="ap-card" key={entry.id}>
                <div className="ap-card-media">
                  <APSmartImage src={entry.image} alt={entry.title} district={entry.districts[0]} />
                  <span className="ap-card-badge">{entry.period}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">{entry.category}</span>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>
                  <ul className="ap-card-list">
                    {entry.highlights.slice(0, 2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <div className="ap-card-foot">
                    <span>{entry.districts.slice(0, 3).join(', ')}</span>
                    <Link href={`/encyclopedia?era=${entry.era}`}>Read dossier →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 6px' }}>
              {selectedDossier?.name} — {era.toUpperCase()} Snapshot
            </h3>
            <p style={{ margin: '0 0 12px', color: 'var(--ap-ink-soft)', fontSize: 13.5 }}>
              {era === 'history'
                ? selectedDossier?.history
                : era === 'present'
                  ? selectedDossier?.present
                  : selectedDossier?.future}
            </p>
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              Show Statewide Chapters
            </button>
          </div>
        )}
      </section>

      {/* Latest Future AP 2025-2026 Mega Projects */}
      <section className="ap-section" aria-labelledby="ap-future-heading">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LATEST 2025–2026 &amp; FUTURE AP</span>
            <h2 id="ap-future-heading">
              Mega Projects {selectedDistrict ? `in ${selectedDistrict}` : 'Shaping Tomorrow’s Andhra Pradesh'}
            </h2>
          </div>
          <Link href="/future-ap" className="ap-link-more">
            View All Future Projects ↗
          </Link>
        </div>

        {futureProjects.length > 0 ? (
          <div className="ap-grid-4">
            {futureProjects.map((proj) => (
              <article className="ap-card" key={proj.id}>
                <div className="ap-card-media">
                  <APSmartImage src={proj.image} alt={proj.title} district={proj.districts[0]} />
                  <span className="ap-card-badge">{proj.stage}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">
                    {proj.hub} · {proj.sector}
                  </span>
                  <h3>{proj.title}</h3>
                  <p>{proj.summary}</p>
                  <div className="ap-card-foot">
                    <strong>{proj.investmentLabel.split('(')[0]}</strong>
                    <a href={proj.sourceUrl} target="_blank" rel="noopener noreferrer">
                      Source ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 6px' }}>{selectedDistrict} Future Pipeline</h3>
            <p style={{ margin: '0 0 12px', color: 'var(--ap-ink-soft)', fontSize: 13.5 }}>{selectedDossier?.future}</p>
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              View Statewide Mega Projects
            </button>
          </div>
        )}
      </section>

      {/* AP Tourism (APTDC) Spotlight */}
      <section className="ap-section" aria-labelledby="ap-tourism-heading">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">INTEGRATED WITH TOURISM.AP.GOV.IN</span>
            <h2 id="ap-tourism-heading">
              Andhra Pradesh Tourism {selectedDistrict ? `in ${selectedDistrict}` : '& Heritage Showcase'}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={APTDC_PORTAL.homeUrl} target="_blank" rel="noopener noreferrer" className="ap-btn ap-btn-teal">
              Official APTDC Portal ↗
            </a>
            <Link href="/tourism" className="ap-btn">
              Open Tourism Explorer →
            </Link>
          </div>
        </div>

        {tourismHighlights.length > 0 ? (
          <div className="ap-grid-3">
            {tourismHighlights.map((dest) => (
              <article className="ap-card" key={dest.id}>
                <div className="ap-card-media">
                  <APSmartImage src={dest.image} alt={dest.name} district={dest.district} />
                  <span className="ap-card-badge">{dest.category.toUpperCase()}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">
                    {dest.district} · {dest.region}
                  </span>
                  <h3>{dest.name}</h3>
                  <p>{dest.description}</p>
                  <div className="ap-card-foot">
                    <span>{dest.harithaStay}</span>
                    <a href={dest.officialUrl} target="_blank" rel="noopener noreferrer">
                      APTDC ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 6px' }}>Top Attractions in {selectedDistrict}</h3>
            <p style={{ margin: '0 0 12px', color: 'var(--ap-ink-soft)', fontSize: 13.5 }}>
              {selectedDossier?.topTourism.join(' · ')}
            </p>
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              Show All Statewide Tourism Circuits
            </button>
          </div>
        )}
      </section>

      {/* Culture & GI Tags */}
      <section className="ap-section" aria-labelledby="ap-culture-heading">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">ARTS · GI TAGS · GASTRONOMY</span>
            <h2 id="ap-culture-heading">Cultural Dictionary {selectedDistrict ? `of ${selectedDistrict}` : 'of Andhra Pradesh'}</h2>
          </div>
          <Link href="/encyclopedia?tab=culture" className="ap-link-more">
            Explore All Traditions ↗
          </Link>
        </div>

        {culturalHighlights.length > 0 ? (
          <div className="ap-grid-3">
            {culturalHighlights.map((item) => (
              <article className="ap-card" key={item.id}>
                <div className="ap-card-body">
                  <span className="ap-card-meta">
                    {item.kind} · {item.origin}
                  </span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">SIGNATURE TAGS · {selectedDistrict}</span>
            <h3 style={{ margin: '6px 0' }}>{selectedDossier?.signatureTags.join(' · ')}</h3>
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              View Statewide GI Tags
            </button>
          </div>
        )}
      </section>

      {/* Live Records & News Coverage */}
      <section className="ap-section">
        <div className="atlas-reading-grid" style={{ background: '#fff', padding: 24, borderRadius: 18, border: '1px solid #e2e8f0' }}>
          <section className="atlas-section" style={{ borderBottom: 0, paddingBlock: 8 }} aria-labelledby="atlas-records-title">
            <header className="atlas-heading">
              <h2 id="atlas-records-title">
                Verified Records {selectedDistrict ? `· ${selectedDistrict}` : ''}
              </h2>
              <Link href="/intelligence">All records ↗</Link>
            </header>
            {data?.draft_previews_enabled && (
              <div className="atlas-switch" aria-label="Development record type">
                <button type="button" aria-pressed={!showDrafts} onClick={() => setShowDrafts(false)}>
                  Verified
                </button>
                <button type="button" aria-pressed={showDrafts} onClick={() => setShowDrafts(true)}>
                  Unverified leads
                </button>
              </div>
            )}
            {records?.length ? (
              records.map((item) => <RecordEntry key={item.id} item={item} />)
            ) : (
              <p role="status" className="atlas-muted">
                {developments?.error
                  ? 'Live backend database is currently offline; curated AP Future, Electoral & Encyclopedia data remains active.'
                  : data
                    ? `No verified records in this view${selectedDistrict ? ` for ${selectedDistrict}` : ''}.`
                    : 'Loading development records…'}
              </p>
            )}
          </section>

          <section className="atlas-section" style={{ borderBottom: 0, paddingBlock: 8 }} aria-labelledby="atlas-news-title">
            <header className="atlas-heading">
              <h2 id="atlas-news-title">
                Live Publisher Coverage {selectedDistrict ? `· ${selectedDistrict}` : ''}
              </h2>
              <Link href={feed === 'updates' ? '/news' : '/events'}>
                {feed === 'updates' ? 'All headlines' : 'All events'} ↗
              </Link>
            </header>
            <div className="atlas-switch" aria-label="Publisher coverage type">
              <button type="button" aria-pressed={feed === 'updates'} onClick={() => setFeed('updates')}>
                Latest headlines
              </button>
              <button type="button" aria-pressed={feed === 'events'} onClick={() => setFeed('events')}>
                Events &amp; summits
              </button>
            </div>
            {headlines.length ? (
              <ul className="atlas-timeline">
                {headlines.map((item) => (
                  <li key={item.id}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.title} <span aria-hidden="true">↗</span>
                    </a>
                    <small>
                      {item.source}
                      {item.published && (
                        <>
                          {' '}
                          · <time dateTime={item.published}>{date(item.published)}</time>
                        </>
                      )}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="atlas-muted">
                {news?.error
                  ? 'Publisher RSS is temporarily unavailable.'
                  : news
                    ? `No publisher headlines explicitly mention ${selectedDistrict || 'this view'} right now.`
                    : 'Loading live headlines…'}
              </p>
            )}
          </section>
        </div>
      </section>

      {/* Explore All Modules */}
      <section className="ap-section" aria-labelledby="atlas-topics-title">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">COMPLETE PLATFORM MODULES</span>
            <h2 id="atlas-topics-title">Explore Everything in APDI</h2>
          </div>
        </div>
        <div className="ap-grid-3">
          {modules.map(([title, href, description]) => (
            <Link key={href} href={href} className="ap-card">
              <div className="ap-card-media-sm">
                <APSmartImage src={getModuleMedia(href)} alt={title} district={selectedDistrict} />
                <span className="ap-card-badge">MODULE</span>
              </div>
              <div className="ap-card-body">
                <h3 style={{ margin: '2px 0 6px', fontSize: 17, color: 'var(--ap-ink)' }}>{title} ↗</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Multi-Source AP Spotlight Gallery */}
      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic={selectedDistrict ? '' : 'Visakhapatnam Tirumala Araku Amaravati'}
          limit={6}
          compact
          title={selectedDistrict ? `Live Wikimedia & Openverse Gallery: ${selectedDistrict}` : 'Live AP Visual Spotlight (Wikimedia + Wikipedia + Openverse)'}
        />
      </section>

      <details className="atlas-operations" style={{ marginTop: 28 }}>
        <summary>Daily briefing preview &amp; AI pipeline telemetry</summary>
        <BriefingSection />
        <ActivitySection />
      </details>
    </main>
  );
}
