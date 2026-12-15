'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import APDaily from '../../components/APDaily';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import { DevelopmentRecords } from '../../components/LiveIntelligenceDesk';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';
import { FUTURE_GANTT_MILESTONES } from '../../lib/apPhase2';

export default function ProjectsPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [pinFilter, setPinFilter] = useState<'all' | 'airport' | 'port' | 'future'>('all');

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

        <div style={{ position: 'relative', zIndex: 1, height: 220, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)' }}>
          <Image src={coverImg} alt="Andhra Pradesh Mega Infrastructure Projects" fill sizes="(max-width: 768px) 100vw, 480px" style={{ objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,14,23,0.84), transparent 55%)', display: 'flex', alignItems: 'flex-end', padding: 16 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
              {selectedDistrict ? `${selectedDistrict} Infrastructure Pipeline` : 'Bhogapuram Airport · Polavaram Dam · Amaravati Core'}
            </div>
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
          {gantt.map((item) => (
            <article key={item.id} className="ap-card" style={{ padding: 20, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">
                  {item.district} · {item.window}
                </span>
                <span className="ap-chip-pill">{item.progressPct}% Complete</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 18 }}>{item.title}</h3>
              <div style={{ height: 9, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${item.progressPct}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #0d9488, #38bdf8)',
                  }}
                />
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)' }}>
                <strong>{item.status}:</strong> {item.milestone}
              </p>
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
                <Image
                  src={getDistrictMedia(pin.district)}
                  alt={pin.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: 'cover' }}
                />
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
