'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useDistrictFilter } from './DistrictContext';

const TOUR_STEPS = [
  {
    step: '1 / 5',
    badge: 'GLOBAL DISTRICT FILTER',
    title: 'Scope the Entire Platform to Any of 28 AP Districts',
    body: 'Pick any district from the topbar or sidebar dropdown (from Visakhapatnam to newly formed Markapuram and Polavaram). Charts, satellite zoom, live weather, constituencies, crop atlases, and real photography synchronize instantly—and update ?district= in the URL for one-click sharing.',
    href: '/districts',
    cta: 'Open 28 District Dossiers ↗',
  },
  {
    step: '2 / 5',
    badge: 'REAL SATELLITE + 175 MLAs + 263 DELIMITATION',
    title: 'Explore Boundaries, Rail Corridors & 50% Delimitation Predictor',
    body: 'Switch overlays on our Esri World Imagery map to visualize 2024 mandates (NDA 164 · YSRCP 11), 175 MLA seats, industrial hubs, rail lines, and projected 263 MLA / 38 MP Delimitation gains.',
    href: '/constituencies',
    cta: 'Launch 263 MLA / 38 MP Simulator ↗',
  },
  {
    step: '3 / 5',
    badge: 'CLEAR REAL PHOTOGRAPHY + CORNER ⓘ INSPECTOR',
    title: 'Unobstructed Wikimedia Commons, Wikipedia & Openverse Photos',
    body: 'Photos stay crisp with zero text clutter. Tap the small top-right ⓘ button (or i·AI pill on conceptual illustrations) anywhere to inspect real photo credits, CC licenses, and direct source links.',
    href: '/gallery',
    cta: 'Browse Real AP Photo Atlas ↗',
  },
  {
    step: '4 / 5',
    badge: 'LIVE CLIMATE, 7 SEAPORTS & RESERVOIRS',
    title: 'Real-Time Open-Meteo Telemetry, Dam Storage & Story Mode',
    body: 'Track 28-district weather/AQI alerts, 7-seaport marine berth winds, Polavaram/Srisailam/Veligonda irrigation levels, or press ▶ Play AP Story inside the Encyclopedia.',
    href: '/weather',
    cta: 'Open Weather & Port Radar ↗',
  },
  {
    step: '5 / 5',
    badge: 'AI SQUAD + CUSTOM PDF DOSSIER + SHAREABLE PNGS',
    title: 'Stream Multi-Agent Insights & Export Infographics',
    body: 'Ask our SSE streaming AI Squad (or use Voice input), download PNG summary fact cards, and compile your Watchlist + notes into a custom printable PDF/Markdown dossier.',
    href: '/showcase',
    cta: 'Open Full APDI Showcase ↗',
  },
];

export default function GuidedTourModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { copyShareUrl } = useDistrictFilter();
  const [idx, setIdx] = useState(0);

  if (!open) return null;
  const current = TOUR_STEPS[idx];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="APDI 60-Second Guided Tour"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(2, 10, 20, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 560,
          width: '100%',
          background: 'var(--ap-surface)',
          color: 'var(--ap-ink)',
          border: '1px solid var(--ap-line-strong)',
          borderRadius: 20,
          padding: 24,
          boxShadow: 'var(--ap-shadow-lg)',
          display: 'grid',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="ap-chip-pill">
            {current.step} · {current.badge}
          </span>
          <button type="button" onClick={onClose} className="ap-chip-btn" style={{ padding: '4px 10px' }}>
            Close ✕
          </button>
        </div>

        <h2 style={{ margin: 0, fontFamily: 'var(--ap-font-display)', fontSize: 24 }}>{current.title}</h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ap-ink-soft)', lineHeight: 1.6 }}>{current.body}</p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href={current.href} onClick={onClose} className="ap-btn ap-btn-teal" style={{ fontSize: 13 }}>
            {current.cta}
          </Link>
          <button type="button" onClick={() => copyShareUrl()} className="ap-btn" style={{ fontSize: 13 }}>
            🔗 Copy Share Link
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--ap-line)' }}>
          <button
            type="button"
            className="ap-chip-btn"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
          >
            ← Prev
          </button>
          <div style={{ display: 'flex', gap: 6 }}>
            {TOUR_STEPS.map((t, i) => (
              <button
                key={t.step}
                type="button"
                aria-label={`Jump to step ${i + 1}`}
                onClick={() => setIdx(i)}
                style={{
                  width: i === idx ? 20 : 8,
                  height: 8,
                  borderRadius: 999,
                  border: 0,
                  cursor: 'pointer',
                  background: i === idx ? 'var(--ap-teal-dark)' : 'var(--ap-line-strong)',
                }}
              />
            ))}
          </div>
          {idx < TOUR_STEPS.length - 1 ? (
            <button type="button" className="ap-chip-btn primary" onClick={() => setIdx((i) => i + 1)}>
              Next →
            </button>
          ) : (
            <button type="button" className="ap-chip-btn primary" onClick={onClose}>
              Finish ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
