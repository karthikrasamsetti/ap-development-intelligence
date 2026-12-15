'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import APDaily from '../../components/APDaily';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import { AP_CITIZEN_SCHEMES, type CitizenScheme } from '../../lib/apExtended';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';
import { AP_MEDIA, getDistrictMedia } from '../../lib/apMedia';
import { safeExternal } from '../../lib/liveFeed';

const AUDIENCES: Array<'All' | CitizenScheme['audience']> = [
  'All',
  'Farmers',
  'Students & Youth',
  'Women',
  'Households & Seniors',
  'MSMEs & Industry',
];

const AUDIENCE_MEDIA: Record<CitizenScheme['audience'], string> = {
  Farmers: AP_MEDIA.konaseemaDelta,
  'Students & Youth': AP_MEDIA.amaravatiFuture,
  Women: AP_MEDIA.tirumalaSunrise,
  'Households & Seniors': AP_MEDIA.arakuValley,
  'MSMEs & Industry': AP_MEDIA.quantumHydrogen,
};

export default function SchemesPage() {
  const { selectedDistrict, setSelectedDistrict, language } = useDistrictFilter();
  const [audience, setAudience] = useState<'All' | CitizenScheme['audience']>('All');
  const [myProfiles, setMyProfiles] = useState<Set<CitizenScheme['audience']>>(new Set());
  const [q, setQ] = useState('');

  function toggleProfile(aud: CitizenScheme['audience']) {
    setMyProfiles((prev) => {
      const next = new Set(prev);
      if (next.has(aud)) next.delete(aud);
      else next.add(aud);
      return next;
    });
  }

  const filtered = useMemo(() => {
    return AP_CITIZEN_SCHEMES.filter((s) => {
      if (audience !== 'All' && s.audience !== audience) return false;
      if (myProfiles.size > 0 && !myProfiles.has(s.audience)) return false;
      if (
        q.trim() &&
        ![s.name, s.nameTe, s.audience, s.benefit, s.eligibility].join(' ').toLowerCase().includes(q.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [audience, myProfiles, q]);

  const coverImg = useMemo(() => {
    const region = DISTRICT_DOSSIERS.find((d) => d.name === selectedDistrict)?.region;
    return selectedDistrict ? getDistrictMedia(selectedDistrict, region) : AP_MEDIA.tirumalaSunrise;
  }, [selectedDistrict]);

  const spokenSummary = `Andhra Pradesh Schemes Wizard: Showing ${filtered.length} schemes across ${selectedDistrict || 'all 28 districts'}, including ${filtered.slice(0, 3).map((s) => s.name).join(', ')}.`;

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
            <SourceBadge tier="Official Portal" label="AP Govt Schemes & Sachivalayam" href="/sources" />
            <SourceBadge tier="Live API" label="Live RSS Policy Releases" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            CITIZEN ELIGIBILITY WIZARD · {selectedDistrict ? selectedDistrict.toUpperCase() : 'ALL 28 DISTRICTS'}
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Andhra Pradesh Government Schemes
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '64ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Match your household or MSME profile against major Andhra Pradesh welfare, farmer support, student scholarship, women empowerment, pension, and industrial incentive programs.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <AudioBriefButton label="Listen Schemes Summary" text={spokenSummary} />
            <Link href="/ai-agents?q=What+Andhra+Pradesh+welfare+and+industrial+schemes+am+I+eligible+for" className="ap-btn ap-btn-teal">
              ✦ Ask Schemes AI Agent →
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, height: 220, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(94,234,212,0.3)' }}>
          <Image src={coverImg} alt="Andhra Pradesh Citizen Welfare & Schemes" fill sizes="(max-width: 768px) 100vw, 480px" style={{ objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(4,14,23,0.84), transparent 55%)', display: 'flex', alignItems: 'flex-end', padding: 16 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
              Annadata Sukhibhava · Talliki Vandanam · Deepam 2.0 · MSME Policy
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Multi-Select Personal Eligibility Finder */}
      <section className="ap-card" style={{ padding: 20, marginBottom: 24, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div>
            <span className="ap-card-meta">PERSONAL ELIGIBILITY MATCHER</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 20 }}>
              Select Who Applies in Your Household ({filtered.length} matched)
            </h2>
          </div>
          {myProfiles.size > 0 && (
            <button type="button" className="ap-chip-btn" onClick={() => setMyProfiles(new Set())}>
              Clear Profile Picks ✕
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {AUDIENCES.filter((a) => a !== 'All').map((aud) => {
            const active = myProfiles.has(aud);
            return (
              <button
                key={aud}
                type="button"
                className={`ap-chip-btn ${active ? 'primary' : ''}`}
                onClick={() => toggleProfile(aud)}
              >
                {active ? '✓ ' : '+ '}I am / we have: {aud}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            aria-label="Search schemes"
            className="ap-input"
            style={{ flex: '1 1 260px' }}
            placeholder="Search Annadata, Talliki Vandanam, Deepam, Pension, MSME..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="ap-tabs" style={{ marginBottom: 0 }}>
            {AUDIENCES.map((a) => (
              <button
                key={a}
                type="button"
                className={`ap-tab-btn ${audience === a ? 'active' : ''}`}
                onClick={() => setAudience(a)}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Scheme Cards Grid with Images */}
      <div className="ap-grid-3">
        {filtered.map((s) => {
          const ext = safeExternal(s.portalUrl);
          return (
            <article key={s.id} className="ap-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="ap-card-media-sm">
                <Image
                  src={AUDIENCE_MEDIA[s.audience]}
                  alt={s.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: 'cover' }}
                />
                <span className="ap-card-badge">{s.audience.toUpperCase()}</span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">
                  {s.districts === 'Statewide' ? 'All 28 Districts' : s.districts.join(', ')}
                </span>
                <h3 style={{ margin: '6px 0 4px', fontSize: 18 }}>
                  {language === 'te' ? `${s.nameTe} · ${s.name}` : s.name}
                </h3>
                {language === 'en' && (
                  <small style={{ color: 'var(--ap-teal-dark)', fontWeight: 700, display: 'block', marginBottom: 8 }}>{s.nameTe}</small>
                )}
                <p style={{ fontSize: 13, marginBottom: 8 }}>
                  <strong>Benefit:</strong> {s.benefit}
                </p>
                <p style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)', marginBottom: 8 }}>
                  <strong>Eligibility:</strong> {s.eligibility}
                </p>
                <ul className="ap-card-list">
                  {s.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                <div className="ap-card-foot" style={{ marginTop: 'auto', paddingTop: 12 }}>
                  <span>Verify via Sachivalayam</span>
                  {ext && (
                    <a href={ext} target="_blank" rel="noopener noreferrer">
                      Official Portal ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Live Schemes & Policy Headlines */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">LIVE WELFARE &amp; POLICY HEADLINES</span>
            <h2>Recent Government Scheme Announcements</h2>
          </div>
        </div>
        <APDaily section="schemes" embedded />
      </section>

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic="Andhra Pradesh agriculture paddy solar MSME handloom"
          limit={3}
          compact
          title="Community & Livelihood Context Across AP"
        />
      </section>
    </main>
  );
}
