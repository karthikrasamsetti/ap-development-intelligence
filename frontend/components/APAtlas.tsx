'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import APBoundaryMap from './APBoundaryMap';
import APSmartImage from './APSmartImage';
import { useDistrictFilter } from './DistrictContext';
import { useIntelligence, type Candidate, type Developments } from './LiveIntelligenceDesk';
import { AP_DISTRICT_TOWN_ATLAS } from '../lib/apDirectory';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../lib/apElectoral';
import { downloadInfographicPng } from '../lib/apExportCard';
import { AMARAVATI_CAPITAL_SUMMARY, AMARAVATI_PROJECTS } from '../lib/apAmaravati';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';
import { STATEWIDE_PROJECT_PORTFOLIO, type StatewideProjectType } from '../lib/apProjectsCatalog';
import { getDistrictMedia } from '../lib/apMedia';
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

const SPOTLIGHT_SLIDES = [
  {
    region: 'Coastal Andhra',
    eyebrow: 'CAPITAL COMMAND · AMARAVATI',
    title: 'Amaravati Capital & Quantum Valley',
    caption: '22 revived core packages, 9 Theme Cities masterplan & 156-qubit IBM hub.',
    image: '/media/ap-amaravati-future.webp',
    district: 'Guntur',
    href: '/amaravati',
  },
  {
    region: 'Uttarandhra',
    eyebrow: 'NORTH COAST · TECH & AVIATION',
    title: 'Visakhapatnam $15B AI Hub & Bhogapuram',
    caption: 'Subsea cable landing corridor, Code 4E runway (92%) & Pudimadaka Green H2.',
    image: '/media/ap-vizag-coast.webp',
    district: 'Visakhapatnam',
    href: '/projects',
  },
  {
    region: 'Rayalaseema',
    eyebrow: 'RAYALASEEMA · EV & HERITAGE',
    title: 'Tirupati · Sri City · Kopparthy & Kia Belt',
    caption: 'Electronics EMC-2, NICDC nodes, APTDC pilgrimage & Veligonda canal grid.',
    image: '/media/ap-tirumala-sunrise.webp',
    district: 'Tirupati',
    href: '/tourism',
  },
];

function RecordCompactRow({ item }: { item: RecordItem }) {
  const url = safeExternal(item.source_url);
  return (
    <div style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid var(--ap-line)', display: 'grid', gap: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 11, color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
        <span>{item.district || 'Statewide'} · {item.category}</span>
        <span>{item.stage}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.35 }}>{item.title}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 11, color: 'var(--ap-muted)' }}>
        <span>{item.source_name || 'Verified Source'}</span>
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, color: 'var(--ap-teal-dark)' }}>
            Source ↗
          </a>
        )}
      </div>
    </div>
  );
}

