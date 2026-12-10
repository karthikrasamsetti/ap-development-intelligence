'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import APBoundaryMap from './APBoundaryMap';
import APNewsCarousel, { type CarouselStory } from './APNewsCarousel';
import { ActivitySection, BriefingSection, useIntelligence, type Candidate, type Developments } from './LiveIntelligenceDesk';
import { safeExternal, type LiveItem } from '../lib/liveFeed';

type News = CarouselStory & { category: string };
type Photo = { url: string; page: string; license: string; artist: string };
type RecordItem = Candidate | LiveItem;

const modules = [
  ['Investments & MoUs', '/investments', 'investments', 'Capital commitments, jobs projections and implementation stages.'],
  ['Infrastructure & Projects', '/projects', 'projects', 'Roads, rail, ports, industrial parks and public infrastructure.'],
  ['Government Schemes', '/schemes', 'schemes', 'Programme announcements and official source material.'],
  ['Public Impact', '/public-impact', 'impact', 'Expected employment and documented jobs created.'],
  ['District Intelligence', '/ap-map', 'districts', 'Explore development and available evidence by district.'],
  ['Future AP', '/future-ap', 'future', 'Proposals, approved plans and upcoming projects.'],
  ['Policies & Opportunities', '/opportunities', 'opportunities', 'Policies, tenders and industrial incentives.'],
  ['Daily AP Briefing', '/briefing-history', 'general', 'Read and revisit published, source-linked editions.'],
] as const;

const stageLabel = (stage: string) => stage === 'mou_signed' ? 'MoU signed' : stage === 'unknown' ? 'Stage unconfirmed' : stage.replaceAll('_', ' ');
const number = (value?: number | null) => value == null ? 'Unavailable' : value.toLocaleString('en-IN');
const money = (value?: number | null) => value == null ? 'Unavailable' : `₹${number(value)} crore`;
const date = (value: string) => new Date(value).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
});

