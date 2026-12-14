'use client';

import Link from 'next/link';
import { useState } from 'react';
import APDaily from '../../components/APDaily';
import { useDistrictFilter } from '../../components/DistrictContext';
import { AP_CITIZEN_SCHEMES, type CitizenScheme } from '../../lib/apExtended';

const AUDIENCES: Array<'All' | CitizenScheme['audience']> = [
  'All',
  'Farmers',
  'Students & Youth',
  'Women',
  'Households & Seniors',
  'MSMEs & Industry',
];

export default function SchemesPage() {
  const { selectedDistrict, language } = useDistrictFilter();
  const [audience, setAudience] = useState<'All' | CitizenScheme['audience']>('All');
  const [q, setQ] = useState('');

  const filtered = AP_CITIZEN_SCHEMES.filter((s) => {
    if (audience !== 'All' && s.audience !== audience) return false;
    if (
      q.trim() &&
      ![s.name, s.nameTe, s.audience, s.benefit, s.eligibility].join(' ').toLowerCase().includes(q.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <main className="ap-portal">
      <section className="ap-hero-card" style={{ marginBottom: 24 }}>
        <span className="ap-eyebrow">CITIZEN ELIGIBILITY WIZARD · {selectedDistrict || 'ALL 28 DISTRICTS'}</span>
        <h1>Andhra Pradesh Government Schemes</h1>
        <p className="ap-hero-lead">
          Explore major welfare, farmer, student, women empowerment, pension, and MSME industrial policies across{' '}
          {selectedDistrict || 'Andhra Pradesh'}, with step-by-step application guidance and official portal links.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input
            aria-label="Search schemes"
            className="ap-input"
            style={{ flex: '1 1 240px' }}
            placeholder="Search Annadata, Talliki Vandanam, Deepam, Pension, MSME..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Link href="/ai-agents?q=What+Andhra+Pradesh+welfare+and+industrial+schemes+am+I+eligible+for" className="ap-btn ap-btn-teal">
            ✦ Ask Schemes AI Agent
          </Link>
        </div>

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
      </section>

      <div className="ap-grid-3">
        {filtered.map((s) => (
          <article key={s.id} className="ap-card" style={{ padding: 20 }}>
            <span className="ap-card-meta">
              {s.audience} · {s.districts === 'Statewide' ? 'All 28 Districts' : s.districts.join(', ')}
            </span>
            <h3 style={{ margin: '8px 0 4px', fontSize: 18 }}>
              {language === 'te' ? `${s.nameTe} · ${s.name}` : s.name}
            </h3>
            {language === 'en' && (
              <small style={{ color: 'var(--ap-teal-dark)', fontWeight: 700, display: 'block', marginBottom: 6 }}>{s.nameTe}</small>
            )}
            <p style={{ fontSize: 13 }}>
              <strong>Benefit:</strong> {s.benefit}
            </p>
            <p style={{ fontSize: 12.5, color: '#64748b' }}>
              <strong>Eligibility:</strong> {s.eligibility}
            </p>
            <ul className="ap-card-list">
              {s.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
            <div className="ap-card-foot" style={{ marginTop: 14 }}>
              <span>Verify via Grama/Ward Sachivalayam</span>
              <a href={s.portalUrl} target="_blank" rel="noopener noreferrer">
                Official Portal ↗
              </a>
            </div>
          </article>
        ))}
      </div>

      <section className="ap-section">
        <APDaily section="schemes" />
      </section>
    </main>
  );
}
