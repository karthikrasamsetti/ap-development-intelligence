'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import APSmartImage from './APSmartImage';
import AudioBriefButton from './AudioBriefButton';
import { useDistrictFilter } from './DistrictContext';
import SourceBadge from './SourceBadge';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../lib/apMedia';
import { safeExternal } from '../lib/liveFeed';

type Evidence = { title: string; url: string; published_on: string | null };
type Item = {
  id: string;
  title: string;
  summary: string;
  district: string | null;
  stage: string;
  source: Evidence;
  corroborating_sources?: Evidence[];
  recorded_at: string | null;
};
type Section = { category: string; items: Item[] };
type Briefing = {
  id: number;
  report_date: string;
  status: string;
  published_at: string | null;
  content: { sections: Section[]; methodology: string };
};
type Payload = { items: Briefing[]; count: number };

type LiveStory = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  published: string | null;
  category: string;
};

type DigestPayload = {
  total: number;
  takeaways: string[];
  counts: Record<string, number>;
};

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'long',
  timeZone: 'Asia/Kolkata',
});

function reportDate(value: string) {
  return dateFormat.format(new Date(`${value}T00:00:00+05:30`));
}

export default function BriefingHistory({ embedded = false }: { embedded?: boolean }) {
  const { selectedDistrict, setSelectedDistrict, allDistricts } = useDistrictFilter();
  const [tab, setTab] = useState<'magazine' | 'archive'>('magazine');
  const [data, setData] = useState<Payload | null>(null);
  const [dbUnavailable, setDbUnavailable] = useState(false);
  const [selected, setSelected] = useState('');
  const [liveNews, setLiveNews] = useState<LiveStory[]>([]);
  const [digest, setDigest] = useState<DigestPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch('/api/briefings', { signal: controller.signal, cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/ap-pulse', { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`/api/ai-news-digest${selectedDistrict ? `?district=${encodeURIComponent(selectedDistrict)}` : ''}`, {
        signal: controller.signal,
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([dbRes, pulseRes, digRes]) => {
      if (controller.signal.aborted) return;
      if (dbRes && Array.isArray(dbRes.items)) setData(dbRes);
      else setDbUnavailable(true);

      if (pulseRes && Array.isArray(pulseRes.news)) setLiveNews(pulseRes.news);
      if (digRes && Array.isArray(digRes.takeaways)) setDigest(digRes);
      setLoading(false);
    });

    return () => controller.abort();
  }, [selectedDistrict]);

  const active = data?.items.find((b) => b.report_date === selected) ?? data?.items[0];
  const heroPhoto = useMemo(() => {
    const dObj = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict);
    return selectedDistrict ? getDistrictMedia(selectedDistrict, dObj?.region) : AP_MEDIA.amaravatiFuture;
  }, [selectedDistrict]);

  const filteredLive = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return liveNews
      .filter((n) => !q || `${n.title} ${n.summary}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [liveNews, selectedDistrict]);

  const spokenEdition = useMemo(() => {
    if (tab === 'archive' && active) {
      const titles = active.content.sections
        .flatMap((s) => s.items)
        .slice(0, 4)
        .map((i) => i.title)
        .join('. ');
      return `Published AP Briefing edition for ${reportDate(active.report_date)}. Top updates: ${titles || 'No entries filtered.'}`;
    }
    const lead = digest?.takeaways?.slice(0, 3).join('. ') || filteredLive.slice(0, 3).map((x) => x.title).join('. ');
    return `Andhra Pradesh Executive Briefing for ${selectedDistrict || 'all 28 districts'}. ${lead || 'Live briefing edition ready.'}`;
  }, [tab, active, digest, filteredLive, selectedDistrict]);

  const inner = (
    <>
      {/* Editorial Header Cover or Compact Embedded Controls */}
      {!embedded ? (
        <section
          className="ap-page-head ap-page-head-split"
          style={{ marginBottom: 22 }}
        >
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <SourceBadge tier="Live API" label="Google News AP RSS + Digest" href="/sources" />
              <SourceBadge tier="Official Portal" label="2-Source DB Briefings" href="/sources" />
            </div>
            <span className="ap-eyebrow">
              EXECUTIVE AP EDITION · DAILY DISPATCH &amp; VERIFIED ARCHIVE
            </span>
            <h1>Andhra Pradesh Briefing Desk</h1>
            <p className="ap-page-head-lead">
              Magazine-grade executive edition pairing live categorized AP publisher headlines with two-source corroborated database briefings.
            </p>
            <div className="ap-page-head-actions">
              <AudioBriefButton label="Listen Edition" text={spokenEdition} />
              <button type="button" onClick={() => window.print()} className="ap-btn no-print">
                Print / Save PDF
              </button>
              <select
                aria-label="Filter briefing by district"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="ap-select"
                style={{ maxWidth: 210 }}
              >
                <option value="">All 28 Districts</option>
                {allDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ap-page-head-aside" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ position: 'relative', height: 205 }}>
              <APSmartImage src={heroPhoto} alt={selectedDistrict || 'Andhra Pradesh Edition Cover'} district={selectedDistrict} />
            </div>
            <div style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--ap-teal)', letterSpacing: '0.1em' }}>COVER SPOTLIGHT</span>
              <span style={{ color: 'var(--ap-ink)', fontWeight: 700, fontSize: 13 }}>
                {selectedDistrict ? `${selectedDistrict} Dispatch` : 'Amaravati · Visakhapatnam · Rayalaseema'}
              </span>
            </div>
          </div>
        </section>
      ) : (
        <section className="ap-card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <AudioBriefButton label="Listen Edition" text={spokenEdition} />
            <button type="button" onClick={() => window.print()} className="ap-btn no-print">
              Print / Save PDF
            </button>
          </div>
          <select
            aria-label="Filter briefing by district"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="ap-select"
            style={{ maxWidth: 220 }}
          >
            <option value="">All 28 Districts</option>
            {allDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </section>
      )}

      {/* Mode Switcher */}
      <div className="ap-tabs" style={{ marginBottom: 20 }}>
        <button
          type="button"
          className={`ap-tab-btn ${tab === 'magazine' ? 'active' : ''}`}
          onClick={() => setTab('magazine')}
        >
          1. Today’s Live Executive Magazine ({filteredLive.length})
        </button>
        <button
          type="button"
          className={`ap-tab-btn ${tab === 'archive' ? 'active' : ''}`}
          onClick={() => setTab('archive')}
        >
          2. Published DB Editions Archive ({data?.items.length ?? 0})
        </button>
      </div>

      {/* TAB 1: LIVE EXECUTIVE MAGAZINE */}
      {tab === 'magazine' && (
        <section style={{ display: 'grid', gap: 22 }}>
          {loading && (
            <div className="ap-grid-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="ap-skeleton" style={{ height: 220 }} />
              ))}
            </div>
          )}

          {digest && digest.takeaways.length > 0 && (
            <article className="ap-card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                <span className="ap-card-meta">AI EXECUTIVE TAKEAWAYS · {selectedDistrict || 'STATEWIDE'}</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {Object.entries(digest.counts).map(([cat, count]) => (
                    <span key={cat} className="ap-chip-pill">
                      {cat}: {count}
                    </span>
                  ))}
                </div>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, fontSize: 13.5, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
                {digest.takeaways.map((tk) => (
                  <li key={tk}>{tk}</li>
                ))}
              </ul>
            </article>
          )}

          <div className="ap-grid-3">
            {filteredLive.map((story, idx) => {
              const coverImgs = [
                AP_MEDIA.vizagCoast,
                AP_MEDIA.amaravatiFuture,
                AP_MEDIA.quantumHydrogen,
                AP_MEDIA.konaseemaDelta,
                AP_MEDIA.arakuValley,
                AP_MEDIA.gandikotaCanyon,
              ];
              const img = selectedDistrict ? heroPhoto : coverImgs[idx % coverImgs.length];
              const ext = safeExternal(story.url);
              return (
                <article key={story.id} className="ap-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="ap-card-media-sm">
                    <APSmartImage src={img} alt={story.title} district={selectedDistrict} />
                    <span className="ap-card-badge">{story.category.toUpperCase()}</span>
                  </div>
                  <div className="ap-card-body">
                    <span className="ap-card-meta">{story.source}</span>
                    <h3>{story.title}</h3>
                    <p>{story.summary}</p>
                    <div className="ap-card-foot">
                      <span>{story.published ? new Date(story.published).toLocaleDateString('en-IN') : 'Recent'}</span>
                      {ext ? (
                        <a href={ext} target="_blank" rel="noopener noreferrer">
                          Read Original ↗
                        </a>
                      ) : (
                        <Link href="/news">News Pulse →</Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: PUBLISHED DB ARCHIVE */}
      {tab === 'archive' && (
        <section style={{ display: 'grid', gap: 18 }}>
          {!loading && !active && (
            <div className="ap-card" style={{ padding: 24 }}>
              <span className="ap-card-meta">DATABASE EDITION ARCHIVE</span>
              <h2 style={{ margin: '6px 0 8px' }}>
                {dbUnavailable ? 'FastAPI Backend Offline' : 'No Published DB Editions Yet'}
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>
                Published database briefings appear here once two-source corroborated editions are generated in PostgreSQL via the FastAPI pipeline. Switch to <strong>Today’s Live Executive Magazine</strong> tab to read real-time categorized dispatches right now.
              </p>
              <button type="button" className="ap-btn ap-btn-teal" onClick={() => setTab('magazine')}>
                Open Live Executive Magazine →
              </button>
            </div>
          )}

          {active && (
            <article className="ap-card" style={{ padding: 24 }}>
              <header style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <h2 style={{ margin: 0 }}>{reportDate(active.report_date)}</h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ap-muted)' }}>
                    {active.content.sections.reduce((count, section) => count + section.items.length, 0)} verified updates
                  </p>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
                  Edition
                  <select className="ap-select" value={active.report_date} onChange={(e) => setSelected(e.target.value)}>
                    {data?.items.map((b) => (
                      <option key={b.id} value={b.report_date}>
                        {reportDate(b.report_date)}
                      </option>
                    ))}
                  </select>
                </label>
              </header>

              <details style={{ marginBottom: 18 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>About this edition</summary>
                <p style={{ fontSize: 13, color: 'var(--ap-ink-soft)' }}>{active.content.methodology}</p>
              </details>

              {active.content.sections.map((section) => {
                const visibleItems = section.items.filter(
                  (item) => !selectedDistrict || (item.district || '').toLowerCase() === selectedDistrict.toLowerCase()
                );
                return (
                  <section key={section.category} style={{ marginTop: 18 }}>
                    <h3 style={{ textTransform: 'capitalize', marginBottom: 10 }}>
                      {section.category} ({visibleItems.length})
                    </h3>
                    {visibleItems.length === 0 ? (
                      <p style={{ fontSize: 13, color: 'var(--ap-muted)' }}>No entries for {selectedDistrict} in this category.</p>
                    ) : (
                      <div className="ap-grid-2">
                        {visibleItems.map((item) => (
                          <div key={item.id} className="ap-card" style={{ padding: 16 }}>
                            <span className="ap-card-meta">
                              {item.district || 'District unspecified'} · {item.stage.replaceAll('_', ' ')}
                            </span>
                            <h4 style={{ margin: '6px 0' }}>{item.title}</h4>
                            <p style={{ fontSize: 13, color: 'var(--ap-ink-soft)' }}>{item.summary}</p>
                            <ul style={{ paddingLeft: 18, margin: '8px 0 0', fontSize: 12 }}>
                              {[item.source, ...(item.corroborating_sources ?? [])]
                                .map((source) => ({ source, url: safeExternal(source.url) }))
                                .filter((row): row is { source: Evidence; url: string } => Boolean(row.url))
                                .map((row) => (
                                  <li key={row.url}>
                                    <a
                                      href={row.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}
                                    >
                                      {row.source.title || 'Original source'} ↗
                                    </a>
                                  </li>
                                ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </article>
          )}
        </section>
      )}
    </>
  );

  return embedded ? <div>{inner}</div> : <main className="ap-portal">{inner}</main>;
}