function RecordEntry({ item }: { item: RecordItem }) {
  const draft = 'evidence' in item ? item : null;
  const source = safeExternal(item.source_url);
  const dateValue = item.source_published_on || item.source_collected_at;
  return <details className="atlas-record">
    <summary><span className="atlas-record-title">{item.title}</span>
      <span>{draft ? 'Unverified AI lead' : 'Verified record'} · {stageLabel(item.stage)}
        {item.district && ` · ${item.district}`}
        {dateValue && <> · {item.source_published_on ? 'Published' : 'Collected'} <time dateTime={dateValue}>{date(dateValue)}</time></>}
      </span></summary>
    <div className="atlas-record-body">
      <p>{item.district ?? 'District unconfirmed'} · {item.sector || item.category}</p>
      <dl className="atlas-record-facts">
        <div><dt>Reported investment</dt><dd>{money(item.investment_inr_crore)}</dd></div>
        <div><dt>Expected jobs</dt><dd>{number(item.expected_jobs)}</dd></div>
        <div><dt>Actual jobs created</dt><dd>{number(item.jobs_created)}</dd></div>
      </dl>
      {item.expected_jobs == null && item.jobs_created == null && <p>No supported employment figure is available for this record.</p>}
      {'summary' in item && item.summary && <p>{item.summary}</p>}
      {draft?.warnings.length ? <ul>{draft.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul> : null}
      {source && <a href={source} target="_blank" rel="noopener noreferrer">{item.source_name || 'Original source'} ↗</a>}
      {draft && Object.entries(draft.field_evidence).map(([field, quote]) =>
        <blockquote key={field}><strong>{field.replaceAll('_', ' ')}</strong><br />{quote}</blockquote>)}
      {draft?.evidence.map(evidence => <blockquote key={`${evidence.snapshot_id}-${evidence.quote}`}>
        {evidence.quote}
        {safeExternal(evidence.url) && <footer><a href={evidence.url} target="_blank" rel="noopener noreferrer">{evidence.source_name} ↗</a></footer>}
      </blockquote>)}
    </div>
  </details>;
}

function DistrictImpact({ district }: { district: string }) {
  const result = useIntelligence<Developments>(`/api/live-intelligence?district=${encodeURIComponent(district)}`);
  const data = result?.data;
  return <>
    <p className="atlas-label">District impact</p>
    <h3>{district}</h3>
    {!data ? <p role="status">{result?.error ? 'District intelligence is temporarily unavailable.' : 'Loading district intelligence…'}</p> : <>
      <dl className="atlas-district-facts">
        <div><dt>Proposed investment</dt><dd>{money(data.metrics.proposed_investment_inr_crore)}</dd><small>Source-backed AI leads</small></div>
        <div><dt>Actual jobs created</dt><dd>{number(data.metrics.verified_jobs_created)}</dd><small>Verified records</small></div>
      </dl>
      <p className="atlas-muted">Open a record for its expected jobs, latest supported stage, source date and evidence.</p>
      {data.verified.length === 0 && data.candidates.length === 0
        ? <p>No matching development records are available for this district.</p>
        : [...data.verified, ...data.candidates].map(item => <RecordEntry key={item.id} item={item} />)}
      {(data.verified_count > data.verified.length || data.candidate_count > data.candidates.length) &&
        <p>Showing the most recent available records.</p>}
    </>}
  </>;
}

export default function APAtlas() {
  const news = useIntelligence<{ news: News[] }>('/api/ap-pulse');
  const photos = useIntelligence<{ images: Record<string, Photo | null> }>('/api/ap-photos');
  const developments = useIntelligence<Developments>('/api/live-intelligence?limit=6');
  const metrics = developments?.data?.metrics;
  const recentRecords = developments?.data ? [...developments.data.verified, ...developments.data.candidates]
    .filter(item => item.source_published_on || item.source_collected_at)
    .sort((a, b) => Date.parse(b.source_published_on || b.source_collected_at || '') -
      Date.parse(a.source_published_on || a.source_collected_at || '')).slice(0, 5) : [];
  const articles = (news?.data?.news ?? []).filter(item => safeExternal(item.url));
  const [feed, setFeed] = useState<'updates' | 'events'>('updates');
  const events = articles.filter(item => item.category === 'summits' ||
    /\b(?:summit|conference|expo|conclave|convention|forum)\b/i.test(item.title));

  return <main className="atlas">
    <section className="atlas-hero">
      <Image src="/media/atlas-coast.webp" alt="" fill priority sizes="100vw" className="atlas-hero-image" />
      <div className="atlas-hero-content">
        <p className="atlas-label">Andhra Pradesh Development Intelligence</p>
        <h1>Where Andhra Pradesh is changing.</h1>
        <p>Explore new investment, project milestones and what they could mean for jobs and communities across Andhra Pradesh.</p>
        <div className="atlas-actions"><a href="#district-atlas">Explore the district map ↓</a><Link href="/ask-ap">Ask AP ↗</Link></div>
      </div>
      <small className="atlas-image-credit">AI-generated coastal illustration</small>
    </section>

    <div className="atlas-inner">
      <section className="atlas-live-strip" aria-label="Publisher coverage">
        <div className="atlas-switch">
          <button type="button" aria-pressed={feed === 'updates'} onClick={() => setFeed('updates')}>Latest updates</button>
          <button type="button" aria-pressed={feed === 'events'} onClick={() => setFeed('events')}>Events & summits</button>
        </div>
        <APNewsCarousel key={feed} title={feed === 'updates' ? 'Latest updates' : 'Events & summits'} stories={(feed === 'updates' ? articles : events).slice(0, 8)}
          href={feed === 'updates' ? '/news' : '/events'} loading={!news} />
      </section>

      <section id="district-atlas" className="atlas-section">
        <header className="atlas-heading">
          <div><p className="atlas-label">26 districts</p><h2>District atlas</h2></div>
          <p>Select a district or change the map layer to explore local development.</p>
        </header>
        <APBoundaryMap embedded renderDistrict={district => district ? <DistrictImpact key={district} district={district} /> :
          <><p className="atlas-label">District impact</p><h3>Select a district</h3><p>See what is planned, what has started and which employment figures have supporting evidence.</p></>} />
        {metrics && <dl className="atlas-statewide">
          <div><dt>Proposed investment · AI leads</dt><dd>{money(metrics.proposed_investment_inr_crore)}</dd></div>
          <div><dt>Verified MoU stage</dt><dd>{number(metrics.verified_stages.mou_signed ?? 0)}</dd></div>
          <div><dt>Verified grounded projects</dt><dd>{number(metrics.verified_stages.grounded ?? 0)}</dd></div>
          <div><dt>Actual jobs created · verified</dt><dd>{number(metrics.verified_jobs_created)}</dd></div>
        </dl>}
      </section>

      <section className="atlas-section" aria-label="Latest developments">
        <header className="atlas-heading"><div><p className="atlas-label">Dated sources</p><h2>Development timeline</h2></div><Link href="/news">All updates ↗</Link></header>
        {recentRecords.length > 0 && <div className="atlas-recent-records">
          <h3>Recent records and AI leads</h3>
          {recentRecords.map(item => <RecordEntry key={item.id} item={item} />)}
        </div>}
        <h3>Publisher updates</h3>
        {articles.some(item => item.published) ? <ol className="atlas-timeline">{articles.filter(item => item.published).slice(0, 6).map(item =>
          <li key={item.id}><time dateTime={item.published!}>{date(item.published!)}</time>
            <div><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} ↗</a><small>{item.source}</small></div>
          </li>)}</ol> : <p role="status">{news ? 'No dated publisher updates are available.' : 'Loading dated publisher updates…'}</p>}
      </section>

      <section className="atlas-section" aria-label="Explore APDI">
        <header className="atlas-heading"><h2>Explore development by topic</h2></header>
        <div className="atlas-modules">{modules.map(([title, href, category, description], index) => {
          const photo = photos?.data?.images[category];
          return <article key={href} className="atlas-module">
            {photo ? <figure>
              <Image src={photo.url} alt="" width={900} height={460} unoptimized />
              <figcaption>Illustrative photo · <a href={photo.page} target="_blank" rel="noopener noreferrer">{photo.artist} · {photo.license}</a></figcaption>
            </figure> : <figure>
              <div className="atlas-module-illustration" aria-hidden="true"
                style={{ backgroundPosition: `${index % 2 * 100}% ${Math.floor(index / 2) * 100 / 3}%` }} />
              <figcaption>AI-generated illustration</figcaption>
            </figure>}
            <div><h3><Link href={href}>{title} ↗</Link></h3><p>{description}</p></div>
          </article>;
        })}</div>
      </section>
      <details className="atlas-operations"><summary>Daily briefing and AI activity</summary><BriefingSection /><ActivitySection /></details>
    </div>
  </main>;
}
