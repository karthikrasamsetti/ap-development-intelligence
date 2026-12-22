'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import AudioBriefButton from './AudioBriefButton';
import { useDistrictFilter } from './DistrictContext';
import LivePhotoGallery from './LivePhotoGallery';
import { DISTRICT_AGRICULTURE } from '../lib/apAgriculture';
import { allocateDelimitationPackage } from '../lib/apDemographics';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '../lib/apElectoral';
import { downloadInfographicPng } from '../lib/apExportCard';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';
import { getDistrictMedia } from '../lib/apMedia';

type Development = {
  id: string;
  title: string;
  summary: string;
  district: string | null;
  category: string;
  stage: string;
  investment_inr_crore: number | null;
  expected_jobs: number | null;
  jobs_created: number | null;
  source_url: string;
  source_name: string | null;
  source_published_on: string | null;
  verification: string;
};
type Feed = { items: Development[]; limit: number; limited: boolean; notice: string };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const aliases: Record<string, string> = {
  spsrnellore: 'sripottisriramulunellore',
  nellore: 'sripottisriramulunellore',
  kadapa: 'ysrkadapa',
  ysrdistrict: 'ysrkadapa',
  konaseema: 'drbrambedkarkonaseema',
  allurisitaramaraju: 'allurisitharamaraju',
  ananthapuramu: 'anantapur',
};
const canonical = (s: string) => aliases[norm(s)] || norm(s);
const safe = (url: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};

