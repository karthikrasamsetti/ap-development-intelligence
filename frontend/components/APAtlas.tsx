'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import APBoundaryMap from './APBoundaryMap';
import { ActivitySection, BriefingSection, useIntelligence, type Candidate, type Developments } from './LiveIntelligenceDesk';
import { safeExternal, type LiveItem } from '../lib/liveFeed';

type News = { id: string; title: string; url: string; source: string; published: string | null; category: string };
type RecordItem = Candidate | LiveItem;

const modules = [
  ['Investments & MoUs', '/investments', 'Capital commitments, jobs projections and implementation stages.'],
  ['Infrastructure & Projects', '/projects', 'Roads, rail, ports, industrial parks and public infrastructure.'],
  ['Government Schemes', '/schemes', 'Programme announcements and official source material.'],
  ['Public Impact', '/public-impact', 'Expected employment and documented jobs created.'],
  ['District Intelligence', '/ap-map', 'Explore development and available evidence by district.'],
  ['Future AP', '/future-ap', 'Proposals, approved plans and upcoming projects.'],
  ['Policies & Opportunities', '/opportunities', 'Policies, tenders and industrial incentives.'],
  ['Daily AP Briefing', '/briefing-history', 'Read and revisit published, source-linked editions.'],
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
      <span className="atlas-record-meta">{draft ? 'Unverified AI lead' : 'Verified record'} · {stageLabel(item.stage)}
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
    <p className="atlas-district-label">District records</p>
    <h3>{district}</h3>
    {!data ? <p role="status">{result?.error ? 'District intelligence is temporarily unavailable.' : 'Loading district intelligence…'}</p> : <>
      <dl className="atlas-district-facts">
        <div><dt>Proposed investment</dt><dd>{money(data.metrics.proposed_investment_inr_crore)}</dd><small>Source-backed AI leads</small></div>
        <div><dt>Actual jobs created</dt><dd>{number(data.metrics.verified_jobs_created)}</dd><small>Verified records</small></div>
      </dl>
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
  const developments = useIntelligence<Developments>('/api/live-intelligence?limit=6');
  const data = developments?.data;
  const [feed, setFeed] = useState<'updates' | 'events'>('updates');
  const [showDrafts, setShowDrafts] = useState(false);
  const articles = (news?.data?.news ?? []).filter(item => safeExternal(item.url));
  const events = articles.filter(item => item.category === 'summits' ||
    /\b(?:summit|conference|expo|conclave|convention|forum)\b/i.test(item.title));
  const headlines = (feed === 'updates' ? articles : events).slice(0, 5);
  const records = showDrafts ? data?.candidates : data?.verified;
  const recordTotal = showDrafts ? data?.candidate_count : data?.verified_count;

  return <main className="atlas">
    <div className="atlas-inner">
      <header className="atlas-hero">
        <div className="atlas-hero-content">
          <h1>Andhra Pradesh development</h1>
          <p>Track projects, investment and public programmes across Andhra Pradesh. Start with a district or read the latest verified briefing.</p>
          <div className="atlas-actions">
            <a className="atlas-primary" href="#district-atlas">Explore the map <span aria-hidden="true">↓</span></a>
            <Link href="/briefing-history">Read the daily briefing <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <figure className="atlas-hero-photo">
          <div><Image src="/media/atlas-coast.webp" alt="" fill preload
            sizes="(max-width: 660px) 90vw, (max-width: 1100px) 45vw, 560px" /></div>
          <figcaption>Andhra coast · AI-generated illustration</figcaption>
        </figure>
      </header>

      {data ? <dl className="atlas-statewide" aria-label="Statewide intelligence">
        <div><dt>Verified developments</dt><dd>{number(data.verified_count)}</dd></div>
        <div><dt>Verified grounded projects</dt><dd>{number(data.metrics.verified_stages.grounded ?? 0)}</dd></div>
        <div><dt>Proposed investment from leads</dt><dd>{money(data.metrics.proposed_investment_inr_crore)}</dd></div>
        <div><dt>Verified jobs created</dt><dd>{number(data.metrics.verified_jobs_created)}</dd></div>
      </dl> : <p className="atlas-data-status" role="status">
        {developments?.error ? 'Live figures are temporarily unavailable.' : 'Loading live figures…'}
      </p>}

      <section id="district-atlas" className="atlas-section" aria-labelledby="atlas-map-title">
        <header className="atlas-heading">
          <h2 id="atlas-map-title">District atlas</h2>
          <Link href="/ap-map">Open full map <span aria-hidden="true">↗</span></Link>
        </header>
        <APBoundaryMap embedded renderDistrict={district => district ? <DistrictImpact key={district} district={district} /> :
          <div className="atlas-map-empty">
            <h3>Choose a district</h3>
            <p>Select an area on the map or use the district menu to see its projects, stages and source evidence.</p>
            <p>Change the map layer to compare infrastructure, schemes, proposed investment or jobs.</p>
          </div>} />
      </section>

      <div className="atlas-reading-grid">
        <section className="atlas-section" aria-labelledby="atlas-records-title">
          <header className="atlas-heading">
            <h2 id="atlas-records-title">Development records</h2>
            <Link href="/intelligence">All records <span aria-hidden="true">↗</span></Link>
          </header>
          {data?.draft_previews_enabled && <div className="atlas-switch" aria-label="Development record type">
            <button type="button" aria-pressed={!showDrafts} onClick={() => setShowDrafts(false)}>Verified</button>
            <button type="button" aria-pressed={showDrafts} onClick={() => setShowDrafts(true)}>Unverified leads</button>
          </div>}
          {records?.length ? records.map(item => <RecordEntry key={item.id} item={item} />) :
            <p role="status">{developments?.error ? 'Development records are temporarily unavailable.'
              : data ? 'No records in this view.' : 'Loading development records…'}</p>}
          {records && recordTotal != null && recordTotal > records.length &&
            <p className="atlas-muted">Showing {records.length} of {recordTotal} records</p>}
        </section>

        <section className="atlas-section" aria-labelledby="atlas-news-title">
          <header className="atlas-heading">
            <h2 id="atlas-news-title">Publisher coverage</h2>
            <Link href={feed === 'updates' ? '/news' : '/events'}>{feed === 'updates' ? 'All headlines' : 'All events'} <span aria-hidden="true">↗</span></Link>
          </header>
          <div className="atlas-switch" aria-label="Publisher coverage type">
            <button type="button" aria-pressed={feed === 'updates'} onClick={() => setFeed('updates')}>Latest headlines</button>
            <button type="button" aria-pressed={feed === 'events'} onClick={() => setFeed('events')}>Events &amp; summits</button>
          </div>
          {headlines.length ? <ul className="atlas-timeline">{headlines.map(item =>
            <li key={item.id}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} <span aria-hidden="true">↗</span></a>
              <small>{item.source}{item.published && <> · <time dateTime={item.published}>{date(item.published)}</time></>}</small>
            </li>)}</ul> :
            <p role="status">{news?.error ? 'Publisher coverage is temporarily unavailable.'
              : news ? 'No publisher updates in this view.' : 'Loading publisher coverage…'}</p>}
        </section>
      </div>

      <section className="atlas-section" aria-labelledby="atlas-topics-title">
        <header className="atlas-heading"><h2 id="atlas-topics-title">Explore by topic</h2></header>
        <ul className="atlas-topics">{modules.map(([title, href, description]) => <li key={href}>
          <Link href={href}>{title}<span aria-hidden="true">↗</span></Link>
          <p>{description}</p>
        </li>)}</ul>
      </section>

      <details className="atlas-operations">
        <summary>Daily briefing preview and pipeline activity</summary>
        <BriefingSection /><ActivitySection />
      </details>
    </div>
  </main>;
}
