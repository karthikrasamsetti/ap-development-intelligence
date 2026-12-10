'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import { modules, projects } from '../lib/apPreviewData';
import './ap-preview-dashboard.css';

const districtLink = (name: string) => `#district/${encodeURIComponent(name)}`;
const projectLink = (id: string) => `#project/${id}`;
const integer = (value: number) => value.toLocaleString('en-IN');
const investment = projects.reduce((total, project) => total + project.investment, 0);
const actualJobs = projects.reduce((total, project) => total + (project.actual ?? 0), 0);
const knownProjections = projects.filter(project => project.expected != null && project.id !== 'electronics');
const expectedJobs = knownProjections.reduce((total, project) => total + (project.expected ?? 0), 0);
const districtInvestment = Array.from(new Set(projects.map(project => project.district))).map(name => ({
  name,
  total: projects.filter(project => project.district === name).reduce((sum, project) => sum + project.investment, 0),
})).sort((a, b) => b.total - a.total);
const largestDistrictInvestment = Math.max(...districtInvestment.map(district => district.total));

const stages = ['Announced', 'MoU signed', 'Grounded', 'Operational'] as const;

const roadmap = [
  { time: '2026', title: 'Infrastructure in use', description: 'See documented services and employment in the cold-chain example.', photo: '0% 0%', project: projects[1] },
  { time: '2027', title: 'Projects under development', description: 'Illustrative next phase for the solar park. The sample provides no committed completion date.', photo: '100% 66.6667%', project: projects[0] },
  { time: '2028–30', title: 'Longer-term proposals', description: 'Explore proposals for regional connectivity. This horizon is an example scenario.', photo: '100% 0%', project: projects[2] },
] as const;

const steps = [
  {
    id: 'collect', title: 'Collect', call: 'run_daily()', type: 'HTTP collection',
    reads: 'Configured public-source pages. APIIC and the Prakasam investment page are examples of registered sources.',
    writes: 'Source URL, collection time, archived text and a content hash. Link discovery records source leads.',
    trace: '2 registered source checks → snapshot store → 1 eligible snapshot (example)',
  },
  {
    id: 'extract', title: 'Extract', call: 'extract_llm() → OpenAI', type: 'Model call',
    reads: 'Text from an eligible archived snapshot. The model receives the source excerpt and a structured extraction schema.',
    writes: 'Draft project title, district, stage, investment, employment figures, milestones and community-impact excerpts where supported.',
    trace: '1 eligible snapshot → 3 draft claims (example)',
  },
  {
    id: 'check', title: 'Check evidence', call: 'validate()', type: 'Deterministic checks',
    reads: 'Model claims and their original snapshot text. Checks include matching excerpts and checking numeric evidence.',
    writes: 'Supported draft fields, validation warnings and omitted fields. Near-duplicate records can be grouped in the read view.',
    trace: '3 draft claims → 2 retained · 1 withheld (example)',
  },
  {
    id: 'review', title: 'Review', call: 'Editorial review', type: 'Human decision',
    reads: 'Draft record, quoted evidence, and original document. Editors can resolve conflicting figures and approve supported records.',
    writes: 'An editorial decision and review history. Approved records can appear in public project views.',
    trace: '2 retained drafts → 1 approved · 1 needs correction (example)',
  },
  {
    id: 'brief', title: 'Briefing', call: 'content_for_day()', type: 'Briefing assembly',
    reads: 'Verified, source-linked development records from PostgreSQL.',
    writes: 'A briefing draft by topic. The published archive is updated through editorial publication.',
    trace: '1 approved record → 1 briefing item ready for editorial review (example)',
  },
] as const;

function AgentFlow() {
  const [active, setActive] = useState<(typeof steps)[number]['id']>('collect');
  const step = steps.find(item => item.id === active)!;
  return <section id="agent-flow" className="dashboard-section dashboard-flow">
    <header className="dashboard-heading">
      <div><p className="preview-eyebrow">Data lineage</p><h2>How AI builds the dashboard</h2></div>
      <p>Workflow based on APDI v53. Run counts below are simulated.</p>
    </header>
    <ol className="dashboard-flow-steps" aria-label="Pipeline stages">
      {steps.map(item => <li key={item.id}><button type="button" aria-pressed={active === item.id} onClick={() => setActive(item.id)}>
        <span>{item.title}</span><small>{item.type}</small>
      </button></li>)}
    </ol>
    <div className="dashboard-flow-detail" aria-live="polite">
      <div><small>Call or decision</small><h3>{step.call}</h3><p>{step.trace}</p></div>
      <div><small>Reads</small><p>{step.reads}</p></div>
      <div><small>Produces</small><p>{step.writes}</p></div>
    </div>
    <a href="#review">Try the editorial review screen ↗</a>
  </section>;
}

function JobsChart() {
  const max = Math.max(...knownProjections.map(project => project.expected ?? 0));
  return <section className="dashboard-section dashboard-jobs">
    <header className="dashboard-heading"><div><p className="preview-eyebrow">People and employment</p><h2>Expected and actual jobs</h2></div><a href="#impact">Local impact ↗</a></header>
    <div className="dashboard-chart-key"><span>Expected</span><span>Actual reported</span></div>
    {projects.map(project => <div className="dashboard-job-row" key={project.id}>
      <a href={projectLink(project.id)}>{project.district}<small>{project.title}</small></a>
      <div className="dashboard-job-pair">
        <div><span className="dashboard-track" aria-hidden="true"><i style={{ width: `${project.expected != null && project.id !== 'electronics' ? 100 * project.expected / max : 0}%` }} /></span>
          <span>{project.id === 'electronics' ? 'Conflicting estimates' : project.expected == null ? 'Unavailable' : integer(project.expected)}</span>
          <span className="dashboard-sr">Expected jobs</span></div>
        <div><span className="dashboard-track" aria-hidden="true"><i style={{ width: `${100 * (project.actual ?? 0) / max}%` }} /></span>
          <span>{project.actual == null ? 'Unavailable' : integer(project.actual)}</span>
          <span className="dashboard-sr">Actual jobs</span></div>
      </div>
    </div>)}
    <p className="dashboard-note">Bars share one scale. Unavailable and conflicting figures have no bar.</p>
  </section>;
}

