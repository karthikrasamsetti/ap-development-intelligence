'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useDistrictFilter } from './DistrictContext';
import { safeExternal, type LiveItem } from '../lib/liveFeed';
import './live-intelligence.css';

type Evidence = { snapshot_id: number; source_name: string; url: string; quote: string };
export type Candidate = Omit<LiveItem, 'summary'> & {
  candidate_count: number;
  evidence: Evidence[];
  field_evidence: Record<string, string>;
  warnings: string[];
};
type Counts = Record<string, number>;
export type Developments = {
  draft_previews_enabled: boolean;
  candidate_count: number;
  verified_count: number;
  candidates: Candidate[];
  verified: LiveItem[];
  metrics: {
    proposed_investment_inr_crore: number | null;
    proposed_figures: number;
    proposed_investment_by_district?: Counts;
    verified_jobs_created?: number | null;
    verified_jobs_by_district?: Counts;
    verified_infrastructure_by_district?: Counts;
    verified_schemes_by_district?: Counts;
    verified_expenditure_inr_crore: number | null;
    candidate_stages: Counts;
    verified_stages: Counts;
    candidate_districts: Counts;
    verified_districts: Counts;
  };
};
type BriefingSource = { title: string; url: string };
type BriefingItem = { id: string; title: string; summary: string; source?: BriefingSource;
  corroborating_sources?: BriefingSource[] };
type Briefing = { briefing: null | {
  report_date: string;
  content: { sections?: Array<{ category: string; items: BriefingItem[] }>; methodology?: string };
} };
type Execution = {
  id: number;
  started_at: string;
  status: string;
  snapshots_processed: number;
  new_candidates: number;
  errors: number;
  error_type: string | null;
  briefing_status: string | null;
};
type Activity = {
  history: Execution[];
  daily_schedule: { time: string; timezone: string; status: string };
  snapshot_totals: {
    snapshots_processed: number;
    new_candidates: number;
    errors: number;
    last_successful_extraction: string | null;
  };
};

type Result<T> = { url: string; data?: T; error?: boolean };
export function useIntelligence<T>(url: string | null) {
  const [result, setResult] = useState<Result<T>>();
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal, cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error('Live intelligence unavailable');
        return response.json() as Promise<T>;
      })
      .then(data => { if (!controller.signal.aborted) setResult({ url, data }); })
      .catch(() => { if (!controller.signal.aborted) setResult({ url, error: true }); });
    return () => controller.abort();
  }, [url]);
  return result?.url === url ? result : undefined;
}

const api = '/api/live-intelligence';
const currency = (value: number | null) => value === null ? 'Unavailable' : `₹${value.toLocaleString('en-IN')} crore`;
const words = (value: string) => value.replaceAll('_', ' ');
const timestamp = (value: string | null) => value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST' : 'No run recorded';

function SourceLink({ url, children }: { url: string | null; children: ReactNode }) {
  const href = safeExternal(url);
  return href ? <a href={href} target="_blank" rel="noopener noreferrer">{children} ↗</a> : null;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="ad-section apdi-live-section">
    <div className="ad-section-heading"><h2>{title}</h2></div>
    {children}
  </section>;
}

function LoadState({ error }: { error?: boolean }) {
  return error
    ? <p className="ad-notice" role="alert">Live intelligence is temporarily unavailable.</p>
    : <p role="status">Loading live intelligence…</p>;
}

