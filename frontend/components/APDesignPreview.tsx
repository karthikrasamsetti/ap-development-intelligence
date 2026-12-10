'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import APBoundaryMap from './APBoundaryMap';
import APPreviewDashboard from './APPreviewDashboard';
import APNewsCarousel from './APNewsCarousel';
import { modules, opportunities, projects, schemes, type PreviewProject } from '../lib/apPreviewData';
import './ap-design-preview.css';

const navigation = [['home', 'Overview'], ...modules.map(([id, name]) => [id, name]),
  ['ask', 'Ask AP'], ['review', 'Review Desk']] as const;
const previewMetrics = {
  proposed_investment_by_district: { Prakasam: 640, Kakinada: 115, Nandyal: 78, Visakhapatnam: 320 },
  verified_jobs_by_district: { Kakinada: 86 },
  verified_infrastructure_by_district: { Kakinada: 1 },
  verified_schemes_by_district: {},
};
const inr = (value: number) => `₹${value.toLocaleString('en-IN')} crore`;
const count = (value: number | null) => value?.toLocaleString('en-IN') ?? 'Unavailable';
const subscribe = (callback: () => void) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};
const readLocation = () => window.location.hash.slice(1) || 'home';
const previewTitle = (id: string) => navigation.find(([key]) => key === id)?.[1];
const districtLink = (district: string) => `#district/${encodeURIComponent(district)}`;
const projectLink = (id: string) => `#project/${id}`;

function ProjectsTable({ items }: { items: readonly PreviewProject[] }) {
  if (!items.length) return <p className="preview-muted">No sample projects match this view.</p>;
  return <div className="preview-table-wrap"><table>
    <thead><tr><th>Project / company</th><th>District</th><th>Proposed investment</th><th>Expected jobs</th><th>Actual jobs</th><th>Stage</th></tr></thead>
    <tbody>{items.map(item => <tr key={item.id}>
      <td><a href={projectLink(item.id)}>{item.title} ↗</a><small>{item.company}</small></td>
      <td><a href={districtLink(item.district)}>{item.district}</a></td>
      <td>{inr(item.investment)}</td>
      <td>{item.id === 'electronics' ? '460–520 · conflicting' : count(item.expected)}</td>
      <td>{count(item.actual)}</td><td>{item.stage}<small>{item.date}</small></td>
    </tr>)}</tbody>
  </table></div>;
}

function Register({ area }: { area: 'investments' | 'infrastructure' | 'future' }) {
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [order, setOrder] = useState('recent');
  const eligible = projects.filter(item => area === 'future' ? item.stage !== 'Operational'
    : item.kind === (area === 'investments' ? 'investment' : 'infrastructure'));
  const records = eligible.filter(item => (!stage || stage === item.stage) &&
    `${item.title} ${item.company} ${item.sector} ${item.district}`.toLowerCase().includes(query.trim().toLowerCase()));
  if (order === 'investment') records.sort((a, b) => b.investment - a.investment);
  return <section className="preview-section">
    <h1>{previewTitle(area)}</h1>
    <p className="preview-muted">{area === 'future' ? 'Browse documented plans and upcoming milestones in the sample register.' : 'Compare the location, scope, jobs and delivery stage of sample projects.'}</p>
    <div className="preview-filters">
      <label>Search projects <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Company, district or sector" /></label>
      <label>Stage <select value={stage} onChange={event => setStage(event.target.value)}><option value="">All stages</option>
        {[...new Set(eligible.map(item => item.stage))].map(value => <option key={value}>{value}</option>)}</select></label>
      <label>Sort <select value={order} onChange={event => setOrder(event.target.value)}><option value="recent">Latest first</option><option value="investment">Largest investment</option></select></label>
    </div>
    {area === 'infrastructure' && <PreviewMap />}
    <ProjectsTable items={records} />
    {area === 'future' && <p className="preview-muted">Sample proposals describe intended milestones. A published forecast would need its own source, date and assumptions.</p>}
  </section>;
}

