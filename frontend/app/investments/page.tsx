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
import { AP_ECONOMY_METRICS } from '../../lib/apExtended';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';
import { safeExternal } from '../../lib/liveFeed';

const SECTORS = ['All Sectors', 'AI / Cloud Infrastructure', 'Quantum Computing', 'Green Energy', 'Ports & Logistics', 'Electronics / Industry'] as const;

export default function InvestmentsPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [sector, setSector] = useState<string>('All Sectors');

  const anchorProjects = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return FUTURE_AP_PROJECTS.filter((p) => {
      if (q && !p.districts.some((d) => d.toLowerCase() === q) && p.hub.toLowerCase() !== q) return false;
      if (sector !== 'All Sectors') {
        const sLower = p.sector.toLowerCase();
        if (sector.includes('AI') && !sLower.includes('ai')) return false;
        if (sector.includes('Quantum') && !sLower.includes('quantum')) return false;
        if (sector.includes('Green') && !sLower.includes('hydrogen') && !sLower.includes('energy')) return false;
        if (sector.includes('Ports') && !sLower.includes('port') && !sLower.includes('aviation')) return false;
        if (sector.includes('Electronics') && !sLower.includes('semiconductor') && !sLower.includes('industry') && !sLower.includes('urban')) return false;
      }
      return true;
    });
  }, [selectedDistrict, sector]);

  const corridors = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return AP_ECONOMY_METRICS.corridors.filter((c) => !q || c.nodes.some((n) => n.toLowerCase() === q));
  }, [selectedDistrict]);

  const coverImg = useMemo(() => {
    const region = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict)?.region;
    return selectedDistrict ? getDistrictMedia(selectedDistrict, region) : AP_MEDIA.quantumHydrogen;
  }, [selectedDistrict]);

  const brief = `Andhra Pradesh Investment Desk for ${selectedDistrict || 'all 28 districts'}: Tracking ${anchorProjects.length} major anchor commitments led by the Google 15 billion dollar AI Hub in Visakhapatnam, 2.2 lakh crore rupee Clean Energy commitments, Amaravati Quantum Valley, and 3 National Industrial Corridors.`;

  return (
    <main className="ap-portal">
      {/* Visual Satellite Hero */}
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
            <SourceBadge tier="Official Portal" label="APIIC, CII & APEDB Anchor MoUs" href="/sources" />
            <SourceBadge tier="Live API" label="Live RSS Publisher Reports" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            CAPITAL COMMITMENTS · INDUSTRIAL CORRIDORS · {selectedDistrict ? selectedDistrict.toUpperCase() : 'STATEWIDE'}
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Investments &amp; Anchor MoUs
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '64ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Explore flagship industrial MoUs, CII Partnership Summit commitments, Green Hydrogen valleys, Google’s $15B Vizag AI campus, and VCIC/CBIC/HBIC industrial nodes.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton label="Listen Investment Brief" text={brief} />
            <Link href="/ai-agents?q=Evaluate+industrial+investment+opportunities+in+Andhra+Pradesh" className="ap-btn ap-btn-teal">
              ✦ Ask AI Investor Advisor →
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, height: 220, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)' }}>
          <Image src={coverImg} alt="Andhra Pradesh Industrial & Clean Energy Investments" fill sizes="(max-width: 768px) 100vw, 480px" style={{ objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,14,23,0.84), transparent 55%)', display: 'flex', alignItems: 'flex-end', padding: 16 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
              {selectedDistrict ? `${selectedDistrict} Investment Corridor` : 'Vizag AI Hub · Pudimadaka Hydrogen · Amaravati Quantum'}
            </div>
          </div>
        </div>
      </section>

      {/* KPI Bento Strip */}
      <section className="ap-kpi-strip" style={{ marginBottom: 26 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Flagship AI Campus</div>
          <div className="ap-kpi-value">$15 Billion</div>
          <div className="ap-kpi-sub">Google AI Data Center &amp; Subsea Cable Hub, Visakhapatnam</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Clean Energy MoUs</div>
          <div className="ap-kpi-value">₹2.2L Cr+</div>
          <div className="ap-kpi-sub">48.8 GW Renewable &amp; Green Hydrogen targets</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Matched Anchor Hubs</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={anchorProjects.length} suffix=" Hubs" />
          </div>
          <div className="ap-kpi-sub">Filtered by active district &amp; sector</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">National Corridors</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={corridors.length} suffix=" Active" />
          </div>
          <div className="ap-kpi-sub">VCIC · CBIC · Hyderabad–Bengaluru (HBIC)</div>
        </div>
      </section>

      {/* Flagship Investment Deals Showcase */}
      <section className="ap-section" style={{ marginTop: 12 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">MEGA ANCHOR INVESTMENTS &amp; MOUS</span>
            <h2>Major Capital Commitments</h2>
          </div>
        </div>

        <div className="ap-tabs" style={{ marginBottom: 18 }}>
          {SECTORS.map((s) => (
            <button
              key={s}
              type="button"
              className={`ap-tab-btn ${sector === s ? 'active' : ''}`}
              onClick={() => setSector(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="ap-grid-3">
          {anchorProjects.map((proj) => {
            const ext = safeExternal(proj.sourceUrl);
            return (
              <article key={proj.id} className="ap-card">
                <div className="ap-card-media-sm">
                  <Image src={proj.image} alt={proj.title} fill sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: 'cover' }} />
                  <span className="ap-card-badge">{proj.stage}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">
                    {proj.hub} · {proj.sector}
                  </span>
                  <h3>{proj.title}</h3>
                  <p>{proj.summary}</p>
                  <div className="ap-card-foot">
                    <strong>{proj.investmentLabel.split('(')[0]}</strong>
                    {ext && (
                      <a href={ext} target="_blank" rel="noopener noreferrer">
                        {proj.sourceName} ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Industrial Corridors */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">NICDC &amp; SEZ INFRASTRUCTURE</span>
            <h2>Industrial Corridors &amp; Nodes</h2>
          </div>
          <Link href="/economy" className="ap-link-more">
            Ports &amp; Economy Matrix ↗
          </Link>
        </div>
        <div className="ap-grid-3">
          {corridors.map((c, idx) => {
            const imgs = [AP_MEDIA.vizagCoast, AP_MEDIA.tirumalaSunrise, AP_MEDIA.gandikotaCanyon];
            return (
              <article key={c.name} className="ap-card">
                <div className="ap-card-media-sm">
                  <Image src={imgs[idx % imgs.length]} alt={c.name} fill sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: 'cover' }} />
                  <span className="ap-card-badge">CORRIDOR</span>
                </div>
                <div className="ap-card-body">
                  <h3>{c.name}</h3>
                  <p>{c.focus}</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {c.nodes.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`ap-chip-btn ${selectedDistrict === n ? 'primary' : ''}`}
                        style={{ padding: '3px 8px', fontSize: 11 }}
                        onClick={() => setSelectedDistrict(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Verified Backend Database Investment Records */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">VERIFIED DATABASE &amp; SOURCE ARCHIVE</span>
            <h2>Source-Verified Investment Records</h2>
          </div>
        </div>
        <div className="ap-card" style={{ padding: 20 }}>
          <DevelopmentRecords area="investments" />
        </div>
      </section>

      {/* Live Publisher RSS Investment Pulse */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE RSS PUBLISHER FEED</span>
            <h2>Recent Investment &amp; MoU Headlines</h2>
          </div>
        </div>
        <APDaily section="investments" embedded />
      </section>

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic="Visakhapatnam port Sri City Kakinada industrial"
          limit={6}
          compact
          title="Industrial Zones & Port Gateways (Live Photography)"
        />
      </section>
    </main>
  );
}