export default function APAtlas() {
  const router = useRouter();
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();

  const [slide, setSlide] = useState(0);
  const [feedTab, setFeedTab] = useState<'orders' | 'news' | 'records'>('orders');
  const [dashProjType, setDashProjType] = useState<'All' | StatewideProjectType>('All');
  const [selectedDashProjectId, setSelectedDashProjectId] = useState<string>(STATEWIDE_PROJECT_PORTFOLIO[0]?.id ?? '');
  const [omniQuery, setOmniQuery] = useState('');

  const news = useIntelligence<{ news: News[] }>('/api/ap-pulse');
  const developments = useIntelligence<Developments>(
    selectedDistrict
      ? `/api/live-intelligence?limit=6&district=${encodeURIComponent(selectedDistrict)}`
      : '/api/live-intelligence?limit=6'
  );
  const weather = useIntelligence<{
    district: string;
    temperatureC: number | null;
    condition: string;
    usAqi: number | null;
    aqiLabel: string;
  }>(`/api/ap-weather?district=${encodeURIComponent(selectedDistrict || 'Kakinada')}`);
  const autopilotRes = useIntelligence<{
    autoPilot?: { enabled: boolean; lastRunAt: string | null; lastStatus: string; lastSummary: string };
    amaravatiOverrides?: Record<string, { progressPct: number; stage?: string; weeklyNote?: string }>;
    statewideOverrides?: Record<string, { progressPct: number; stage?: string; weeklyNote?: string }>;
    snapshot?: {
      ranAt: string;
      officialOrders?: Array<{ id: string; kind: string; title: string; source: string; url: string; district: string }>;
      districtPulse?: Array<{ district: string; pulseScore: number; newsVelocity: number }>;
    };
  }>('/api/autopilot/status');

  useEffect(() => {
    const t = setInterval(() => setSlide((p) => (p + 1) % SPOTLIGHT_SLIDES.length), 7000);
    return () => clearInterval(t);
  }, []);

  const selectedDossier = useMemo(
    () => DISTRICT_DOSSIERS.find((d) => d.name.toLowerCase() === selectedDistrict.toLowerCase()),
    [selectedDistrict]
  );

  const matchingSlides = useMemo(() => {
    if (!selectedDossier) return SPOTLIGHT_SLIDES;
    const hit = SPOTLIGHT_SLIDES.filter((s) => s.region === selectedDossier.region);
    return hit.length ? hit : SPOTLIGHT_SLIDES;
  }, [selectedDossier]);
  const activeSlide = matchingSlides[slide % matchingSlides.length];

  const amaravatiLiveProjects = useMemo(() => {
    const ovMap = autopilotRes?.data?.amaravatiOverrides ?? {};
    return AMARAVATI_PROJECTS.map((p) => {
      const ov = ovMap[p.id];
      return ov && Number.isFinite(ov.progressPct) ? { ...p, progressPct: ov.progressPct } : p;
    });
  }, [autopilotRes]);

  const amvAvgPct = useMemo(
    () => Math.round(amaravatiLiveProjects.reduce((s, p) => s + p.progressPct, 0) / Math.max(1, amaravatiLiveProjects.length)),
    [amaravatiLiveProjects]
  );

  const filteredDashProjects = useMemo(() => {
    const stOvMap = autopilotRes?.data?.statewideOverrides ?? {};
    const synced = STATEWIDE_PROJECT_PORTFOLIO.map((item) => {
      if (item.id === 'st-amaravati-core') return { ...item, progressPct: amvAvgPct };
      const ov = stOvMap[item.id];
      if (!ov) return item;
      return {
        ...item,
        progressPct: Number.isFinite(ov.progressPct) ? ov.progressPct : item.progressPct,
        stage: ov.stage || item.stage,
        doneSummary: ov.weeklyNote ? `${item.doneSummary} · Auto-Sync: ${ov.weeklyNote}` : item.doneSummary,
      };
    }).filter((item) => dashProjType === 'All' || item.type === dashProjType);

    if (!selectedDistrict) return synced;
    const dLow = selectedDistrict.toLowerCase();
    const direct = synced.filter((i) => i.district.toLowerCase() === dLow || i.region === 'Multi-District');
    if (direct.length > 0) return direct;
    if (selectedDossier) {
      const byReg = synced.filter((i) => i.region === selectedDossier.region);
      if (byReg.length > 0) return byReg;
    }
    return synced;
  }, [amaravatiLiveProjects, amvAvgPct, autopilotRes, dashProjType, selectedDistrict, selectedDossier]);

  const activeDashProject = useMemo(
    () => filteredDashProjects.find((p) => p.id === selectedDashProjectId) ?? filteredDashProjects[0] ?? null,
    [filteredDashProjects, selectedDashProjectId]
  );

  const headlines = useMemo(() => {
    const raw = (news?.data?.news ?? []).filter((item) => safeExternal(item.url));
    if (!selectedDistrict) return raw.slice(0, 5);
    const keys = [selectedDistrict.toLowerCase(), selectedDossier?.hq.toLowerCase()].filter(Boolean) as string[];
    const matches = raw.filter((item) => keys.some((k) => item.title.toLowerCase().includes(k)));
    return (matches.length ? matches : raw).slice(0, 5);
  }, [news, selectedDistrict, selectedDossier]);

  const autoOrders = useMemo(() => {
    const raw = autopilotRes?.data?.snapshot?.officialOrders ?? [];
    if (!selectedDistrict) return raw.slice(0, 5);
    const distHits = raw.filter((o) => o.district.toLowerCase() === selectedDistrict.toLowerCase());
    return (distHits.length ? distHits : raw).slice(0, 5);
  }, [autopilotRes, selectedDistrict]);

  const verifiedRecords = useMemo(() => {
    const d = developments?.data;
    const combined = [...(d?.verified ?? []), ...(d?.candidates ?? [])];
    return combined.slice(0, 5);
  }, [developments]);

  const activePulse = useMemo(() => {
    const list = autopilotRes?.data?.snapshot?.districtPulse ?? [];
    if (!list.length) return null;
    if (selectedDistrict) {
      return list.find((p) => p.district.toLowerCase() === selectedDistrict.toLowerCase()) ?? null;
    }
    const avg = Math.round(list.reduce((s, x) => s + x.pulseScore, 0) / list.length);
    return { district: 'All 28 Districts', pulseScore: avg, newsVelocity: list.reduce((s, x) => s + x.newsVelocity, 0) };
  }, [autopilotRes, selectedDistrict]);

  const omniHits = useMemo(() => {
    const q = omniQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: Array<{ label: string; meta: string; district?: string; href: string }> = [];
    for (const row of AP_DISTRICT_TOWN_ATLAS) {
      if (
        row.district.toLowerCase().includes(q) ||
        row.hq.toLowerCase().includes(q) ||
        row.pinPrefix.includes(q) ||
        row.majorTownsAndMandals.some((m) => m.toLowerCase().includes(q))
      ) {
        hits.push({
          label: `${row.district} (${row.hq} · PIN ${row.pinPrefix}xx)`,
          meta: `Towns: ${row.majorTownsAndMandals.slice(0, 3).join(', ')}`,
          district: row.district,
          href: '/districts',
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
    for (const p of STATEWIDE_PROJECT_PORTFOLIO) {
      if (p.title.toLowerCase().includes(q) || p.district.toLowerCase().includes(q)) {
        hits.push({
          label: p.title,
          meta: `${p.district} · ${p.progressPct}% · ${p.outlayLabel}`,
          district: p.district,
          href: p.href,
        });
      }
    }
    return hits.slice(0, 6);
  }, [omniQuery]);

  function handleOmniSubmit(e: FormEvent) {
    e.preventDefault();
    const q = omniQuery.trim();
    if (!q) return;
    if (omniHits[0]?.district) {
      setSelectedDistrict(omniHits[0].district);
      router.push(omniHits[0].href);
      return;
    }
    router.push(`/ai-agents?q=${encodeURIComponent(q)}`);
  }

  const projectsAvgPct = Math.round(
    filteredDashProjects.reduce((s, p) => s + p.progressPct, 0) / Math.max(1, filteredDashProjects.length)
  );
  const wData = weather?.data;
  const ap = autopilotRes?.data?.autoPilot;

  return (
    <main className="ap-portal">
      {/* Band 1: Editorial 8-Pt Command Hero + Clear Unobscured AP Photo Stage */}
      <section className="ap-hero" aria-label="Andhra Pradesh Daily Command">
        <div className="ap-hero-card">
          <div>
            <span className="ap-eyebrow">
              {selectedDistrict ? `${selectedDistrict.toUpperCase()} BRIEF` : 'ANDHRA PRADESH DAILY BRIEF'} ·{' '}
              {ap?.lastStatus === 'ok' ? 'AUTO-PILOT ACTIVE' : 'LIVE TELEMETRY'}
            </span>
            <h1>
              {selectedDistrict ? (
                <>
                  <em>{selectedDistrict}</em> Daily Pulse
                </>
              ) : (
                <>
                  Today in <em>Andhra Pradesh</em>
                </>
              )}
            </h1>
            <p className="ap-hero-lead">
              Your 15-second morning view: Auto-Pilot official orders, live weather, Amaravati &amp; 28-district execution
              tracking, and direct entry to every AP intelligence module.
            </p>

            <form onSubmit={handleOmniSubmit} className="ap-hero-prompt">
              <input
                aria-label="Search district, town, MLA, project, or ask AI"
                placeholder="Search town, MLA, project, PIN or ask APDI AI..."
                value={omniQuery}
                onChange={(e) => setOmniQuery(e.target.value)}
              />
              <button type="submit">Go →</button>
            </form>

            {omniHits.length > 0 && (
              <div
                style={{
                  marginBottom: 16,
                  border: '1px solid var(--ap-line-strong)',
                  borderRadius: 12,
                  background: 'var(--ap-surface)',
                  padding: 8,
                  display: 'grid',
                  gap: 8,
                }}
              >
                {omniHits.map((hit, idx) => (
                  <button
                    key={`${hit.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (hit.district && DISTRICT_DOSSIERS.some((d) => d.name === hit.district)) {
                        setSelectedDistrict(hit.district);
                      }
                      setOmniQuery('');
                      router.push(hit.href);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: 0,
                      background: 'transparent',
                      cursor: 'pointer',
                      color: 'inherit',
                      fontSize: 'var(--ap-text-caption)',
                    }}
                  >
                    <strong>{hit.label}</strong>
                    <div style={{ color: 'var(--ap-muted)', fontSize: 'var(--ap-text-caption)' }}>{hit.meta}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ap-hero-actions">
            <Link href="/amaravati" className="ap-btn ap-btn-teal">
              Amaravati Hub ({amvAvgPct}%) →
            </Link>
            <Link href="/projects" className="ap-btn">
              All Projects ({STATEWIDE_PROJECT_PORTFOLIO.length})
            </Link>
            <button
              type="button"
              className="ap-btn"
              onClick={() =>
                downloadInfographicPng({
                  filename: `apdi-daily-${(selectedDistrict || 'andhra-pradesh').toLowerCase().replace(/\s+/g, '-')}.png`,
                  eyebrow: 'APDI DAILY SNAPSHOT',
                  title: selectedDistrict ? `${selectedDistrict} District` : 'Andhra Pradesh 28 Districts',
                  subtitle: `${projectsAvgPct}% avg project progress · Amaravati ${amvAvgPct}% · ${wData?.temperatureC != null ? `${Math.round(wData.temperatureC)}°C` : 'Live Telemetry'}`,
                  metrics: [
                    { label: 'MLAs / MPs', value: '175 -> 263 / 38' },
                    { label: 'Amaravati', value: `${AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} Works (${amvAvgPct}%)` },
                    { label: 'Districts', value: '28 Districts' },
                    { label: 'Orders Live', value: `${autoOrders.length} Auto-Synced` },
                  ],
                  footer: 'ap-development-intelligence.vercel.app',
                })
              }
            >
              Export PNG ↓
            </button>
          </div>
        </div>

        {/* Dedicated Unobscured AP Photograph Stage (Desktop + Mobile) */}
        <div className="ap-hero-visual">
          <div className="ap-hero-photo-frame">
            <APSmartImage
              src={selectedDistrict ? getDistrictMedia(selectedDistrict, selectedDossier?.region) : activeSlide.image}
              district={selectedDistrict || activeSlide.district}
              alt={selectedDistrict || activeSlide.title}
            />
          </div>
          <div className="ap-hero-visual-overlay">
            <div className="ap-visual-top">
              <span className="ap-glass-pill">
                {selectedDistrict ? `${selectedDossier?.region || 'AP'} · ${selectedDossier?.hq}` : activeSlide.eyebrow}
              </span>
              <Link
                href={selectedDistrict ? '/districts' : activeSlide.href}
                style={{ color: 'var(--ap-teal)', fontSize: 'var(--ap-text-caption)', fontWeight: 700 }}
              >
                Inspect ↗
              </Link>
            </div>
            <div className="ap-visual-caption">
              <h2>{selectedDistrict ? `${selectedDistrict} District` : activeSlide.title}</h2>
              <p>{selectedDossier?.tagline || activeSlide.caption}</p>
            </div>
            {!selectedDistrict && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div className="ap-visual-dots" aria-label="Spotlight slides">
                  {matchingSlides.map((s, idx) => (
                    <button
                      key={s.title}
                      type="button"
                      aria-label={`View slide ${idx + 1}: ${s.title}`}
                      className={idx === slide % matchingSlides.length ? 'active' : ''}
                      onClick={() => setSlide(idx)}
                    />
                  ))}
                </div>
                <span style={{ fontSize: 'var(--ap-text-caption)', color: 'var(--ap-muted)', fontWeight: 600 }}>
                  {(slide % matchingSlides.length) + 1} / {matchingSlides.length}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Band 2: 4 Layered Glass Daily KPIs (8-pt Bento + Visual Hierarchy Focal Metric) */}
      <section className="ap-kpi-strip" aria-label="Daily Key Indicators">
        <Link href="/weather" className="ap-kpi-card highlight" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="ap-kpi-label">Live Weather &amp; AQI ({selectedDistrict || 'Kakinada'})</div>
          <div className="ap-kpi-value">{wData?.temperatureC != null ? `${Math.round(wData.temperatureC)}°C` : '—'}</div>
          <div className="ap-kpi-sub">
            {wData?.condition || 'Open-Meteo'} {wData?.usAqi != null ? `· US AQI ${wData.usAqi}` : ''}
          </div>
        </Link>

        <Link href="/analytics" className="ap-kpi-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="ap-kpi-label">Daily Pulse Index</div>
          <div className="ap-kpi-value">{activePulse ? `${activePulse.pulseScore}/100` : `${projectsAvgPct}%`}</div>
          <div className="ap-kpi-sub">
            {ap?.lastRunAt ? `Synced ${new Date(ap.lastRunAt).toLocaleDateString('en-IN')}` : 'Climate, news & execution mix'}
          </div>
        </Link>

        <Link href="/amaravati" className="ap-kpi-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="ap-kpi-label">Amaravati Capital Core</div>
          <div className="ap-kpi-value">{amvAvgPct}% Avg</div>
          <div className="ap-kpi-sub">{AMARAVATI_CAPITAL_SUMMARY.totalRevivedWorks} Govt, Private &amp; Civic packages</div>
        </Link>

        <Link href="/news" className="ap-kpi-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="ap-kpi-label">Today&apos;s GOs, Tenders &amp; News</div>
          <div className="ap-kpi-value">{autoOrders.length + headlines.length} Live</div>
          <div className="ap-kpi-sub">2x daily Auto-Pilot + 15m Google RSS</div>
        </Link>
      </section>

      {/* Band 3: Split Daily Command (Feeds Left | Master AP Projects Tracker Right) */}
      <section className="ap-section" aria-label="Andhra Pradesh Master Project Tracker">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 16, alignItems: 'start' }}>
          {/* Left: Today's Auto-Pilot Orders, News & DB Records */}
          <article className="ap-card" style={{ padding: 24, display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <span className="ap-card-meta">DAILY AUTO-PILOT &amp; RSS DESK</span>
                <h2 style={{ margin: '2px 0 0', fontSize: 18 }}>Today&apos;s Official GOs, Tenders &amp; News</h2>
              </div>
              <Link href="/news" className="ap-chip-pill">
                Full Feed ↗
              </Link>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(
                [
                  ['orders', `GOs & Tenders (${autoOrders.length})`],
                  ['news', `RSS Pulse (${headlines.length})`],
                  ['records', `Verified DB (${verifiedRecords.length})`],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  className={`ap-chip-btn ${feedTab === k ? 'primary' : ''}`}
                  onClick={() => setFeedTab(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {feedTab === 'orders' &&
                (autoOrders.length > 0 ? (
                  autoOrders.map((o) => (
                    <a
                      key={o.id}
                      href={o.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--ap-line)',
                        textDecoration: 'none',
                        color: 'inherit',
                        display: 'grid',
                        gap: 4,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#0f766e' }}>
                        <span>{o.kind} · {o.district}</span>
                        <span>{o.source} ↗</span>
                      </div>
                      <strong style={{ fontSize: 13, lineHeight: 1.35 }}>{o.title}</strong>
                    </a>
                  ))
                ) : (
                  headlines.map((h) => (
                    <a
                      key={h.id}
                      href={h.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--ap-line)',
                        textDecoration: 'none',
                        color: 'inherit',
                        display: 'grid',
                        gap: 4,
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#0f766e' }}>
                        {h.source} {h.published ? `· ${new Date(h.published).toLocaleDateString('en-IN')}` : ''}
                      </div>
                      <strong style={{ fontSize: 13, lineHeight: 1.35 }}>{h.title}</strong>
                    </a>
                  ))
                ))}

              {feedTab === 'news' &&
                headlines.map((h) => (
                  <a
                    key={h.id}
                    href={h.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--ap-line)',
                      textDecoration: 'none',
                      color: 'inherit',
                      display: 'grid',
                      gap: 4,
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#0f766e' }}>
                      {h.source} {h.published ? `· ${new Date(h.published).toLocaleDateString('en-IN')}` : ''}
                    </div>
                    <strong style={{ fontSize: 13, lineHeight: 1.35 }}>{h.title}</strong>
                  </a>
                ))}

              {feedTab === 'records' &&
                (verifiedRecords.length > 0 ? (
                  verifiedRecords.map((item) => <RecordCompactRow key={item.id} item={item} />)
                ) : (
                  <div style={{ padding: 14, fontSize: 12.5, color: 'var(--ap-muted)' }}>
                    Connecting to Render/Supabase verified ledger… all curated &amp; RSS feeds above remain live.
                  </div>
                ))}
            </div>
          </article>

          {/* Right: Master All-AP Project Tracker */}
          <article className="ap-card" style={{ padding: 24, display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <span className="ap-card-meta">ALL 28 DISTRICTS · GOVT · PRIVATE · PPP</span>
                <h2 style={{ margin: '2px 0 0', fontSize: 18 }}>
                  Andhra Pradesh Master Project Tracker ({filteredDashProjects.length})
                </h2>
              </div>
              <Link href="/projects" className="ap-chip-pill">
                All Projects ↗
              </Link>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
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

            <div style={{ display: 'grid', gap: 8, maxHeight: 300, overflowY: 'auto', paddingRight: 4 }}>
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
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedDashProjectId(item.id)}
                    style={{
                      display: 'grid',
                      gap: 5,
                      textAlign: 'left',
                      padding: '9px 11px',
                      borderRadius: 10,
                      border: active ? `1.5px solid ${barCol}` : '1px solid var(--ap-line)',
                      background: active ? 'var(--ap-surface-2)' : 'var(--ap-surface)',
                      cursor: 'pointer',
                      color: 'inherit',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: 12.5 }}>{item.title}</strong>
                      <strong style={{ fontSize: 12.5, fontFamily: 'var(--ap-font-mono)', color: barCol }}>{item.progressPct}%</strong>
                    </div>
                    <div style={{ height: 5, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                      <div style={{ width: `${item.progressPct}%`, height: '100%', background: barCol }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ap-muted)' }}>
                      <span>{item.district} · {item.type}</span>
                      <span>{item.outlayLabel}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeDashProject && (
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--ap-line)', background: 'var(--ap-surface-2)', display: 'grid', gap: 6, fontSize: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{activeDashProject.title}</strong>
                  <span className="ap-chip-pill">{activeDashProject.stage}</span>
                </div>
                <div>
                  <strong style={{ color: '#0f766e' }}>Done:</strong> {activeDashProject.doneSummary}
                </div>
                <div>
                  <strong style={{ color: '#b45309' }}>Remaining:</strong> {activeDashProject.leftSummary}
                </div>
                <div style={{ display: 'flex', gap: 12, paddingTop: 2 }}>
                  <Link href={activeDashProject.href} style={{ fontWeight: 700, color: 'var(--ap-teal-dark)' }}>
                    Open Deep View →
                  </Link>
                  <a href={activeDashProject.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
                    {activeDashProject.sourceLabel} ↗
                  </a>
                </div>
              </div>
            )}
          </article>
        </div>
      </section>

      {/* Band 4: Interactive Satellite District Atlas + Domain Quick Jump */}
      <section className="ap-section" aria-label="Interactive District Map">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">ESRI WORLD IMAGERY GIS · 28 DISTRICTS</span>
            <h2>Click Any District to Filter the Platform</h2>
          </div>
          <Link href="/districts" className="ap-btn">
            Full Atlas, Compare &amp; 3D →
          </Link>
        </div>

        <APBoundaryMap
          renderDistrict={(distName) => {
            const d = DISTRICT_DOSSIERS.find((x) => x.name === distName) ?? DISTRICT_DOSSIERS[0];
            const seats = ASSEMBLY_CONSTITUENCIES.filter((c) => c.district === d.name).length;
            const mp = LOK_SABHA_SEATS.find((ls) => ls.districts.includes(d.name));
            return (
              <div style={{ display: 'grid', gap: 10 }}>
                <span className="ap-card-meta">{d.region} · HQ: {d.hq}</span>
                <h3 style={{ margin: 0, fontSize: 22 }}>{d.name}</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{d.present}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                  <div style={{ padding: 10, borderRadius: 8, border: '1px solid var(--ap-line)' }}>
                    <div style={{ color: 'var(--ap-muted)', fontSize: 10.5 }}>2024 SEATS</div>
                    <strong>{seats} MLAs · {mp?.name || 'Lok Sabha'}</strong>
                  </div>
                  <div style={{ padding: 10, borderRadius: 8, border: '1px solid var(--ap-line)' }}>
                    <div style={{ color: 'var(--ap-muted)', fontSize: 10.5 }}>TOP SECTOR</div>
                    <strong>{d.keySectors[0]}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                  <Link href="/districts" className="ap-btn ap-btn-teal" style={{ padding: '7px 12px', fontSize: 12 }}>
                    Full Dossier &amp; Towns →
                  </Link>
                  <Link href="/constituencies" className="ap-btn" style={{ padding: '7px 12px', fontSize: 12 }}>
                    Seats &amp; 263 Sim
                  </Link>
                </div>
              </div>
            );
          }}
        />
      </section>

      {/* Band 5: Clean 6-Card Workspace Directory */}
      <section className="ap-section" aria-label="Core Workspaces">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { k: '263 DELIMITATION', v: '175 MLA / 25 MP + Swing', href: '/constituencies' },
            { k: 'ANALYTICS BI', v: '7 Synchronized Charts', href: '/analytics' },
            { k: 'ECONOMY & PORTS', v: 'GSDP, Budget & Transit', href: '/economy' },
            { k: 'WATER GRID', v: 'Polavaram & Reservoirs', href: '/water-grid' },
            { k: 'APTDC TOURISM', v: 'Destinations & Itineraries', href: '/tourism' },
            { k: 'AP ENCYCLOPEDIA', v: '230 BCE–2047 & GI Tags', href: '/encyclopedia' },
          ].map((card) => (
            <Link
              key={card.k}
              href={card.href}
              className="ap-card"
              style={{ padding: 16, textDecoration: 'none', color: 'inherit', display: 'grid', gap: 8 }}
            >
              <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--ap-teal-dark)', letterSpacing: '0.08em' }}>{card.k}</span>
              <strong style={{ fontSize: 13.5 }}>{card.v} →</strong>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
