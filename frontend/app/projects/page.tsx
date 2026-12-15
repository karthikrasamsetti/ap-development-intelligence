'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import APDaily from '../../components/APDaily';
import APSmartImage from '../../components/APSmartImage';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import { DevelopmentRecords } from '../../components/LiveIntelligenceDesk';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { AP_GOVERNANCE_POLICIES, MEGA_PROJECT_STEPS } from '../../lib/apGovernance';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';
import { FUTURE_GANTT_MILESTONES } from '../../lib/apPhase2';

export default function ProjectsPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [pinFilter, setPinFilter] = useState<'all' | 'airport' | 'port' | 'future'>('all');
  const [policyStatus, setPolicyStatus] = useState<'all' | 'Policy Active' | 'Execution'>('all');

  const policies = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return AP_GOVERNANCE_POLICIES.filter((p) => {
      if (policyStatus !== 'all' && p.status !== policyStatus) return false;
      if (q && p.districtScope !== 'All 28 Districts' && p.districtScope.toLowerCase() !== q) return false;
      return true;
    });
  }, [selectedDistrict, policyStatus]);

  const gantt = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return FUTURE_GANTT_MILESTONES.filter((g) => !q || g.district.toLowerCase() === q);
  }, [selectedDistrict]);

  const infraPins = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return SATELLITE_PINS.filter((p) => {
      if (p.category === 'tourism') return false;
      if (pinFilter !== 'all' && p.category !== pinFilter) return false;
      if (q && p.district.toLowerCase() !== q) return false;
      return true;
    });
  }, [selectedDistrict, pinFilter]);

  const coverImg = useMemo(() => {
    const region = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict)?.region;
    return selectedDistrict ? getDistrictMedia(selectedDistrict, region) : AP_MEDIA.amaravatiFuture;
  }, [selectedDistrict]);

  const avgProgress = gantt.length
    ? Math.round(gantt.reduce((s, x) => s + x.progressPct, 0) / gantt.length)
    : 0;

  return (
    <main className="ap-portal">
      {/* Visual Banner */}
      <section
        className="ap-sat-banner"
        style={{
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="Ports, Airports, Polavaram & CRDA" href="/sources" />
            <SourceBadge tier="Live API" label="Live RSS Infrastructure Pulse" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            AIRPORTS · SEAPORTS · RAIL · CAPITAL · IRRIGATION LIFELINES
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Infrastructure &amp; Mega Projects
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '64ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Track Amaravati Capital Phase-1, Bhogapuram International Airport, Polavaram, Mulapeta/Ramayapatnam/Machilipatnam seaports, and statewide connectivity across 28 districts.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton
              label="Listen Project Status"
              text={`Andhra Pradesh Infrastructure Desk tracking ${gantt.length} major milestone programs averaging ${avgProgress} percent completion alongside ${infraPins.length} airports, seaports, and mega hubs.`}
            />
            <Link href="/ap-map" className="ap-btn ap-btn-teal">
              Open Satellite GIS Map ↗
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)', background: '#07141f' }}>
          <div style={{ position: 'relative', height: 210 }}>
            <APSmartImage src={coverImg} alt="Andhra Pradesh Mega Infrastructure Projects" district={selectedDistrict} />
          </div>
          <div style={{ padding: '10px 14px', color: '#cbd5e1', fontWeight: 700, fontSize: 13 }}>
            {selectedDistrict ? `${selectedDistrict} Infrastructure Pipeline` : 'Bhogapuram Airport · Polavaram Dam · Amaravati Core'}
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="ap-kpi-strip" style={{ marginBottom: 26 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Active Flagship Milestones</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={gantt.length} suffix=" Projects" />
          </div>
          <div className="ap-kpi-sub">Average Progress: {avgProgress}%</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Aviation Gateways</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={SATELLITE_PINS.filter((p) => p.category === 'airport').length} suffix=" Airports" />
          </div>
          <div className="ap-kpi-sub">Incl. Bhogapuram International (Code 4E)</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Coastal Cargo Gateways</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={SATELLITE_PINS.filter((p) => p.category === 'port').length} suffix=" Seaports" />
          </div>
          <div className="ap-kpi-sub">974 km East Coast Maritime Network</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Mega Future Pipelines</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={FUTURE_AP_PROJECTS.length} suffix=" Programs" />
          </div>
          <div className="ap-kpi-sub">Aligned to Swarna Andhra 2047</div>
        </div>
      </section>

      {/* Execution Gantt Tracker */}
      <section className="ap-section" style={{ marginTop: 10 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">EXECUTION GANTT TRACKER</span>
            <h2>Milestone Completion Pipeline</h2>
          </div>
          <Link href="/future-ap" className="ap-link-more">
            Future AP 2047 Deep-Dive ↗
          </Link>
        </div>

        <div className="ap-grid-2">
          {gantt.map((item) => {
            const gov = MEGA_PROJECT_STEPS.find((m) => m.projectId === item.id);
            const r = 20;
            const circ = 2 * Math.PI * r;
            const dash = circ * (1 - item.progressPct / 100);
            return (
              <article key={item.id} className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'grid', gap: 4 }}>
                    <span className="ap-card-meta">
                      {item.district} · {item.window} {gov ? `· ${gov.outlayLabel}` : ''}
                    </span>
                    <h3 style={{ margin: 0, fontSize: 17.5 }}>{item.title}</h3>
                    {gov && (
                      <small style={{ color: 'var(--ap-muted)', fontSize: 12 }}>
                        Nodal: <strong>{gov.nodalAgency}</strong> · {gov.corridor}
                      </small>
                    )}
                  </div>
                  <svg width="54" height="54" viewBox="0 0 54 54" aria-label={`${item.progressPct}% complete`} style={{ flexShrink: 0 }}>
                    <circle cx="27" cy="27" r={r} fill="none" stroke="var(--ap-line)" strokeWidth="5" />
                    <circle
                      cx="27"
                      cy="27"
                      r={r}
                      fill="none"
                      stroke="#0d9488"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={dash}
                      transform="rotate(-90 27 27)"
                    />
                    <text x="27" y="31" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor">
                      {item.progressPct}%
                    </text>
                  </svg>
                </div>

                <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)' }}>
                  <strong>{item.status}:</strong> {item.milestone}
                </p>

                {gov && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 6 }}>
                    {gov.steps.map((s) => (
                      <div
                        key={s.label}
                        style={{
                          padding: '6px 9px',
                          borderRadius: 9,
                          border: '1px solid var(--ap-line)',
                          background: s.done ? 'rgba(13, 148, 136, 0.08)' : 'transparent',
                          fontSize: 11.5,
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 6,
                        }}
                      >
                        <span>
                          {s.done ? '✓' : '○'} {s.label}
                        </span>
                        <strong style={{ color: s.done ? 'var(--ap-teal-dark)' : 'var(--ap-muted)', whiteSpace: 'nowrap' }}>
                          {s.quarter}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* AP Governance & Cabinet Policies Tracker */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">CABINET DECISIONS &amp; STATUTORY MISSIONS</span>
            <h2>AP Governance Policies &amp; Policy Tracker ({policies.length})</h2>
          </div>
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {(['all', 'Policy Active', 'Execution'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`ap-tab-btn ${policyStatus === st ? 'active' : ''}`}
                onClick={() => setPolicyStatus(st)}
              >
                {st === 'all' ? 'All Policies' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="ap-grid-3">
          {policies.map((pol) => (
            <article key={pol.id} className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <span className="ap-card-meta">{pol.department}</span>
                <span className="ap-chip-pill">{pol.status}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 16.5 }}>{pol.title}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)' }}>{pol.impactSummary}</p>
              <div className="ap-card-foot">
                <span style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>Scope: {pol.districtScope}</span>
                <a href={pol.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {pol.sourceLabel} ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Ports, Airports & Strategic GPS Infra */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">GEO-REFERENCED ASSETS</span>
            <h2>Airports, Seaports &amp; Industrial Nodes ({infraPins.length})</h2>
          </div>
        </div>

        <div className="ap-tabs" style={{ marginBottom: 18 }}>
          {(
            [
              ['all', 'All Infrastructure'],
              ['airport', 'Airports'],
              ['port', 'Seaports'],
              ['future', 'Mega Hubs'],
            ] as const
          ).map(([k, lbl]) => (
            <button key={k} type="button" className={`ap-tab-btn ${pinFilter === k ? 'active' : ''}`} onClick={() => setPinFilter(k)}>
              {lbl}
            </button>
          ))}
        </div>

        <div className="ap-grid-3">
          {infraPins.map((pin) => (
            <article key={pin.id} className="ap-card">
              <div className="ap-card-media-sm">
                <APSmartImage src={getDistrictMedia(pin.district)} alt={pin.name} district={pin.district} />
                <span className="ap-card-badge">{pin.badge}</span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">
                  {pin.district} ({pin.lat.toFixed(2)}°N, {pin.lon.toFixed(2)}°E)
                </span>
                <h3>{pin.name}</h3>
                <p>{pin.summary}</p>
                <div className="ap-card-foot">
                  <button
                    type="button"
                    onClick={() => setSelectedDistrict(pin.district)}
                    className="ap-chip-btn"
                    style={{ padding: '3px 9px', fontSize: 11 }}
                  >
                    Filter {pin.district}
                  </button>
                  <Link href={pin.href}>Explore →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Backend DB Projects */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">BACKEND PIPELINE RECORDS</span>
            <h2>Verified Infrastructure &amp; Tech Records</h2>
          </div>
        </div>
        <div className="ap-card" style={{ padding: 20 }}>
          <DevelopmentRecords area="projects" />
        </div>
      </section>

      {/* Live Infrastructure Headlines */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE RSS INFRASTRUCTURE FEED</span>
            <h2>Recent Construction &amp; Connectivity Updates</h2>
          </div>
        </div>
        <APDaily section="projects" embedded />
      </section>

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic="Polavaram Prakasam Barrage Visakhapatnam Port Bhogapuram"
          limit={6}
          compact
          title="Ports, Airports & Dam Corridors (Live Wikimedia Media)"
        />
      </section>
    </main>
  );
}