function ProjectCard({ item }: { item: Candidate | LiveItem }) {
  const draft = 'evidence' in item ? item : null;
  return <article className="apdi-live-card apdi-record-row">
    <header><span className={`ad-label ${draft ? 'ad-label-news' : ''}`}>
      {draft ? 'AI-extracted · Unverified' : 'Verified record'}
    </span><h3>{item.title}</h3></header>
    <p>{item.district || 'District unknown'} · {item.sector || words(item.category)} · {words(item.stage)}</p>
    <dl>
      <dt>{draft ? 'Source-reported investment' : 'Recorded investment'}</dt>
      <dd>{currency(item.investment_inr_crore)}</dd>
      <dt>Expected jobs</dt><dd>{item.expected_jobs?.toLocaleString('en-IN') ?? 'Unavailable'}</dd>
      {!draft && <><dt>Jobs created</dt><dd>{item.jobs_created?.toLocaleString('en-IN') ?? 'Unavailable'}</dd></>}
    </dl>
    {draft && draft.warnings.length > 0 && <ul className="apdi-live-warnings">{draft.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>}
    <SourceLink url={item.source_url}>{item.source_name || 'Original source'}</SourceLink>
    {draft && draft.evidence.length > 0 && <details>
      <summary>Source evidence{draft.candidate_count > 1 ? ` · ${draft.candidate_count} extractions` : ''}</summary>
      {draft.evidence.map(({ snapshot_id, url, source_name, quote }, index) => <div key={`${snapshot_id}-${index}`}>
        <blockquote>{quote}</blockquote><SourceLink url={url}>{source_name}</SourceLink>
      </div>)}
      {Object.entries(draft.field_evidence).map(([field, quote]) => <p key={field}><strong>{words(field)}</strong> · {quote}</p>)}
    </details>}
  </article>;
}

function ProjectList({ items }: { items: (Candidate | LiveItem)[] }) {
  return <div className="apdi-record-list">{items.map(item => <ProjectCard key={item.id} item={item} />)}</div>;
}

function ExpandableProjects({ items, count }: { items: (Candidate | LiveItem)[]; count: number }) {
  return <>
    <ProjectList items={items.slice(0, 6)} />
    {items.length > 6 && <details><summary>See {items.length - 6} more</summary><ProjectList items={items.slice(6)} /></details>}
    {count > items.length && <p>Showing {items.length} of {count} entries.</p>}
  </>;
}

function Coverage({ title, candidates, verified }: { title: string; candidates: Counts; verified: Counts }) {
  const labels = Array.from(new Set([...Object.keys(candidates), ...Object.keys(verified)])).sort();
  return <article className="ad-story apdi-live-card">
    <h3>{title}</h3>
    {labels.length ? <table>
      <thead><tr><th scope="col">{title === 'District coverage' ? 'District' : 'Stage'}</th><th scope="col">AI leads</th><th scope="col">Verified</th></tr></thead>
      <tbody>{labels.map(label => <tr key={label}><th scope="row">{words(label)}</th><td>{candidates[label] ?? 0}</td><td>{verified[label] ?? 0}</td></tr>)}</tbody>
    </table> : <p>No coverage recorded yet.</p>}
  </article>;
}

export function BriefingSection() {
  const result = useIntelligence<Briefing>(`${api}?view=briefing`);
  const briefing = result?.data?.briefing;
  return <Section title="Daily AP Briefing">
    {!result?.data ? <LoadState error={result?.error} /> : !briefing
      ? <p>No briefing has been published yet. A daily edition needs a fresh milestone confirmed by two sources.</p>
      : <>
        <p><time dateTime={briefing.report_date}>{briefing.report_date}</time> · Published briefing</p>
        {briefing.content.sections?.map(section => <article className="ad-story apdi-live-card" key={section.category}>
          <h3>{words(section.category)}</h3>
          <ul>{section.items.map(item => <li key={item.id}>
            <strong>{item.title}</strong><p>{item.summary}</p>
            <SourceLink url={item.source?.url ?? null}>{item.source?.title || 'Original source'}</SourceLink>
            {item.corroborating_sources?.map(source =>
              <span key={source.url}> · <SourceLink url={source.url}>{source.title}</SourceLink></span>
            )}
          </li>)}</ul>
        </article>)}
        {briefing.content.methodology && <p>{briefing.content.methodology}</p>}
      </>}
    <Link href="/briefing-history">Briefing archive ↗</Link>
  </Section>;
}

const scheduleLabels: Record<string, string> = {
  due: 'Due', no_run_for_latest_slot: 'No execution recorded for the latest scheduled slot',
  running: 'Running', run_stale: 'Running status is stale', complete: 'Completed',
  configuration_required: 'Configuration required', partial_failure: 'Completed with errors',
  interrupted: 'Interrupted', failed: 'Failed',
};

export function ActivitySection() {
  const result = useIntelligence<Activity>(`${api}?view=activity`);
  const data = result?.data;
  const last = data?.history[0];
  const totals = data?.snapshot_totals;
  return <Section title="AI Activity">
    {!data || !totals ? <LoadState error={result?.error} /> : <>
      <article className="ad-story apdi-live-card">
        <dl>
          <dt>Daily pipeline · {data.daily_schedule.time} {data.daily_schedule.timezone}</dt>
          <dd>{scheduleLabels[data.daily_schedule.status] ?? words(data.daily_schedule.status)}</dd>
          <dt>Last pipeline execution</dt><dd>{timestamp(last?.started_at ?? null)}{last && ` · ${scheduleLabels[last.status] ?? words(last.status)}`}</dd>
          <dt>Snapshots processed</dt><dd>{last?.snapshots_processed ?? totals.snapshots_processed}</dd>
          <dt>New candidates created</dt><dd>{last?.new_candidates ?? totals.new_candidates}</dd>
          <dt>Errors</dt><dd>{last?.errors ?? totals.errors}{last?.error_type && ` · ${last.error_type === 'MissingOpenAIKey' ? 'Extraction key missing' : last.error_type}`}</dd>
          <dt>Last successful extraction</dt><dd>{timestamp(totals.last_successful_extraction)}</dd>
          {last?.briefing_status && <><dt>Briefing result</dt><dd>{words(last.briefing_status)}</dd></>}
        </dl>
        {!last && <p>Snapshot totals include legacy extraction history. Execution-level history starts with the next v53 run.</p>}
      </article>
      {data.history.length > 0 && <details><summary>Execution history</summary><ul>
        {data.history.map(run => <li key={run.id}>{timestamp(run.started_at)} · {scheduleLabels[run.status] ?? words(run.status)} · {run.snapshots_processed} snapshots · {run.new_candidates} new candidates · {run.errors} errors</li>)}
      </ul></details>}
    </>}
  </Section>;
}

export function DevelopmentIndicators() {
  const result = useIntelligence<Developments>(`${api}?limit=1`);
  const metrics = result?.data?.metrics;
  if (!metrics) return <LoadState error={result?.error} />;
  return <div className="ad-stats">
    <div><small>PROPOSED INVESTMENT</small><strong>{currency(metrics.proposed_investment_inr_crore)}</strong><span>Source-backed AI leads · unverified</span></div>
    <div><small>MOU STAGE</small><strong>{metrics.verified_stages.mou_signed ?? 0}</strong><span>Verified records at this stage</span></div>
    <div><small>GROUNDED PROJECTS</small><strong>{metrics.verified_stages.grounded ?? 0}</strong><span>Verified records at this stage</span></div>
    <div><small>ACTUAL JOBS CREATED</small><strong>{metrics.verified_jobs_created?.toLocaleString('en-IN') ?? 'Unavailable'}</strong><span>Reported in verified records</span></div>
  </div>;
}

const areaTitles = { impact: 'Public Impact', future: 'Future AP', opportunities: 'Policies & Opportunities' };
const planningStages = new Set(['proposed', 'announced', 'mou_signed', 'approved']);

type Area = keyof typeof areaTitles | 'investments' | 'projects' | 'schemes';

export function DevelopmentRecords({ area }: { area: Area }) {
  const { selectedDistrict } = useDistrictFilter();
  const result = useIntelligence<Developments>(
    selectedDistrict ? `${api}?district=${encodeURIComponent(selectedDistrict)}` : api
  );
  const data = result?.data;
  if (!data) return <LoadState error={result?.error} />;
  const matches = (item: Candidate | LiveItem) => {
    switch (area) {
      case 'impact': return item.expected_jobs != null || item.jobs_created != null;
      case 'future': return planningStages.has(item.stage);
      case 'opportunities': return item.category === 'policy' ||
        /\b(?:tender|incentive|startup|policy|opportunit(?:y|ies))\b/i.test(item.title);
      case 'investments': return item.category === 'investment' || item.stage === 'mou_signed';
      case 'projects': return ['infrastructure', 'technology'].includes(item.category);
      case 'schemes': return item.category === 'scheme';
    }
  };
  return [
    { items: data.verified, label: 'Verified records', enabled: true },
    { items: data.candidates, label: 'Unverified AI leads', enabled: data.draft_previews_enabled },
  ].filter(group => group.enabled).map(({ items, label }) => {
    const records = items.filter(matches);
    return <Section key={label} title={label}>
      {records.length ? <ExpandableProjects items={records} count={records.length} /> : <p>No matching records available{selectedDistrict ? ` in ${selectedDistrict}` : ' in the latest results'}.</p>}
    </Section>;
  });
}

export function DevelopmentArea({ area }: { area: keyof typeof areaTitles }) {
  const { selectedDistrict } = useDistrictFilter();
  return <main className="ap-portal">
    <section className="ap-hero-card" style={{ marginBottom: 22 }}>
      <span className="ap-eyebrow">APDI VERIFIED INTELLIGENCE · {selectedDistrict ? selectedDistrict.toUpperCase() : 'STATEWIDE'}</span>
      <h1>{areaTitles[area]}</h1>
      <p className="ap-hero-lead">
        {area === 'impact' && 'Explore projected employment and actual jobs documented in verified development records.'}
        {area === 'future' && 'Explore documented proposals, announcements, signed MoUs and approvals.'}
        {area === 'opportunities' && 'Explore source-linked policy, incentive and tender records across Andhra Pradesh.'}
      </p>
    </section>
    <div className="ap-card" style={{ padding: 22 }}>
      <DevelopmentRecords area={area} />
    </div>
  </main>;
}

export default function LiveIntelligenceDesk({ district }: { district?: string }) {
  const result = useIntelligence<Developments>(district ? `${api}?district=${encodeURIComponent(district)}` : api);
  const data = result?.data;
  const upcoming = data ? [...data.verified, ...data.candidates].filter(item =>
    planningStages.has(item.stage) && ['investment', 'infrastructure', 'technology'].includes(item.category),
  ).slice(0, 3) : [];
  return <>
    <Section title={district ? `AI-discovered developments in ${district}` : 'AI-discovered developments'}>
      {!data ? <LoadState error={result?.error} /> : !data.draft_previews_enabled
        ? <p>AI draft previews are disabled for this instance.</p>
        : data.candidate_count
          ? <><p>{data.candidate_count} candidate groups awaiting review.</p><ExpandableProjects items={data.candidates} count={data.candidate_count} /></>
          : <p>No AI-extracted development candidates available{district ? ' for this district' : ''}.</p>}
    </Section>
    {district ? <Section title={`Verified records in ${district}`}>
      {!data ? <LoadState error={result?.error} /> : data.verified_count
        ? <ExpandableProjects items={data.verified} count={data.verified_count} />
        : <p>No verified, source-linked records available for this district.</p>}
    </Section> : <>
      <Section title="Investment and project intelligence">
        {!data ? <LoadState error={result?.error} /> : <>
          <div className="apdi-live-grid">
            <article className="ad-story apdi-live-card">
              <h3>Proposed investment · unverified</h3>
              <strong>{currency(data.metrics.proposed_investment_inr_crore)}</strong>
              <p>{data.metrics.proposed_figures} grouped candidate figures with source evidence and a planning-stage classification.</p>
            </article>
            <article className="ad-story apdi-live-card">
              <h3>Verified implementation spending</h3>
              <strong>{currency(data.metrics.verified_expenditure_inr_crore)}</strong>
              <p>Approved, archived expenditure evidence linked to verified records.</p>
            </article>
          </div>
          <p><Link href="/districts?tab=map">Explore district investment on the map ↗</Link></p>
          <div className="apdi-live-grid">
            <Coverage title="Project stages" candidates={data.metrics.candidate_stages} verified={data.metrics.verified_stages} />
            <Coverage title="District coverage" candidates={data.metrics.candidate_districts} verified={data.metrics.verified_districts} />
          </div>
        </>}
      </Section>
      <Section title="Upcoming projects">
        {!data ? <LoadState error={result?.error} /> : <>
          {upcoming.length ? <ProjectList items={upcoming} /> : <p>No source-linked projects with a supported planning stage are available.</p>}
          <Link href="/projects?tab=2047">Explore documented plans in Future AP ↗</Link>
        </>}
      </Section>
      <BriefingSection />
      <ActivitySection />
    </>}
  </>;
}
