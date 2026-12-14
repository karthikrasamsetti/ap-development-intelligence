'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import { DevelopmentArea } from '../../components/LiveIntelligenceDesk';
import { AP_STATE_SNAPSHOT, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';

const HUBS = ['All Hubs', 'Visakhapatnam', 'Amaravati', 'Tirupati', 'Coastal Corridor', 'Rayalaseema', 'Statewide'] as const;

export default function FutureAPPage() {
  const { selectedDistrict } = useDistrictFilter();
  const [hub, setHub] = useState<(typeof HUBS)[number]>('All Hubs');

  const projects = FUTURE_AP_PROJECTS.filter(
    (p) =>
      (hub === 'All Hubs' || p.hub === hub) &&
      (!selectedDistrict || p.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase()))
  );

  return (
    <main className="ap-portal">
      <section className="ap-hero" style={{ marginBottom: 24 }}>
        <div className="ap-hero-card">
          <div>
            <span className="ap-eyebrow">SWARNA ANDHRA @ 2047 · 2025–2030 MILESTONES</span>
            <h1>
              Future <em>Andhra Pradesh</em>
            </h1>
            <p className="ap-hero-lead">
              {AP_STATE_SNAPSHOT.vision2047.title} targets a <strong>{AP_STATE_SNAPSHOT.vision2047.targetEconomy}</strong>{' '}
              through {AP_STATE_SNAPSHOT.vision2047.targetGrowthRate} and the {AP_STATE_SNAPSHOT.vision2047.model}.
              Explore Google’s $15B Vizag AI Hub, Amaravati Quantum Valley, Bhogapuram Airport, Green Hydrogen Valley &amp;
              deep-water ports.
            </p>
          </div>
          <div className="ap-hero-actions">
            <Link href="/ai-agents?q=Explain+Swarna+Andhra+2047+Quantum+Valley+and+Vizag+AI+Hub" className="ap-btn ap-btn-teal">
              ✦ Ask Future AI Analyst
            </Link>
            <Link href="/encyclopedia?era=future" className="ap-btn">
              Full Future Encyclopedia
            </Link>
          </div>
        </div>

        <div className="ap-hero-visual">
          <Image src="/media/ap-amaravati-future.webp" alt="Amaravati Future Blue-Green Capital" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
          <div className="ap-hero-visual-overlay">
            <div className="ap-visual-top">
              <span className="ap-glass-pill">3 MEGA GROWTH HUBS</span>
              <span className="ap-glass-pill">2025–2047</span>
            </div>
            <div className="ap-visual-caption">
              <h2>Visakhapatnam · Amaravati · Tirupati</h2>
              <p>Anchored by Quantum Valley, $15B AI Compute, 48.8 GW Green Corridor &amp; 4 Greenfield/Expanded Ports.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="ap-section" style={{ marginTop: 12 }}>
        <div className="ap-tabs" role="tablist" aria-label="Filter Future AP Projects by Hub">
          {HUBS.map((h) => (
            <button
              key={h}
              type="button"
              className={`ap-tab-btn ${hub === h ? 'active' : ''}`}
              onClick={() => setHub(h)}
            >
              {h}
            </button>
          ))}
        </div>

        <div className="ap-grid-2">
          {projects.map((proj) => (
            <article className="ap-card" key={proj.id}>
              <div className="ap-card-media">
                <Image src={proj.image} alt={proj.title} fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
                <span className="ap-card-badge">
                  {proj.hub} · {proj.stage}
                </span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">
                  {proj.sector} · {proj.timeline}
                </span>
                <h3>{proj.title}</h3>
                <p>{proj.summary}</p>
                <ul className="ap-card-list">
                  {proj.keyFacts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                <div className="ap-card-foot">
                  <span>
                    <strong>{proj.investmentLabel}</strong> · {proj.districts.join(', ')}
                  </span>
                  <a href={proj.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {proj.sourceName} ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE APDI BACKEND PIPELINE</span>
            <h2>Source-Tracked Future Proposals &amp; MoUs</h2>
          </div>
        </div>
        <div style={{ background: '#fff', borderRadius: 16, padding: 20, border: '1px solid #e2e8f0' }}>
          <DevelopmentArea area="future" />
        </div>
      </section>
    </main>
  );
}
