'use client';

import { useEffect, useState } from 'react';
import APSmartImage from './APSmartImage';
import { useDistrictFilter } from './DistrictContext';
import type { AmaravatiProject, BlueprintKind } from '../lib/apAmaravati';
import { downloadInfographicPng } from '../lib/apExportCard';

type HeadlineItem = {
  id: string;
  title: string;
  url: string;
  source: string;
  published: string | null;
};

type Props = {
  project: AmaravatiProject | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  headlines: HeadlineItem[];
};

function StructuralBlueprintSvg({ kind, progressPct }: { kind: BlueprintKind; progressPct: number }) {
  const fillCol = '#0f766e';
  const strokeCol = '#94a3b8';
  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', background: '#0b1220', border: '1px solid rgba(148,163,184,0.2)' }}>
      <svg viewBox="0 0 640 240" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Architectural elevation schematic">
        <defs>
          <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="240" fill="url(#bp-grid)" />
        <line x1="30" y1="204" x2="610" y2="204" stroke="#475569" strokeWidth="1.5" />

        {kind === 'assembly' && (
          <g>
            {/* Reflective freshwater basin */}
            <ellipse cx="320" cy="204" rx="220" ry="12" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" strokeWidth="1" />
            {/* Stepped podium */}
            <rect x="170" y="176" width="300" height="28" fill="rgba(15,118,110,0.45)" stroke="#5eead4" strokeWidth="1.2" />
            {/* 250m conical spire */}
            <polygon points="320,24 235,176 405,176" fill="none" stroke={strokeCol} strokeWidth="1.4" strokeDasharray="4 3" />
            {/* Built portion */}
            <polygon points="320,115 245,176 395,176" fill={fillCol} fillOpacity="0.65" stroke="#5eead4" strokeWidth="1.5" />
            {/* 80m & 250m viewing galleries */}
            <line x1="415" y1="24" x2="475" y2="24" stroke="#f59e0b" strokeDasharray="3 2" />
            <text x="480" y="28" fill="#fbbf24" fontSize="10" fontWeight="700">250m Sky Deck</text>
            <line x1="382" y1="128" x2="475" y2="128" stroke="#94a3b8" strokeDasharray="3 2" />
            <text x="480" y="132" fill="#cbd5e1" fontSize="10">80m Public Gallery</text>
            <text x="45" y="34" fill="#5eead4" fontSize="11" fontWeight="700">SECTION ELEVATION · KOHINOOR CONICAL SPIRE ({progressPct}% BUILT)</text>
          </g>
        )}

        {kind === 'secretariat' && (
          <g>
            {[
              { x: 100, h: 120, lbl: 'HoD 1 (40F)' },
              { x: 195, h: 132, lbl: 'HoD 2 (47F)' },
              { x: 295, h: 162, lbl: 'GAD CMO (50F · 218m)' },
              { x: 405, h: 132, lbl: 'HoD 3 (47F)' },
              { x: 500, h: 120, lbl: 'HoD 4 (40F)' },
            ].map((t) => {
              const built = Math.round((t.h * progressPct) / 100);
              return (
                <g key={t.lbl}>
                  <rect x={t.x - 24} y={204 - t.h} width="48" height={t.h} fill="rgba(255,255,255,0.03)" stroke={strokeCol} strokeDasharray="4 3" />
                  <rect x={t.x - 24} y={204 - built} width="48" height={built} fill={fillCol} fillOpacity="0.72" stroke="#5eead4" />
                  <line x1={t.x - 24} y1={204 - t.h} x2={t.x + 24} y2={204} stroke="rgba(148,163,184,0.22)" />
                  <line x1={t.x + 24} y1={204 - t.h} x2={t.x - 24} y2={204} stroke="rgba(148,163,184,0.22)" />
                  <text x={t.x} y={204 - t.h - 8} textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700">{t.lbl}</text>
                </g>
              );
            })}
            <text x="32" y="24" fill="#5eead4" fontSize="11" fontWeight="700">DIAGRID 5-TOWER PROFILE · NCC + SHAPOORJI + L&amp;T ({progressPct}% BUILT)</text>
          </g>
        )}

        {kind === 'highcourt' && (
          <g>
            {[0, 1, 2, 3].map((step) => {
              const w = 380 - step * 68;
              const y = 176 - step * 26;
              return (
                <rect
                  key={step}
                  x={320 - w / 2}
                  y={y}
                  width={w}
                  height={26}
                  fill={step < 2 ? 'rgba(15,118,110,0.68)' : 'rgba(255,255,255,0.05)'}
                  stroke={step < 2 ? '#5eead4' : strokeCol}
                  strokeDasharray={step < 2 ? undefined : '4 3'}
                />
              );
            })}
            <polygon points="320,44 265,72 375,72" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 2" />
            <text x="32" y="26" fill="#5eead4" fontSize="11" fontWeight="700">STEPPED BUDDHIST STUPA ELEVATION · 52 COURT HALLS ({progressPct}% BUILT)</text>
          </g>
        )}

        {(kind === 'quantum' || kind === 'housing' || kind === 'campus') && (
          <g>
            {Array.from({ length: kind === 'housing' ? 6 : 3 }).map((_, idx, arr) => {
              const spacing = arr.length === 6 ? 82 : 140;
              const startX = arr.length === 6 ? 115 : 180;
              const x = startX + idx * spacing;
              const h = kind === 'quantum' ? 136 : kind === 'housing' ? 124 : 96;
              const built = Math.round((h * progressPct) / 100);
              return (
                <g key={idx}>
                  <rect x={x - 24} y={204 - h} width="48" height={h} fill="rgba(255,255,255,0.04)" stroke={strokeCol} strokeDasharray="3 2" />
                  <rect x={x - 24} y={204 - built} width="48" height={built} fill={fillCol} fillOpacity="0.72" stroke="#5eead4" />
                </g>
              );
            })}
            {kind === 'quantum' && (
              <rect x="235" y="102" width="170" height="14" rx="4" fill="#b45309" fillOpacity="0.85" />
            )}
            <text x="32" y="26" fill="#5eead4" fontSize="11" fontWeight="700">
              {kind === 'quantum'
                ? `TWIN EDGE-GREEN TOWERS + SKYBRIDGE · 156-QUBIT HUB (${progressPct}%)`
                : kind === 'housing'
                  ? `MULTI-TOWER RESIDENTIAL CLUSTER CROSS-SECTION (${progressPct}% BUILT)`
                  : `MASTERPLANNED UNIVERSITY / MEDICAL QUADS (${progressPct}% BUILT)`}
            </text>
          </g>
        )}

        {(kind === 'corridor' || kind === 'flood' || kind === 'bridge' || kind === 'heritage') && (
          <g>
            {kind === 'bridge' ? (
              <g>
                <rect x="40" y="168" width="560" height="36" fill="rgba(56,189,248,0.18)" />
                <line x1="40" y1="152" x2="600" y2="152" stroke="#e2e8f0" strokeWidth="4" />
                <polygon points="210,54 196,152 224,152" fill="none" stroke="#5eead4" strokeWidth="2.4" />
                <polygon points="430,54 416,152 444,152" fill="none" stroke="#5eead4" strokeWidth="2.4" />
                {[110, 145, 175, 250, 285, 355, 390, 465, 495, 530].map((cx) => (
                  <line key={cx} x1={cx < 320 ? 210 : 430} y1="62" x2={cx} y2="152" stroke="rgba(148,163,184,0.48)" strokeWidth="1" />
                ))}
              </g>
            ) : kind === 'flood' ? (
              <g>
                <path d="M 40 165 Q 180 185 320 165 T 600 165 L 600 204 L 40 204 Z" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" />
                <rect x="260" y="112" width="120" height="58" fill="#0f766e" fillOpacity="0.7" stroke="#5eead4" />
                <text x="320" y="144" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800">5,250 → 8,400 CUSECS</text>
              </g>
            ) : (
              <g>
                <rect x="50" y="164" width="540" height="40" fill="rgba(15,118,110,0.25)" stroke="#5eead4" />
                <rect x="50" y="164" width={Math.round((540 * progressPct) / 100)} height="40" fill={fillCol} fillOpacity="0.65" />
                <text x="320" y="188" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                  CORRIDOR / UTILITY DUCT PROGRESS: {progressPct}%
                </text>
              </g>
            )}
            <text x="32" y="26" fill="#5eead4" fontSize="11" fontWeight="700">
              {kind === 'bridge'
                ? `CABLE-STAYED / RAIL SPAN SCHEMATIC (${progressPct}% BUILT)`
                : kind === 'flood'
                  ? `KONDAVEETI VAGU PUMPING & 69-BRIDGE PROFILE (${progressPct}% BUILT)`
                  : `ARTERIAL CORRIDOR / HERITAGE CROSS-SECTION (${progressPct}% BUILT)`}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export default function AmaravatiProjectDrawer({ project, onClose, onPrev, onNext, headlines }: Props) {
  const { showToast } = useDistrictFilter();
  const [tab, setTab] = useState<'overview' | 'designs' | 'specs'>('overview');

  useEffect(() => {
    setTab('overview');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const projectNews = headlines.filter((h) =>
    project.keywords.some((kw) => h.title.toLowerCase().includes(kw.toLowerCase()))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Architectural and Engineering Dossier`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(11, 18, 32, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(960px, 100%)',
          maxHeight: '90dvh',
          overflowY: 'auto',
          background: 'var(--ap-surface)',
          color: 'var(--ap-ink)',
          borderRadius: 16,
          border: '1px solid var(--ap-line-strong)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
          padding: '22px 24px',
          display: 'grid',
          gap: 16,
        }}
      >
        {/* Top Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap', borderBottom: '1px solid var(--ap-line)', paddingBottom: 14 }}>
          <div style={{ display: 'grid', gap: 4 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="ap-chip-pill">{project.category}</span>
              <span className="ap-chip-pill">{project.themeCity}</span>
              <span className="ap-chip-pill">{project.stage}</span>
            </div>
            <h2 style={{ margin: '4px 0 0', fontSize: 22 }}>{project.title}</h2>
            <small style={{ color: 'var(--ap-muted)', fontSize: 12.5 }}>
              {project.locationNode} ({project.lat.toFixed(3)}°N, {project.lon.toFixed(3)}°E) · Target: {project.targetWindow}
            </small>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 22, color: 'var(--ap-teal-dark)', marginRight: 4 }}>{project.progressPct}%</strong>
            <button
              type="button"
              className="ap-chip-btn"
              onClick={() => {
                const shareUrl = `${window.location.origin}/amaravati?project=${encodeURIComponent(project.id)}`;
                navigator.clipboard?.writeText(shareUrl).catch(() => {});
                showToast?.(`Copied project deep link for ${project.title.split('(')[0].trim()}`);
              }}
            >
              Share Link
            </button>
            <button
              type="button"
              className="ap-chip-btn"
              onClick={() =>
                downloadInfographicPng({
                  filename: `amaravati-${project.id}.png`,
                  eyebrow: `AMARAVATI CAPITAL TRACKER · ${project.themeCity.toUpperCase()}`,
                  title: project.title,
                  subtitle: `${project.architect} · EPC: ${project.contractors}`,
                  metrics: [
                    { label: 'Completion', value: `${project.progressPct}% Built` },
                    { label: 'Execution Stage', value: project.stage },
                    { label: 'Target Window', value: project.targetWindow },
                    { label: 'Site / Span', value: project.dimensions.landOrSpan.slice(0, 26) },
                    { label: 'Done Highlight', value: project.doneItems[0]?.slice(0, 32) || 'Active' },
                    { label: 'Next Milestone', value: project.leftItems[0]?.slice(0, 32) || 'Handover' },
                  ],
                  footer: 'Live tracker at /amaravati · APCRDA & Wikimedia Grounded',
                })
              }
            >
              Export PNG ↓
            </button>
            <button type="button" className="ap-chip-btn" onClick={onPrev} title="Previous project">
              ‹ Prev
            </button>
            <button type="button" className="ap-chip-btn" onClick={onNext} title="Next project">
              Next ›
            </button>
            <button type="button" className="ap-chip-btn primary" onClick={onClose}>
              Close ✕
            </button>
          </div>
        </div>

        {/* Modal Tabs */}
        <div className="ap-tabs" style={{ marginBottom: 0 }}>
          <button type="button" className={`ap-tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
            Progress, Done vs Left &amp; Sub-Packages
          </button>
          <button type="button" className={`ap-tab-btn ${tab === 'designs' ? 'active' : ''}`} onClick={() => setTab('designs')}>
            Design Gallery &amp; Real Photos ({project.mediaGallery.length})
          </button>
          <button type="button" className={`ap-tab-btn ${tab === 'specs' ? 'active' : ''}`} onClick={() => setTab('specs')}>
            3D Blueprint Schematic &amp; Tech Specs
          </button>
        </div>

        {tab === 'overview' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {project.weeklyNote && (
              <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(15,118,110,0.1)', border: '1px solid rgba(15,118,110,0.3)', fontSize: 13 }}>
                <strong style={{ color: 'var(--ap-teal-dark)' }}>Live Admin Update ({project.updatedAt?.slice(0, 10) || 'Recent'}):</strong>{' '}
                {project.weeklyNote}
              </div>
            )}
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ap-ink-soft)', lineHeight: 1.6 }}>{project.summary}</p>

            {/* Sub-Package Engineering Breakdown */}
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--ap-bg)', border: '1px solid var(--ap-line)', display: 'grid', gap: 10 }}>
              <strong style={{ fontSize: 13 }}>Sub-Package Engineering Progress</strong>
              {project.subPackages.map((sp) => (
                <div key={sp.name} style={{ display: 'grid', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span>
                      <strong>{sp.name}</strong> · <span style={{ color: 'var(--ap-muted)' }}>{sp.note}</span>
                    </span>
                    <strong style={{ color: 'var(--ap-teal-dark)' }}>{sp.pct}%</strong>
                  </div>
                  <div style={{ height: 7, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                    <div style={{ width: `${sp.pct}%`, height: '100%', background: '#0f766e' }} />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, fontSize: 13 }}>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid rgba(16,185,129,0.28)', background: 'rgba(16,185,129,0.06)' }}>
                <strong style={{ color: '#047857' }}>Completed Milestones ✓</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'grid', gap: 5 }}>
                  {project.doneItems.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid rgba(217,119,6,0.28)', background: 'rgba(217,119,6,0.06)' }}>
                <strong style={{ color: '#b45309' }}>Remaining Work ○</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'grid', gap: 5 }}>
                  {project.leftItems.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>

            {projectNews.length > 0 && (
              <div style={{ padding: 12, borderRadius: 10, border: '1px solid var(--ap-line)', background: 'var(--ap-bg)' }}>
                <strong style={{ fontSize: 12.5 }}>Latest Tracked Headlines for this Site ({projectNews.length})</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5, display: 'grid', gap: 4 }}>
                  {projectNews.slice(0, 4).map((n) => (
                    <li key={n.id}>
                      <a href={n.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ap-teal-dark)', fontWeight: 600 }}>
                        {n.title} ↗
                      </a>{' '}
                      <span style={{ color: 'var(--ap-muted)' }}>({n.source})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {tab === 'designs' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)' }}>
              <strong>Architectural Design Concept ({project.architect}):</strong> {project.designVision}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              {project.mediaGallery.map((m) => (
                <div key={m.url + m.caption} style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--ap-line)', background: 'var(--ap-bg)' }}>
                  <div style={{ position: 'relative', height: 200 }}>
                    <APSmartImage src={m.url} alt={m.caption} aiConcept={m.aiConcept} />
                  </div>
                  <div style={{ padding: '10px 12px', display: 'grid', gap: 4, color: 'var(--ap-ink-soft)' }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, color: m.aiConcept ? '#b45309' : 'var(--ap-teal)' }}>{m.kind.toUpperCase()}</span>
                    <div style={{ fontSize: 12.5, lineHeight: 1.4, color: 'var(--ap-ink)' }}>{m.caption}</div>
                    <a href={m.pageUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11.5, color: 'var(--ap-teal)', fontWeight: 700 }}>
                      Inspect Source / Attribution ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 6 }}>
              {project.designGalleryLinks.map((lnk) => (
                <a key={lnk.url + lnk.label} href={lnk.url} target="_blank" rel="noopener noreferrer" className="ap-btn ap-btn-teal">
                  {lnk.label} ↗
                </a>
              ))}
            </div>
          </div>
        )}

        {tab === 'specs' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <StructuralBlueprintSvg kind={project.blueprintType} progressPct={project.progressPct} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, fontSize: 13 }}>
              {[
                ['Nodal Agency', project.agency],
                ['Architect / Designer', project.architect],
                ['EPC Contractor(s)', project.contractors],
                ['Financial Package', project.costLabel],
                ['Site / Span', project.dimensions.landOrSpan],
                ['Built-Up / Capacity', project.dimensions.builtUpOrCapacity],
                ['Floors / Structure', project.dimensions.floorsOrStructure],
                ['Funding Source', project.dimensions.fundingSource],
              ].map(([k, v]) => (
                <div key={String(k)} style={{ padding: 10, borderRadius: 10, border: '1px solid var(--ap-line)', background: 'var(--ap-bg)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ap-muted)', textTransform: 'uppercase' }}>{k}</div>
                  <div style={{ marginTop: 3, fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