function PreviewMap({ district: initialDistrict }: { district?: string } = {}) {
  return <APBoundaryMap embedded initialDistrict={initialDistrict} previewMetrics={previewMetrics} renderDistrict={district => {
    const records = projects.filter(project => project.district === district);
    const actual = records.flatMap(project => project.actual == null ? [] : [project.actual]);
    return <>
      <p className="preview-eyebrow">District explorer</p>
      <h3>{district || 'Choose a district'}</h3>
      {district ? <>
        {records.length ? <p>{records.length} sample {records.length === 1 ? 'project' : 'projects'} · {inr(records.reduce((total, project) => total + project.investment, 0))} proposed · {count(actual.length ? actual.reduce((total, jobs) => total + jobs, 0) : null)} actual jobs</p>
          : <p>No sample project records for this district.</p>}
        <a className="preview-button" href={districtLink(district)}>Open district profile ↗</a>
      </> : <p>Select an area to open its profile, then explore investment, jobs and local effects.</p>}
    </>;
  }} />;
}

function Home() {
  return <APPreviewDashboard map={<PreviewMap />} coverage={<>
    <APNewsCarousel title="Latest developments" loading={false} href="#briefing" stories={projects.slice(0, 3).map(item =>
      ({ id: item.id, title: item.title, source: 'Example update', url: `/design-preview${projectLink(item.id)}`, published: new Date(item.date).toISOString() }))} />
    <APNewsCarousel title="Events & summits" loading={false} href="#opportunities"
      stories={['Coastal Industry and Skills Forum', 'Regional Transport and Logistics Summit'].map(title =>
        ({ id: title, title, source: 'Example event coverage', url: '/design-preview#opportunities', published: null }))} />
  </>} />;
}

function District({ name }: { name?: string }) {
  const items = projects.filter(item => item.district === name);
  const programmes = schemes.filter(item => item.district === name);
  return <section className="preview-section">
    <h1>{name || 'District Intelligence'}</h1>
    {name && <p className="preview-muted">District profile · illustrative records</p>}
    <PreviewMap district={name} />
    {name && <>
      <h2>What is changing in {name}</h2>
      <ProjectsTable items={items} />
      <h2>Local effects</h2>
      {items.length ? items.map(item => <p key={item.id}><a href={projectLink(item.id)}>{item.title}</a> · {item.impact}</p>)
        : <p>No sample impact evidence is available for this district.</p>}
      <h2>Schemes</h2>
      {programmes.length ? programmes.map(item => <p key={item.title}><a href="#schemes">{item.title}</a> · {item.benefit}</p>)
        : <p>No sample schemes for this district.</p>}
    </>}
  </section>;
}

function Evidence({ item }: { item: PreviewProject }) {
  return <details className="preview-detail">
    <summary>Open source evidence · {item.source}</summary>
    <blockquote>{item.quote}</blockquote>
    <p>Illustrative document · {item.date}</p>
    {item.id === 'electronics' && <p>Conflicting sample figures: 460 in the MoU summary and 520 in the announcement. Resolution is pending in this example.</p>}
  </details>;
}

function Project({ item }: { item: PreviewProject }) {
  return <section className="preview-section">
    <a href={districtLink(item.district)}>← {item.district} district profile</a>
    <p className="preview-eyebrow">{item.stage} · {item.status}</p>
    <h1>{item.title}</h1>
    <p>{item.company} · {item.sector} · Latest documented date in sample: {item.date}</p>
    <div className="preview-project-layout">
      <PreviewMap district={item.district} />
      <div><h2>Where and what</h2><p>{item.site}</p><a href={districtLink(item.district)}>Explore {item.district} ↗</a>
        <h2>What it could mean locally</h2><p>{item.impact}</p></div>
    </div>
    <dl className="preview-metrics">
      <div><dt>Proposed investment</dt><dd>{inr(item.investment)}</dd></div>
      <div><dt>Expected jobs</dt><dd>{item.id === 'electronics' ? '460–520 · conflicting' : count(item.expected)}</dd></div>
      <div><dt>Actual jobs documented</dt><dd>{count(item.actual)}</dd></div>
    </dl>
    <h2>Project milestones</h2>
    <ol className="preview-timeline">{item.milestones.map(([day, detail]) => <li key={day}><span>{day}</span>{detail}</li>)}</ol>
    <h2>Sources</h2><Evidence item={item} />
  </section>;
}

