'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';
import { useIntelligence } from './LiveIntelligenceDesk';
import { AP_ELECTORAL_SUMMARY, ASSEMBLY_CONSTITUENCIES } from '../lib/apElectoral';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../lib/apMedia';
import { safeExternal } from '../lib/liveFeed';

type Section = 'investments' | 'projects' | 'schemes' | 'news' | 'summits' | 'reports' | 'briefing' | 'districts';

type NewsStory = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  published: string | null;
  category: string;
  kind: 'news' | 'archive';
};

const SECTION_META: Record<
  Section,
  { eyebrow: string; title: string; lead: string; filter: (s: NewsStory) => boolean }
> = {
  investments: {
    eyebrow: 'CAPITAL COMMITMENTS & MOUS',
    title: 'Investments & Industrial Corridors',
    lead: 'Track source-linked MoUs, CII Partnership Summit commitments, and industrial parks across Andhra Pradesh.',
    filter: (s) => s.category === 'investments',
  },
  projects: {
    eyebrow: 'ROADS · PORTS · AIRPORTS · RAIL · IRRIGATION',
    title: 'Infrastructure & Mega Projects',
    lead: 'Monitor Amaravati Capital works, Bhogapuram International Airport, Polavaram, greenfield ports, and highways.',
    filter: (s) => s.category === 'projects',
  },
  schemes: {
    eyebrow: 'PUBLIC WELFARE & GOVERNANCE PROGRAMMES',
    title: 'Government Schemes & Initiatives',
    lead: 'Official announcements and public coverage on Andhra Pradesh citizen welfare and skilling programmes.',
    filter: (s) => s.category === 'schemes',
  },
  news: {
    eyebrow: 'LIVE RSS MONITOR & SOURCE ARCHIVE',
    title: 'Latest Andhra Pradesh News Pulse',
    lead: 'Real-time publisher headlines across all 28 districts with direct links to original reporting.',
    filter: () => true,
  },
  summits: {
    eyebrow: 'CONCLAVES · EXPOS · INVESTOR FORUMS',
    title: 'Events, Summits & Conventions',
    lead: 'CII Partnership Summits, Clean Energy & Quantum Valley conclaves, and sectoral investment forums.',
    filter: (s) => s.category === 'summits' || /\b(?:summit|expo|conference|conclave|forum)\b/i.test(s.title),
  },
  reports: {
    eyebrow: 'COLLECTED SNAPSHOTS & SOURCE LIBRARY',
    title: 'APDI Source Library & Reports',
    lead: 'Collected source documents and institutional portals tracked by the APDI pipeline.',
    filter: (s) => s.kind === 'archive' || true,
  },
  briefing: {
    eyebrow: 'DAILY INTELLIGENCE DIGEST',
    title: 'Daily Andhra Pradesh Briefing',
    lead: 'Curated publisher headlines and source updates organized by AP district and category.',
    filter: () => true,
  },
  districts: {
    eyebrow: 'DISTRICT COVERAGE',
    title: 'District Updates & Coverage',
    lead: 'Regional publisher updates across all 28 districts of Andhra Pradesh.',
    filter: () => true,
  },
};

