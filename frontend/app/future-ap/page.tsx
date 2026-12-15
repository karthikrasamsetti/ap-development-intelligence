'use client';

import Link from 'next/link';
import { useState } from 'react';
import APSmartImage from '../../components/APSmartImage';
import { useDistrictFilter } from '../../components/DistrictContext';
import { DevelopmentArea } from '../../components/LiveIntelligenceDesk';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import { AP_STATE_SNAPSHOT, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';
import { FUTURE_GANTT_MILESTONES } from '../../lib/apPhase2';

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
          <div className="ap-hero-photo-frame">
            <APSmartImage src="/media/ap-amaravati-future.webp" alt="Amaravati Future Blue-Green Capital" caption="3 Mega Growth Hubs · 2025–2047" district={selectedDistrict} presetKey="amaravatiFuture" />
          </div>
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
                <APSmartImage src={proj.image} alt={proj.title} district={proj.districts[0]} />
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

      {/* 2025-2047 Milestone Gantt Tracker */}
      <section className="ap-section">
        <div className="ap-card" style={{ padding: 22 }}>
          <span className="ap-card-meta">EXECUTION TIMELINE · 2025 → 2030+</span>
          <h2 style={{ margin: '6px 0 16px' }}>Future AP Milestone Progress Tracker</h2>
          <div style={{ display: 'grid', gap: 14 }}>
            {FUTURE_GANTT_MILESTONES.filter(
              (g) => !selectedDistrict || g.district.toLowerCase() === selectedDistrict.toLowerCase()
            ).map((g) => (
              <div key={g.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--ap-line)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 13.5 }}>
                  <strong>{g.title}</strong>
                  <span style={{ fontFamily: 'var(--ap-font-mono)', fontSize: 12, color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
                    {g.window} · {g.progressPct}% ({g.status})
                  </span>
                </div>
                <div style={{ height: 9, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden', margin: '6px 0' }}>
                  <div
                    style={{
                      width: `${g.progressPct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #0d9488, #0284c7)',
                    }}
                  />
                </div>
                <small style={{ color: 'var(--ap-muted)' }}>
                  {g.district} · {g.milestone}
                </small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE APDI BACKEND PIPELINE</span>
            <h2>Source-Tracked Future Proposals &amp; MoUs</h2>
          </div>
        </div>
        <div className="ap-card" style={{ padding: 20 }}>
          <DevelopmentArea area="future" />
        </div>
      </section>

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic="Visakhapatnam Amaravati port airport solar"
          limit={6}
          compact
          title="Live Hub & Growth Corridor Photography"
        />
      </section>
    </main>
  );
}