function DistrictIntelligenceInner({ embedded = false }: { embedded?: boolean }) {
  const searchParams = useSearchParams();
  const paramDistrict = searchParams.get('selected') || '';
  const { selectedDistrict: globalDistrict, setSelectedDistrict: setGlobalDistrict, toggleWatchlist, isWatched } =
    useDistrictFilter();

  const [feed, setFeed] = useState<Feed | null>(null);
  const [weather, setWeather] = useState<{
    temperatureC: number | null;
    condition: string;
    windKmh: number | null;
    usAqi: number | null;
    aqiLabel: string;
    pm25: number | null;
  } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [regionFilter, setRegionFilter] = useState('All regions');
  const [category, setCategory] = useState('All categories');
  const [query, setQuery] = useState('');

  const district = globalDistrict || paramDistrict || 'All districts';

  useEffect(() => {
    if (district === 'All districts') {
      return;
    }
    const controller = new AbortController();
    fetch(`/api/ap-weather?district=${encodeURIComponent(district)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((w) => {
        if (w && !controller.signal.aborted) setWeather(w);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [district]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/district-intelligence', { signal: controller.signal, cache: 'no-store' })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw Error(data.error || 'Unable to load live DB records');
        if (!Array.isArray(data.items)) throw Error('Invalid response');
        return data as Feed;
      })
      .then(setFeed)
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const visibleDossiers = useMemo(
    () =>
      DISTRICT_DOSSIERS.filter(
        (d) =>
          (regionFilter === 'All regions' || d.region === regionFilter) &&
          (!query.trim() ||
            [d.name, d.hq, d.region, d.tagline, d.history, d.present, d.future, ...d.keySectors]
              .join(' ')
              .toLowerCase()
              .includes(query.toLowerCase()))
      ),
    [regionFilter, query]
  );

  const selectedDossier = useMemo(
    () => DISTRICT_DOSSIERS.find((d) => canonical(d.name) === canonical(district)),
    [district]
  );

  const selectedSeats = useMemo(
    () =>
      selectedDossier
        ? ASSEMBLY_CONSTITUENCIES.filter((c) => canonical(c.district) === canonical(selectedDossier.name))
        : [],
    [selectedDossier]
  );

  const selectedLokSabha = useMemo(
    () =>
      selectedDossier
        ? LOK_SABHA_SEATS.filter((ls) => ls.districts.some((d) => canonical(d) === canonical(selectedDossier.name)))
        : [],
    [selectedDossier]
  );

  const categories = useMemo(
    () => [...new Set((feed?.items || []).map((x) => x.category).filter(Boolean))].sort(),
    [feed]
  );

  const selectedRecords = useMemo(
    () =>
      feed?.items.filter(
        (r) =>
          (district === 'All districts' || canonical(r.district || '') === canonical(district)) &&
          (category === 'All categories' || r.category === category) &&
          `${r.title} ${r.summary} ${r.district || ''}`.toLowerCase().includes(query.toLowerCase())
      ) || [],
    [feed, district, category, query]
  );

  const content = (
    <>
      {/* Top Dossier Filter Header / Toolbar */}
      {!embedded ? (
        <section className="ap-page-head" style={{ marginBottom: 22 }}>
          <span className="ap-eyebrow">
            SATELLITE TERRAIN DOSSIERS · 28 DISTRICTS · CONSTITUENCY MAPPED
          </span>
          <h1>Andhra Pradesh District Intelligence</h1>
          <p className="ap-page-head-lead">
            Explore all 28 administrative districts (including newly formed <strong>Markapuram</strong> &amp;{' '}
            <strong>Polavaram</strong>, plus Madanapalle HQ for Annamayya) with satellite regional context, History,
            Present economy, Future 2047 pipeline, Assembly &amp; Lok Sabha seats, and live APDI records.
          </p>

          <div className="ap-tabs" style={{ marginBottom: 14 }}>
            {(['All regions', 'Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`ap-tab-btn ${regionFilter === r ? 'active' : ''}`}
                onClick={() => setRegionFilter(r)}
              >
                {r}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by District"
              value={district === 'All districts' ? '' : district}
              onChange={(e) => setGlobalDistrict(e.target.value)}
              className="ap-select"
            >
              <option value="">All 28 Districts</option>
              {DISTRICT_DOSSIERS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              aria-label="Search districts and developments"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search district, HQ, sector, GI tag, project..."
              className="ap-input"
              style={{ flex: '1 1 240px' }}
            />
            <button
              type="button"
              className="ap-btn"
              onClick={() => {
                setGlobalDistrict('');
                setRegionFilter('All regions');
                setCategory('All categories');
                setQuery('');
              }}
            >
              Reset All
            </button>
          </div>
        </section>
      ) : (
        <section className="ap-card" style={{ padding: 18, marginBottom: 20, display: 'grid', gap: 12 }}>
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {(['All regions', 'Uttarandhra', 'Godavari Delta', 'Coastal Andhra', 'Rayalaseema'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`ap-tab-btn ${regionFilter === r ? 'active' : ''}`}
                onClick={() => setRegionFilter(r)}
              >
                {r}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by District"
              value={district === 'All districts' ? '' : district}
              onChange={(e) => setGlobalDistrict(e.target.value)}
              className="ap-select"
            >
              <option value="">All 28 Districts</option>
              {DISTRICT_DOSSIERS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              aria-label="Search districts and developments"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search district, HQ, sector, GI tag, project..."
              className="ap-input"
              style={{ flex: '1 1 240px' }}
            />
            <button
              type="button"
              className="ap-btn"
              onClick={() => {
                setGlobalDistrict('');
                setRegionFilter('All regions');
                setCategory('All categories');
                setQuery('');
              }}
            >
              Reset All
            </button>
          </div>
        </section>
      )}

      {/* Selected District Editorial Dossier + Electoral Seats */}
      {selectedDossier && (
        <section
          className="ap-card"
          style={{ padding: 22, marginBottom: 24, borderTop: '3px solid var(--ap-teal)' }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <span className="ap-eyebrow" style={{ fontFamily: 'var(--ap-font-mono)' }}>
                  DISTRICT DOSSIER · {selectedDossier.region.toUpperCase()} · HQ: {selectedDossier.hq.toUpperCase()}
                </span>
                <h2 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 28, margin: '6px 0', color: 'var(--ap-ink)' }}>
                  {selectedDossier.name} District
                </h2>
                <p style={{ color: 'var(--ap-teal)', margin: 0, fontWeight: 700, fontSize: 14 }}>{selectedDossier.tagline}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {weather && weather.temperatureC != null && (
                  <span className="ap-chip-pill">
                    {weather.temperatureC}°C · {weather.condition}
                    {weather.usAqi != null ? ` · AQI ${weather.usAqi} (${weather.aqiLabel})` : ''}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    toggleWatchlist({
                      id: `dist-${selectedDossier.name}`,
                      kind: 'District',
                      title: selectedDossier.name,
                      href: '/districts',
                    })
                  }
                  className="ap-btn no-print"
                >
                  {isWatched(`dist-${selectedDossier.name}`) ? '★ Saved' : '☆ Save District'}
                </button>
                <AudioBriefButton
                  label="Listen Dossier"
                  text={`${selectedDossier.name} district, headquarters ${selectedDossier.hq}. ${selectedDossier.tagline}. History: ${selectedDossier.history} Present: ${selectedDossier.present} Future: ${selectedDossier.future}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    const dem = allocateDelimitationPackage('expansion-50', 263, 38).rows.find((d) => d.district === selectedDossier.name);
                    downloadInfographicPng({
                      filename: `${selectedDossier.name.toLowerCase().replace(/\s+/g, '-')}-apdi-card.png`,
                      eyebrow: `${selectedDossier.region} · HQ ${selectedDossier.hq}`,
                      title: `${selectedDossier.name} District`,
                      subtitle: selectedDossier.tagline,
                      metrics: [
                        { label: '2011 -> 2026 Pop', value: dem ? `${dem.pop2011Lakh}L → ${dem.popNowLakh}L` : '—' },
                        { label: '2024 MLA Seats', value: `${selectedSeats.length} Seats` },
                        { label: '50% Delimitation Est.', value: dem ? `${dem.projectedMlaSeats} MLAs (+${dem.mlaDelta})` : '—' },
                        { label: 'Urban / Literacy', value: dem ? `${dem.urbanPct}% / ${dem.literacyPct}%` : '—' },
                        { label: 'Live Temp / AQI', value: weather?.temperatureC != null ? `${weather.temperatureC}°C · AQI ${weather.usAqi ?? '—'}` : 'Live Ready' },
                        { label: 'Key Sectors', value: selectedDossier.keySectors.slice(0, 2).join(', ') },
                      ],
                      footer: 'Andhra Pradesh Development Intelligence (APDI) · Swarna Andhra @ 2047',
                    });
                  }}
                  className="ap-btn no-print"
                >
                  ⬇ PNG Card
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ap-btn no-print"
                >
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const md = [
                      `# ${selectedDossier.name} District Dossier (HQ: ${selectedDossier.hq})`,
                      `Region: ${selectedDossier.region}`,
                      `Tagline: ${selectedDossier.tagline}`,
                      `\n## History\n${selectedDossier.history}`,
                      `\n## Present Economy\n${selectedDossier.present}`,
                      `\n## Future AP Pipeline\n${selectedDossier.future}`,
                      `\n## Tourism & Signature Tags\n${selectedDossier.topTourism.join(', ')} | ${selectedDossier.signatureTags.join(', ')}`,
                      `\n## 2024 Assembly Constituencies (${selectedSeats.length})\n${selectedSeats.map((s) => `- ${s.name} (${s.reservation}): ${s.winner} [${s.party}]`).join('\n')}`,
                    ].join('\n');
                    const blob = new Blob([md], { type: 'text/markdown' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${selectedDossier.name.toLowerCase().replace(/\s+/g, '-')}-dossier.md`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="ap-btn no-print"
                >
                  Export Markdown ↓
                </button>
                <Link href="/constituencies" className="ap-btn no-print">
                  {selectedSeats.length} Assembly Seats ↗
                </Link>
                <Link
                  href={`/ai-agents?q=${encodeURIComponent(
                    `Full intelligence briefing on ${selectedDossier.name} district history, future projects, constituencies, and tourism`
                  )}`}
                  className="ap-btn ap-btn-teal no-print"
                >
                  Ask AI About {selectedDossier.name} →
                </Link>
              </div>
            </div>

            {selectedDossier.formedNote && (
              <p style={{ color: '#b45309', fontSize: 13, marginTop: 12, fontWeight: 600 }}>{selectedDossier.formedNote}</p>
            )}

            <div className="ap-trace-strip" style={{ marginTop: 18 }}>
              <div className="ap-panel-soft" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                <strong style={{ display: 'block', color: 'var(--ap-teal)', marginBottom: 4 }}>History &amp; Heritage</strong>
                <div style={{ color: 'var(--ap-ink-soft)' }}>{selectedDossier.history}</div>
              </div>
              <div className="ap-panel-soft" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                <strong style={{ display: 'block', color: 'var(--ap-teal)', marginBottom: 4 }}>Present Economy</strong>
                <div style={{ color: 'var(--ap-ink-soft)' }}>{selectedDossier.present}</div>
              </div>
              <div className="ap-panel-soft" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                <strong style={{ display: 'block', color: 'var(--ap-teal)', marginBottom: 4 }}>Future AP Pipeline</strong>
                <div style={{ color: 'var(--ap-ink-soft)' }}>{selectedDossier.future}</div>
              </div>
              <div className="ap-panel-soft" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                <strong style={{ display: 'block', color: 'var(--ap-teal)', marginBottom: 4 }}>Tourism &amp; Icons</strong>
                <div style={{ color: 'var(--ap-ink-soft)' }}>{selectedDossier.topTourism.join(' · ')}</div>
              </div>
              {(() => {
                const agri = DISTRICT_AGRICULTURE.find((a) => a.district === selectedDossier.name);
                if (!agri) return null;
                return (
                  <div className="ap-panel-soft" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                    <strong style={{ display: 'block', color: 'var(--ap-teal)', marginBottom: 4 }}>
                      Crop, Soil &amp; Agro-Zone ({agri.agroZone})
                    </strong>
                    <div style={{ color: 'var(--ap-ink-soft)' }}>
                      {agri.kharifCrops.join(', ')} · GI/Hort: {agri.horticultureAndGi.join(', ')} · Soil: {agri.soilType}
                    </div>
                  </div>
                );
              })()}
            </div>

            {selectedSeats.length > 0 && (
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--ap-line)' }}>
                <div style={{ fontSize: 12, color: 'var(--ap-teal)', fontWeight: 800, marginBottom: 8 }}>
                  ELECTORAL CONSTITUENCIES ({selectedSeats.length} ASSEMBLY ·{' '}
                  {selectedLokSabha.map((ls) => `${ls.name} LS [${ls.party}]`).join(', ')})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedSeats.map((s) => (
                    <span key={s.name} className="ap-chip-pill">
                      {s.name}
                      {s.reservation !== 'GEN' ? ` (${s.reservation})` : ''} ·{' '}
                      <strong style={{ color: 'var(--ap-teal)' }}>{s.party}</strong> · {s.winner}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 28 Districts Grid */}
      <section className="ap-section" style={{ marginTop: 12 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">SELECT A DISTRICT</span>
            <h2>All {visibleDossiers.length} Matching Districts</h2>
          </div>
          <Link href="/districts?tab=map" className="ap-link-more">
            Open Satellite Choropleth Map ↗
          </Link>
        </div>
        <div className="ap-grid-3">
          {visibleDossiers.map((d) => {
            const count = (feed?.items || []).filter((r) => canonical(r.district || '') === canonical(d.name)).length;
            const seatCount = ASSEMBLY_CONSTITUENCIES.filter((c) => canonical(c.district) === canonical(d.name)).length;
            const active = canonical(district) === canonical(d.name);
            return (
              <article
                key={d.name}
                className="ap-card"
                style={{
                  borderColor: active ? '#0d9488' : undefined,
                  boxShadow: active ? '0 0 0 2px #0d9488' : undefined,
                }}
              >
                <div className="ap-card-media-sm">
                  <Image
                    src={getDistrictMedia(d.name, d.region)}
                    alt={d.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    style={{ objectFit: 'cover' }}
                  />
                  <span className="ap-card-badge">{seatCount} MLAs</span>
                </div>
                <div style={{ padding: 16 }}>
                  <span className="ap-card-meta">
                    {d.region} · HQ: {d.hq}
                  </span>
                  <h3 style={{ margin: '6px 0 4px', fontSize: 18 }}>{d.name}</h3>
                  <p style={{ fontSize: 12.5, color: 'var(--ap-teal-dark)', fontWeight: 700, margin: '0 0 8px' }}>{d.tagline}</p>
                  <p style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)', lineHeight: 1.5, margin: 0 }}>{d.future}</p>
                  <div className="ap-card-foot" style={{ marginTop: 12 }}>
                    <span>{feed ? `${count} verified records` : d.keySectors.slice(0, 2).join(' · ')}</span>
                    <button
                      type="button"
                      onClick={() => setGlobalDistrict(active ? '' : d.name)}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: 'var(--ap-teal-dark)',
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {active ? 'Active Scope ✓' : 'Select District →'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Live DB Records */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE VERIFIED DATABASE FEED</span>
            <h2>Verified Development Records ({selectedRecords.length})</h2>
          </div>
          {categories.length > 0 && (
            <select
              aria-label="Category filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="ap-select"
            >
              <option>All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          )}
        </div>

        {loading && <p role="status">Checking live verified records…</p>}
        {error && (
          <p role="status" style={{ color: '#64748b', fontSize: 13 }}>
            Live backend database is currently offline ({error}). All 28 district dossiers &amp; electoral records above
            remain fully available.
          </p>
        )}
        {feed && selectedRecords.length === 0 && (
          <p style={{ color: '#64748b' }}>No verified database records match the current filter.</p>
        )}
        <div className="ap-grid-2">
          {selectedRecords.map((r) => (
            <article key={r.id} className="ap-card" style={{ padding: 20 }}>
              <span className="ap-card-meta">
                {r.district || 'District unconfirmed'} · {r.category} · {r.stage}
              </span>
              <h3 style={{ margin: '6px 0' }}>{r.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.6 }}>{r.summary}</p>
              <div className="ap-card-foot">
                <span>
                  {r.investment_inr_crore != null ? `₹${r.investment_inr_crore} cr` : 'Investment unlisted'}
                </span>
                {safe(r.source_url) && (
                  <a href={r.source_url} target="_blank" rel="noopener noreferrer">
                    {r.source_name || 'Original source'} ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ap-section" style={{ marginTop: 22 }}>
        <LivePhotoGallery
          district={district === 'All districts' ? '' : district}
          topic={district === 'All districts' ? 'Andhra Pradesh districts heritage coast' : ''}
          limit={6}
          compact
          title={district === 'All districts' ? 'Live District Photography Across Andhra Pradesh' : `Live Photography: ${district} District`}
        />
      </section>
    </>
  );

  return embedded ? <div>{content}</div> : <main className="ap-portal">{content}</main>;
}

export default function DistrictIntelligence({ embedded = false }: { embedded?: boolean }) {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>Loading 28 Districts Intelligence…</div>}>
      <DistrictIntelligenceInner embedded={embedded} />
    </Suspense>
  );
}
