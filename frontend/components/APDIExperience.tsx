'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';

type Report = {
  id: string;
  title: string;
  summary: string;
  category: string;
  district: string | null;
  sector: string | null;
  stage: string;
  verification: 'verified' | 'reviewed_unverified';
  source_url: string;
  source_name: string | null;
  source_published_on: string | null;
  source_collected_at?: string | null;
  investment_inr_crore: number | null;
  expected_jobs: number | null;
  jobs_created: number | null;
  record_created_at: string | null;
  notice?: string;
};
type Feed = { items: Report[]; published_briefings: { id: number; date: string }[]; limited: boolean; notice: string };
type Mode = 'all' | 'events' | 'investments' | 'schemes' | 'reports' | 'districts' | 'intelligence' | 'briefing';

const headings: Record<Mode, [string, string]> = {
  all: ['Andhra Pradesh Intelligence Feed', 'Explore verified developments, investments and public programmes.'],
  events: ['Latest Reports & Summits', 'Summit commitments and official announcements attributed to original sources.'],
  investments: ['Investment Intelligence', 'Track proposals and verified project stages across Andhra Pradesh.'],
  schemes: ['Government Schemes', 'Explore source-linked public programmes and citizen welfare initiatives.'],
  reports: ['Reports & Briefings', 'Browse released reports and published intelligence briefings.'],
  districts: ['District Intelligence', 'Explore development reports filtered by AP district.'],
  intelligence: ['Verified Intelligence Feed', 'Timeline of reviewed reports, announcements and verified developments.'],
  briefing: ['Daily Intelligence', 'Published briefings and latest released development reports.'],
};

