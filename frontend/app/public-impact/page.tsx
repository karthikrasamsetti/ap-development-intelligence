'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import { DevelopmentRecords } from '../../components/LiveIntelligenceDesk';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import { AP_CITIZEN_SCHEMES } from '../../lib/apExtended';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';
import { AP_UNIVERSITIES } from '../../lib/apPhase2';

const IMPACT_PILLARS = [
  {
    id: 'imp-edu',
    tag: 'SKILLING & HIGHER ED',
    title: 'IIT, IIM, AIIMS & Deep-Tech Talent Corridor',
    metric: '15+ Premier Campuses',
    image: AP_MEDIA.tirumalaSunrise,
    href: '/economy',
    summary: 'Connecting IIT Tirupati, IIM Vizag, AIIMS Mangalagiri, NIT Tadepalligudem, VIT-AP & SRM-AP directly with Quantum Valley and Vizag AI jobs.',
  },
  {
    id: 'imp-agri',
    tag: 'WATER & FARMER SECURITY',
    title: 'Godavari, Krishna & Rayalaseema Ayacut Stability',
    metric: '60+ Lakh Acres Grid',
    image: AP_MEDIA.konaseemaDelta,
    href: '/water-grid',
    summary: 'Polavaram, Dowleswaram, Prakasam Barrage, Veligonda tunnels & HNSS canal pumping stabilizing farm incomes across 28 districts.',
  },
  {
    id: 'imp-clean',
    tag: 'GREEN JOBS & CLEAN AIR',
    title: '48.8 GW Clean Energy & Coastal Ports Livelihoods',
    metric: '₹2.2L Cr+ Clean MoUs',
    image: AP_MEDIA.quantumHydrogen,
    href: '/future-ap',
    summary: 'Pudimadaka Green Hydrogen, Anantapur–Kurnool Solar/Wind, and port logistics ecosystems generating skilled green-collar careers.',
  },
  {
    id: 'imp-craft',
    tag: 'TOURISM & GI ARTISANS',
    title: 'Araku Coffee, Kondapalli, Uppada & Dharmavaram Artisans',
    metric: '12+ GI Heritage Icons',
    image: AP_MEDIA.lepakshiHeritage,
    href: '/tourism',
    summary: 'APTDC eco-tourism circuits and GI handicraft trails sustaining rural artisans, tribal growers, and coastal communities.',
  },
];

export default function PublicImpactPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();

  const universities = useMemo(() => {
    const q = selectedDistrict.toLowerCase();
    return AP_UNIVERSITIES.filter((u) => !q || u.district.toLowerCase() === q);
  }, [selectedDistrict]);

  const coverImg = useMemo(() => {
    const region = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict)?.region;
    return selectedDistrict ? getDistrictMedia(selectedDistrict, region) : AP_MEDIA.konaseemaDelta;
  }, [selectedDistrict]);

  return (
    <main className="ap-portal">
      {/* Visual Hero Banner */}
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
            <SourceBadge tier="Official Portal" label="Universities, Schemes & Irrigation Impact" href="/sources" />
            <SourceBadge tier="Statutory Dataset" label="Verified Backend Jobs Feed" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            EMPLOYMENT · EDUCATION · HEALTHCARE · FARMER LIVELIHOODS
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Public Impact &amp; Citizen Outcomes
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '64ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Tracking how investments, water grids, premier universities, and citizen welfare schemes translate into real human outcomes across {selectedDistrict || 'all 28 AP districts'}.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton
              label="Listen Impact Summary"
              text={`Andhra Pradesh Public Impact overview for ${selectedDistrict || 'all 28 districts'}: Showcasing ${universities.length} flagship university campuses, ${AP_CITIZEN_SCHEMES.length} core welfare and MSME schemes, clean energy livelihoods, and verified development employment records.`}
            />
            <Link href="/schemes" className="ap-btn ap-btn-teal">
              Check Scheme Eligibility →
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, height: 220, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)' }}>
          <Image src={coverImg} alt="Andhra Pradesh Citizen Impact & Livelihoods" fill sizes="(max-width: 768px) 100vw, 480px" style={{ objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,14,23,0.84), transparent 55%)', display: 'flex', alignItems: 'flex-end', padding: 16 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
              {selectedDistrict ? `${selectedDistrict} Community Outcomes` : 'Education · Water · Clean Energy · Artisan Livelihoods'}
            </div>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="ap-kpi-strip" style={{ marginBottom: 26 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Higher Ed &amp; Medical Hubs</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={universities.length} suffix=" Campuses" />
          </div>
          <div className="ap-kpi-sub">IIT · IIM · AIIMS · IISER · NIT · IIITs</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Active Citizen Schemes</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={AP_CITIZEN_SCHEMES.length} suffix=" Flagships" />
          </div>
          <div className="ap-kpi-sub">Farmers, Students, Women, Seniors &amp; MSMEs</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Target Clean Grid</div>
          <div className="ap-kpi-value">48.8 GW</div>
          <div className="ap-kpi-sub">Solar, Wind, Pumped Hydro &amp; Green H₂</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Local Governance</div>
          <div className="ap-kpi-value">28 Districts</div>
          <div className="ap-kpi-sub">Ward &amp; Grama Sachivalayam Last-Mile Access</div>
        </div>
      </section>

      {/* 4 Public Impact Pillars with AP Images */}
      <section className="ap-section" style={{ marginTop: 10 }}>
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">CITIZEN OUTCOME PILLARS</span>
            <h2>Transforming Growth into Quality of Life</h2>
          </div>
        </div>
        <div className="ap-grid-4">
          {IMPACT_PILLARS.map((pil) => (
            <Link key={pil.id} href={pil.href} className="ap-card">
              <div className="ap-card-media-sm">
                <Image src={pil.image} alt={pil.title} fill sizes="(max-width: 768px) 100vw, 25vw" style={{ objectFit: 'cover' }} />
                <span className="ap-card-badge">{pil.metric}</span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">{pil.tag}</span>
                <h3>{pil.title}</h3>
                <p>{pil.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Premier Universities & Talent Pipeline */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">YOUTH, RESEARCH &amp; SKILLING</span>
            <h2>Premier Universities &amp; Medical Centers ({universities.length})</h2>
          </div>
          <Link href="/ai-lab" className="ap-link-more">
            Simulate Talent &amp; 2047 Jobs ↗
          </Link>
        </div>
        <div className="ap-grid-3">
          {universities.map((u) => (
            <article key={u.id} className="ap-card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">{u.city}</span>
                <span className="ap-chip-pill">{u.kind.split(' ')[0]}</span>
              </div>
              <h3 style={{ margin: '8px 0 4px', fontSize: 17 }}>{u.name}</h3>
              <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ap-ink-soft)' }}>{u.focus}</p>
              <button
                type="button"
                className="ap-chip-btn"
                style={{ padding: '4px 9px', fontSize: 11 }}
                onClick={() => setSelectedDistrict(u.district)}
              >
                Scope: {u.district}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Live Verified Jobs & Impact Database Records */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">DATABASE JOBS &amp; OUTCOMES</span>
            <h2>Verified Jobs &amp; Impact Records</h2>
          </div>
        </div>
        <div className="ap-card" style={{ padding: 20 }}>
          <DevelopmentRecords area="impact" />
        </div>
      </section>

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic="IIT Tirupati Andhra University handloom craft"
          limit={3}
          compact
          title="Campus, Artisan & Livelihood Gallery (Live Photography)"
        />
      </section>
    </main>
  );
}