function Schemes() {
  const [audience, setAudience] = useState('');
  return <section className="preview-section"><h1>Government Schemes</h1>
    <div className="preview-filters"><label>Who can apply? <select value={audience} onChange={event => setAudience(event.target.value)}>
      <option value="">All audiences</option>{schemes.map(item => <option key={item.audience}>{item.audience}</option>)}
    </select></label></div>
    {schemes.filter(item => !audience || item.audience === audience).map(item => <details className="preview-detail" key={item.title}>
      <summary>{item.title} · {item.district}</summary><p>{item.benefit}</p><p>{item.eligibility}</p><p>{item.steps}</p>
      <p>Official application link would appear here once verified.</p>
    </details>)}
  </section>;
}

function Opportunities() {
  const [type, setType] = useState('');
  return <section className="preview-section"><h1>Policies & Opportunities</h1>
    <div className="preview-filters"><label>Opportunity type <select value={type} onChange={event => setType(event.target.value)}>
      <option value="">All types</option>{opportunities.map(item => <option key={item.type}>{item.type}</option>)}
    </select></label></div>
    {opportunities.filter(item => !type || item.type === type).map(item => <details className="preview-detail" key={item.title}>
      <summary>{item.title} · {item.type}</summary><p>{item.issuer} · Deadline: {item.deadline}</p><p>{item.detail}</p>
    </details>)}
  </section>;
}

function Impact() {
  const scale = Math.max(...projects.map(item => item.expected ?? 0));
  return <section className="preview-section"><h1>Public Impact</h1>
    <p className="preview-muted">Expected jobs and documented actual jobs use the same scale. Missing figures are labeled.</p>
    {projects.map(item => <article className="preview-impact" key={item.id}>
      <h2><a href={projectLink(item.id)}>{item.district} · {item.title} ↗</a></h2>
      <p>{item.impact}</p>
      <p>Expected jobs · {item.id === 'electronics' ? '460–520 · conflicting' : count(item.expected)}</p>
      {item.expected !== null && item.id !== 'electronics' && <meter aria-label={`${item.district} expected jobs`} min={0} max={scale} value={item.expected} />}
      <p>Actual jobs · {count(item.actual)}</p>
      {item.actual !== null && <meter aria-label={`${item.district} actual jobs`} min={0} max={scale} value={item.actual} />}
    </article>)}
  </section>;
}

function Briefing() {
  const [edition, setEdition] = useState('latest');
  const featured = edition === 'latest' ? projects[0] : projects[1];
  return <section className="preview-section preview-editorial"><h1>Daily AP Briefing</h1>
    <label>Sample edition <select value={edition} onChange={event => setEdition(event.target.value)}>
      <option value="latest">19 Nov 2026</option><option value="previous">12 Nov 2026</option>
    </select></label>
    <p className="preview-eyebrow">Lead development · {featured.district}</p>
    <h2><a href={projectLink(featured.id)}>{featured.title} ↗</a></h2><p>{featured.impact}</p>
    <Evidence item={featured} />
    <h2>District roundup</h2><ProjectsTable items={edition === 'latest' ? projects.slice(1) : projects.slice(2)} />
  </section>;
}