export default function APDaily({ section, embedded = false }: { section: Section; embedded?: boolean }) {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [query, setQuery] = useState('');
  const meta = SECTION_META[section];

  const pulse = useIntelligence<{ news: NewsStory[]; archive: NewsStory[]; message?: string }>('/api/ap-pulse');
  const digest = useIntelligence<{
    total: number;
    takeaways: string[];
    counts: Record<string, number>;
  }>(
    section === 'news'
      ? `/api/ai-news-digest${selectedDistrict ? `?district=${encodeURIComponent(selectedDistrict)}` : ''}`
      : null
  );
  const stories = useMemo(() => {
    const all = [...(pulse?.data?.news ?? []), ...(pulse?.data?.archive ?? [])];
    const dist = selectedDistrict.toLowerCase();
    const q = query.trim().toLowerCase();
    return all
      .filter(meta.filter)
      .filter((s) => {
        if (dist && !`${s.title} ${s.summary}`.toLowerCase().includes(dist)) return false;
        if (q && !`${s.title} ${s.summary} ${s.source}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .slice(0, 36);
  }, [pulse, meta.filter, selectedDistrict, query]);

  const districtSeats = useMemo(() => {
    if (!selectedDistrict) return 0;
    return ASSEMBLY_CONSTITUENCIES.filter((c) => c.district.toLowerCase() === selectedDistrict.toLowerCase()).length;
  }, [selectedDistrict]);

  const coverPool = [
    AP_MEDIA.vizagCoast,
    AP_MEDIA.amaravatiFuture,
    AP_MEDIA.quantumHydrogen,
    AP_MEDIA.konaseemaDelta,
    AP_MEDIA.arakuValley,
    AP_MEDIA.tirumalaSunrise,
  ];
  const selectedRegion = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict)?.region;

  const content = (
    <>
      {!embedded && (
        <section className="ap-hero-card" style={{ marginBottom: 24 }}>
          <span className="ap-eyebrow">{meta.eyebrow}</span>
          <h1>{meta.title}</h1>
          <p className="ap-hero-lead">{meta.lead}</p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              aria-label="Search stories and sources"
              placeholder={`Search ${meta.title.toLowerCase()}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="ap-input"
              style={{ flex: '1 1 240px' }}
            />
            <select
              aria-label="Filter by district"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="ap-select"
            >
              <option value="">All 28 Districts</option>
              {DISTRICT_DOSSIERS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <Link href="/constituencies" className="ap-btn">
              {selectedDistrict ? `${districtSeats} MLA Seats in ${selectedDistrict}` : `${AP_ELECTORAL_SUMMARY.assembly.total} Constituencies`} ↗
            </Link>
            <Link href={`/ai-agents?q=${encodeURIComponent(`${meta.title} ${selectedDistrict || 'Andhra Pradesh'}`)}`} className="ap-btn ap-btn-teal">
              ✦ Analyze with AI
            </Link>
          </div>
        </section>
      )}

      {section === 'news' && digest?.data && (
        <section className="ap-agent-panel" style={{ marginBottom: 24 }}>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            ✦ LIVE AI NEWS DIGEST · {selectedDistrict ? selectedDistrict.toUpperCase() : 'STATEWIDE'} ({digest.data.total} HEADLINES)
          </span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '12px 0' }}>
            {Object.entries(digest.data.counts).map(([cat, count]) => (
              <span key={cat} className="ap-glass-pill">
                {cat.toUpperCase()}: {count}
              </span>
            ))}
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, color: '#e2e8f0', fontSize: 13.5, lineHeight: 1.6 }}>
            {digest.data.takeaways.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      {!pulse?.data ? (
        <div className="ap-grid-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="ap-skeleton" style={{ height: 220 }} />
          ))}
        </div>
      ) : stories.length === 0 ? (
        <div className="ap-card" style={{ padding: 24 }}>
          <h3 style={{ margin: '0 0 8px' }}>No matching headlines in this filter</h3>
          <p style={{ margin: '0 0 12px', color: 'var(--ap-ink-soft)' }}>
            {selectedDistrict
              ? `No current RSS headlines explicitly mention "${selectedDistrict}" in this category.`
              : 'Try broadening your search keywords.'}
          </p>
          {selectedDistrict && (
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              Show Statewide Stories
            </button>
          )}
        </div>
      ) : (
        <div className="ap-grid-3">
          {stories.map((item, idx) => {
            const ext = safeExternal(item.url);
            const img = selectedDistrict ? getDistrictMedia(selectedDistrict, selectedRegion) : coverPool[idx % coverPool.length];
            return (
              <article className="ap-card" key={item.id}>
                <div className="ap-card-media-sm">
                  <Image src={img} alt={item.title} fill sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: 'cover' }} />
                  <span className="ap-card-badge">{item.category.toUpperCase()}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">
                    {item.kind === 'news' ? 'PUBLISHER REPORT' : 'ARCHIVED SOURCE'}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <div className="ap-card-foot">
                    <span>
                      {item.source}
                      {item.published ? ` · ${new Date(item.published).toLocaleDateString('en-IN')}` : ''}
                    </span>
                    {ext && (
                      <a href={ext} target="_blank" rel="noopener noreferrer">
                        Read Source ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );

  return embedded ? <div>{content}</div> : <main className="ap-portal">{content}</main>;
}