export default function APPreviewDashboard({ map, coverage }: { map: ReactNode; coverage: ReactNode }) {
  return <div className="dashboard-preview">
    <header className="dashboard-masthead">
      <Image src="/media/atlas-coast.webp" alt="" fill priority sizes="100vw" />
      <div>
        <p className="preview-eyebrow">Andhra Pradesh Development Intelligence</p>
        <h1>Andhra Pradesh<br />Development Dashboard</h1>
        <p>Explore districts, see what is planned, and trace each claim back to its source.</p>
        <nav aria-label="Dashboard sections"><a href="#dashboard-map">District map ↓</a><a href="#dashboard-future">Future roadmap ↓</a><a href="#agent-flow">AI workflow ↓</a></nav>
      </div>
      <small>AI-generated coastal illustration</small>
    </header>
    <div className="dashboard-body">
      <dl className="dashboard-kpis">
        <div><dt>Districts with sample projects</dt><dd>{districtInvestment.length}<small> / 26</small></dd></div>
        <div><dt>Sample proposed investment</dt><dd>₹{integer(investment)}<small> crore</small></dd></div>
        <div><dt>Expected jobs</dt><dd>{integer(expectedJobs)}</dd><small>Excludes missing and disputed estimates</small></div>
        <div><dt>Actual jobs documented</dt><dd>{integer(actualJobs)}</dd><small>From one sample record</small></div>
      </dl>

      <div className="dashboard-overview-grid">
        <section className="dashboard-section dashboard-map" id="dashboard-map">
          <header className="dashboard-heading"><div><p className="preview-eyebrow">Geography</p><h2>District intelligence</h2></div><a href="#district">District directory ↗</a></header>
          {map}
          <h3 className="dashboard-subheading">Sample proposed investment by district</h3>
          <ul className="dashboard-investment-bars">
            {districtInvestment.map(district => <li key={district.name}>
              <a href={districtLink(district.name)}>{district.name}</a>
              <span className="dashboard-track" aria-hidden="true"><i style={{ width: `${100 * district.total / largestDistrictInvestment}%` }} /></span>
              <strong>₹{integer(district.total)} cr</strong>
            </li>)}
          </ul>
          <p className="dashboard-note">All 26 map districts are selectable. Four have sample project records.</p>
        </section>
        <section className="dashboard-section dashboard-roadmap" id="dashboard-future">
          <header className="dashboard-heading"><div><p className="preview-eyebrow">Illustrative horizons</p><h2>Future AP</h2></div><a href="#future">Browse plans ↗</a></header>
          <ol>{roadmap.map(phase => <li key={phase.time}>
            <div className="dashboard-roadmap-photo" aria-hidden="true" style={{ backgroundPosition: phase.photo }} />
            <div><span>{phase.time}</span><h3><a href={projectLink(phase.project.id)}>{phase.title} ↗</a></h3><p>{phase.description}</p></div>
          </li>)}</ol>
          <small className="dashboard-note">AI-generated illustrations · roadmap dates show sample horizons.</small>
        </section>
      </div>

      <div className="dashboard-detail-grid">
        <JobsChart />
        <section className="dashboard-section dashboard-stages">
          <header className="dashboard-heading"><div><p className="preview-eyebrow">Project delivery</p><h2>Where projects stand</h2></div><a href="#investments">Project register ↗</a></header>
          <ol>{stages.map(stage => {
            const items = projects.filter(project => project.stage === stage);
            return <li key={stage}><span>{stage}</span><strong>{items.length}</strong><small>{items.map(item => <a key={item.id} href={projectLink(item.id)}>{item.title}</a>)}</small></li>;
          })}</ol>
          <p className="dashboard-note">Counts show the latest stage of each sample project.</p>
        </section>
      </div>

      <AgentFlow />

      <section className="dashboard-section dashboard-updates">
        <header className="dashboard-heading"><div><p className="preview-eyebrow">Updates and events</p><h2>What changed recently</h2></div><a href="#briefing">Daily briefing ↗</a></header>
        <div className="dashboard-coverage">{coverage}</div>
        <ol className="preview-timeline">{projects.map(item => <li key={item.id}><span>{item.date}</span>
          <div><a href={projectLink(item.id)}>{item.title}</a><p>{item.district} · {item.stage}</p></div>
        </li>)}</ol>
      </section>

      <section className="dashboard-section dashboard-modules">
        <header className="dashboard-heading"><h2>Explore by topic</h2></header>
        <div>{modules.map(([id, title, description], index) => <a key={id} href={`#${id}`}>
          <span role="img" aria-label="AI-generated illustration" style={{ backgroundPosition: `${index % 2 * 100}% ${Math.floor(index / 2) * 100 / 3}%` }} />
          <strong>{title} ↗</strong><small>{description}</small>
        </a>)}</div>
      </section>
    </div>
  </div>;
}