function Ask() {
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const results = submitted ? projects.filter(item => {
    const words = submitted.toLowerCase().split(/\W+/);
    return words.some(word => word.length > 3 && `${item.district} ${item.title} ${item.sector}`.toLowerCase().includes(word));
  }) : [];
  return <section className="preview-section"><h1>Ask AP</h1>
    <p>This demo matches questions against the sample records and displays supporting excerpts.</p>
    <form className="preview-filters" onSubmit={event => { event.preventDefault(); setSubmitted(query.trim()); }}>
      <label>Your question <input value={query} onChange={event => setQuery(event.target.value)} placeholder="What projects are in Prakasam?" required /></label>
      <button className="preview-button">Search sample records</button>
    </form>
    <button onClick={() => { const question = 'What has opened in Kakinada?'; setQuery(question); setSubmitted(question); }}>Try a Kakinada question</button>
    {submitted && <section aria-live="polite"><h2>{results.length ? 'Sample findings' : 'No matching example'}</h2>
      {results.map(item => <article key={item.id}><h3><a href={projectLink(item.id)}>{item.title}</a></h3><p>{item.stage} · {item.date}</p><Evidence item={item} /></article>)}
    </section>}
  </section>;
}

function Review() {
  const [selected, choose] = useState<string>('electronics');
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const item = projects.find(project => project.id === selected) ?? projects[0];
  return <section className="preview-section"><h1>Review Desk</h1><p>Practice comparing an extraction with its evidence and recording a sample decision.</p>
    <label>Review queue <select value={selected} onChange={event => choose(event.target.value)}>
      {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
    </select></label>
    <div className="preview-project-layout"><div><h2>Extracted record</h2><p>{item.stage} · {item.status}</p><p>{item.impact}</p></div>
      <div><h2>Source excerpt</h2><blockquote>{item.quote}</blockquote></div></div>
    <div className="preview-review-buttons">{['Mark reviewed', 'Needs correction', 'Reject draft'].map(decision =>
      <button key={decision} onClick={() => setDecisions(previous => ({ ...previous, [item.id]: decision }))}>{decision}</button>)}</div>
    <p role="status">{decisions[item.id] ? `Preview decision: ${decisions[item.id]}. This resets on reload.` : 'No decision recorded in the preview.'}</p>
  </section>;
}

export default function APDesignPreview() {
  const location = useSyncExternalStore(subscribe, readLocation, () => 'home');
  const [route, parameter] = location.split('/');
  const sectionAnchor = route === 'dashboard-map' || route === 'dashboard-future' || route === 'agent-flow';
  const screen = sectionAnchor ? 'home' : route;
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (sectionAnchor) document.getElementById(location)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location, sectionAnchor]);
  let decodedDistrict: string | undefined;
  if (parameter && screen === 'district') {
    try { decodedDistrict = decodeURIComponent(parameter); } catch {}
  }
  const project = projects.find(item => item.id === parameter);
  const content = screen === 'home' ? <Home />
    : screen === 'district' ? <District key={decodedDistrict} name={decodedDistrict} />
    : screen === 'project' && project ? <Project key={project.id} item={project} />
    : screen === 'investments' || screen === 'infrastructure' || screen === 'future' ? <Register key={screen} area={screen} />
    : screen === 'schemes' ? <Schemes />
    : screen === 'impact' ? <Impact />
    : screen === 'opportunities' ? <Opportunities />
    : screen === 'briefing' ? <Briefing />
    : screen === 'ask' ? <Ask />
    : screen === 'review' ? <Review />
    : <section className="preview-section"><h1>Sample page unavailable</h1><a href="#home">Return to overview</a></section>;

  return <div className="atlas preview">
    <aside className="preview-sidebar">
      <div><a href="#home" className="preview-brand" onClick={() => setMenu(false)}>APDI <small>Design preview</small></a>
        <button className="preview-menu" aria-controls="preview-nav" aria-expanded={menu} onClick={() => setMenu(value => !value)}>Menu</button></div>
      <nav id="preview-nav" aria-label="Preview screens" className={menu ? 'open' : ''}>
        {navigation.map(([key, label]) => <a key={key} href={`#${key}`} aria-current={screen === key ? 'page' : undefined} onClick={() => setMenu(false)}>{label}</a>)}
        <Link href="/">Return to live APDI ↗</Link>
      </nav>
    </aside>
    <main className="preview-main">
      <div className="preview-banner">Design preview · All project figures, dates and documents are illustrative.</div>
      {content}
    </main>
  </div>;
}