const money = (n: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
const match = (r: Report, mode: Mode) =>
  mode === 'all' ||
  mode === 'reports' ||
  mode === 'districts' ||
  mode === 'intelligence' ||
  mode === 'briefing' ||
  (mode === 'schemes'
    ? /scheme|welfare|subsidy|pension|housing|scholarship|farmer|benefit|programme/i.test([r.category, r.sector, r.title].join(' '))
    : mode === 'investments'
      ? /invest|industr|manufactur|mou|energy|port|refiner|steel|infrastructure|project/i.test([r.category, r.sector, r.title].join(' ')) ||
        r.investment_inr_crore !== null
      : /summit|event|conference|partnership|mou|announc/i.test([r.category, r.title, r.summary].join(' ')));

const label = (r: Report) => (r.verification === 'verified' ? 'Verified' : 'Reviewed · not verified');
function safeUrl(url: string) {
  return /^https?:\/\/[^\s]+$/i.test(url);
}

function useFeed() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const c = new AbortController();
    fetch('/api/unified-feed', { signal: c.signal, cache: 'no-store' })
      .then(async (r) => {
        const x = await r.json();
        if (!r.ok || !Array.isArray(x.items)) throw Error(x.error || 'Invalid feed');
        return x as Feed;
      })
      .then(setFeed)
      .catch((e) => {
        if (!c.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, []);
  return { feed, loading, error };
}

export function Experience({ mode = 'all' }: { mode?: Mode }) {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const { feed, loading, error } = useFeed();
  const [query, setQuery] = useState('');
  const [verification, setVerification] = useState('all');

  const items = useMemo(() => feed?.items.filter((r) => match(r, mode)) || [], [feed, mode]);
  const shown = useMemo(
    () =>
      items.filter(
        (r) =>
          (verification === 'all' || r.verification === verification) &&
          (!selectedDistrict || (r.district || '').toLowerCase() === selectedDistrict.toLowerCase()) &&
          [r.title, r.summary, r.category, r.district, r.sector].join(' ').toLowerCase().includes(query.toLowerCase())
      ),
    [items, verification, selectedDistrict, query]
  );
  const verified = items.filter((r) => r.verification === 'verified').length;

  return (
    <main className="ap-portal">
      <section className="ap-hero-card" style={{ marginBottom: 24 }}>
        <span className="ap-eyebrow">SOURCE-LINKED PUBLIC INTELLIGENCE</span>
        <h1>{headings[mode][0]}</h1>
        <p className="ap-hero-lead">{headings[mode][1]}</p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            aria-label="Search reports"
            className="ap-input"
            style={{ flex: '1 1 220px' }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search project, summit, district, scheme…"
          />
          <select aria-label="Verification" className="ap-select" value={verification} onChange={(e) => setVerification(e.target.value)}>
            <option value="all">All public reports</option>
            <option value="verified">Verified</option>
            <option value="reviewed_unverified">Reviewed · not verified</option>
          </select>
          <select aria-label="District" className="ap-select" value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)}>
            <option value="">All 28 Districts</option>
            {DISTRICT_DOSSIERS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="ap-kpi-strip">
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Released Reports</div>
          <div className="ap-kpi-value">{loading ? '…' : error ? 'Offline' : items.length}</div>
          <div className="ap-kpi-sub">Current feed records</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Verified</div>
          <div className="ap-kpi-value">{loading ? '…' : error ? '—' : verified}</div>
          <div className="ap-kpi-sub">Approved with evidence</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Reviewed · Unverified</div>
          <div className="ap-kpi-value">{loading ? '…' : error ? '—' : items.length - verified}</div>
          <div className="ap-kpi-sub">Provenance checked</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Published Briefings</div>
          <div className="ap-kpi-value">{loading ? '…' : error ? '—' : feed?.published_briefings?.length || 0}</div>
          <div className="ap-kpi-sub">Daily editions</div>
        </div>
      </section>

      {loading && <div className="ap-card" style={{ padding: 24 }}>Loading published intelligence…</div>}
      {error && (
        <div className="ap-card" style={{ padding: 24 }}>
          <p role="alert" style={{ margin: 0, color: '#b91c1c' }}>
            Backend feed unavailable ({error}). Use AP Encyclopedia, Constituencies, Future AP, Tourism, and News Pulse for live offline-resilient data.
          </p>
        </div>
      )}

      {feed && (
        <div className="ap-grid-3">
          {shown.map((r) => (
            <article className="ap-card" key={r.id}>
              <div className="ap-card-body">
                <span className="ap-card-meta">
                  {label(r)} · {r.category}
                </span>
                <h3>
                  <Link href={'/report/' + encodeURIComponent(r.id)}>{r.title}</Link>
                </h3>
                <p>{r.summary}</p>
                <div className="ap-card-foot">
                  <span>
                    {r.district || 'Statewide'} · {r.stage}
                  </span>
                  <Link href={'/report/' + encodeURIComponent(r.id)}>Evidence →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export function ReportDetail({ id }: { id: string }) {
  const { feed, loading, error } = useFeed();
  const r = feed?.items.find((x) => x.id === id);

  return (
    <main className="ap-portal">
      <Link href="/intelligence" className="ap-btn" style={{ marginBottom: 18 }}>
        ← Back to intelligence feed
      </Link>
      {loading ? (
        <p>Loading report…</p>
      ) : error ? (
        <p role="alert">Feed unavailable: {error}</p>
      ) : !r ? (
        <div className="ap-card" style={{ padding: 24 }}>
          <h1>Report not publicly available</h1>
          <p>This record may be unpublished, withdrawn, or not included in the current feed window.</p>
        </div>
      ) : (
        <article className="ap-card" style={{ padding: 28 }}>
          <span className="ap-card-meta">
            {label(r)} · {r.category} · {r.district || 'Statewide'}
          </span>
          <h1 style={{ margin: '10px 0' }}>{r.title}</h1>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: '#334155' }}>{r.summary}</p>
          <div className="ap-kpi-strip" style={{ marginTop: 18 }}>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Stage</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>{r.stage}</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Investment</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>
                {r.investment_inr_crore !== null ? `₹${money(r.investment_inr_crore)} cr` : 'Unlisted'}
              </div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Expected Jobs</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>
                {r.expected_jobs !== null ? money(r.expected_jobs) : 'Unlisted'}
              </div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Jobs Created</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>
                {r.jobs_created !== null ? money(r.jobs_created) : 'Unlisted'}
              </div>
            </div>
          </div>
          {safeUrl(r.source_url) && (
            <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="ap-btn ap-btn-teal" style={{ alignSelf: 'start' }}>
              Open Original Source ({r.source_name || 'Link'}) ↗
            </a>
          )}
        </article>
      )}
    </main>
  );
}
