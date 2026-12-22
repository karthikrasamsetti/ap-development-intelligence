'use client';

import { useMemo, useState } from 'react';
import {
  AMARAVATI_PROJECTS,
  AMARAVATI_THEME_CITIES,
  type AmaravatiCategory,
  type AmaravatiProject,
  type AmaravatiThemeCity,
} from '../lib/apAmaravati';

const CAT_COLORS: Record<AmaravatiCategory, string> = {
  Government: '#0f766e',
  'Private & Institutional': '#6d28d9',
  'Other Main': '#b45309',
  'Civic & Heritage': '#047857',
};

// Web Mercator projection helpers for Esri World Imagery zoom 12 tile grid centered on Amaravati
const SAT_ZOOM = 12;
const TILE_COLS = [2961, 2962, 2963, 2964]; // Covers ~80.24°E .. 80.60°E
const TILE_ROWS = [1866, 1867, 1868];       // Covers ~16.64°N .. 16.38°N

function lonToTileX(lon: number, z: number) {
  return ((lon + 180) / 360) * Math.pow(2, z);
}

function latToTileY(lat: number, z: number) {
  const rad = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, z);
}

type Props = {
  selectedId?: string;
  onSelectProject?: (proj: AmaravatiProject) => void;
  activeCategory?: 'All' | AmaravatiCategory;
  projectsList?: AmaravatiProject[];
};

export default function AmaravatiMasterplanMap({
  selectedId,
  onSelectProject,
  activeCategory = 'All',
  projectsList = AMARAVATI_PROJECTS,
}: Props) {
  const [mapMode, setMapMode] = useState<'masterplan' | 'satellite'>('masterplan');
  const [showThemes, setShowThemes] = useState(true);
  const [showCorridors, setShowCorridors] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [focusedTheme, setFocusedTheme] = useState<AmaravatiThemeCity | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const visibleProjects = useMemo(() => {
    return projectsList.filter((p) => activeCategory === 'All' || p.category === activeCategory);
  }, [projectsList, activeCategory]);

  const activeProject = useMemo(() => {
    const id = hoveredId || selectedId || visibleProjects[0]?.id;
    return projectsList.find((p) => p.id === id) || projectsList[0];
  }, [hoveredId, selectedId, visibleProjects, projectsList]);

  const minTileX = TILE_COLS[0];
  const minTileY = TILE_ROWS[0];
  const totalCols = TILE_COLS.length;
  const totalRows = TILE_ROWS.length;

  return (
    <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="ap-eyebrow">217 SQ KM SEED CAPITAL · 29 POOLED VILLAGES · ESRI SATELLITE &amp; 9 THEME CITIES</span>
          <h3 style={{ margin: '4px 0 0', fontSize: 20 }}>Interactive Amaravati Masterplan &amp; Live Aerial Satellite Map</h3>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`ap-chip-btn ${mapMode === 'masterplan' ? 'primary' : ''}`}
            onClick={() => setMapMode('masterplan')}
          >
            Masterplan (9 Theme Cities)
          </button>
          <button
            type="button"
            className={`ap-chip-btn ${mapMode === 'satellite' ? 'primary' : ''}`}
            onClick={() => setMapMode('satellite')}
          >
            Esri Satellite Aerial (16.51°N)
          </button>
          {mapMode === 'masterplan' && (
            <>
              <button
                type="button"
                className={`ap-chip-btn ${showThemes ? 'primary' : ''}`}
                onClick={() => setShowThemes((v) => !v)}
              >
                {showThemes ? '✓ ' : ''}9 Theme Cities
              </button>
              <button
                type="button"
                className={`ap-chip-btn ${showCorridors ? 'primary' : ''}`}
                onClick={() => setShowCorridors((v) => !v)}
              >
                {showCorridors ? '✓ ' : ''}ORR &amp; Rail
              </button>
            </>
          )}
          <button
            type="button"
            className={`ap-chip-btn ${showLabels ? 'primary' : ''}`}
            onClick={() => setShowLabels((v) => !v)}
          >
            {showLabels ? '✓ ' : ''}Labels
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18, alignItems: 'start' }}>
        {/* Left Interactive Canvas: Either Masterplan SVG or Live Esri World Imagery Satellite Tiles */}
        <div
          style={{
            position: 'relative',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid var(--ap-line-strong)',
            background: '#0b1220',
          }}
        >
          {mapMode === 'satellite' ? (
            <div style={{ position: 'relative', width: '100%', aspectRatio: `${totalCols} / ${totalRows}`, background: '#0b1220' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${totalCols}, 1fr)`,
                  gridTemplateRows: `repeat(${totalRows}, 1fr)`,
                  width: '100%',
                  height: '100%',
                }}
              >
                {TILE_ROWS.flatMap((ty) =>
                  TILE_COLS.map((tx) => (
                    <img
                      key={`${tx}-${ty}`}
                      src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${SAT_ZOOM}/${ty}/${tx}`}
                      alt={`Amaravati Esri Satellite Tile ${tx},${ty}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ))
                )}
              </div>

              {/* Project Pins projected accurately over live Web Mercator Esri Satellite Tiles */}
              <svg
                viewBox={`0 0 ${totalCols * 256} ${totalRows * 256}`}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                aria-label="Amaravati project GPS coordinates over Esri World Imagery"
              >
                <rect x="8" y="8" width="335" height="24" rx="6" fill="rgba(11,18,32,0.82)" />
                <text x="18" y="24" fill="#99f6e4" fontSize="11.5" fontWeight="700">
                  ESRI WORLD IMAGERY · AMARAVATI (16.515°N, 80.515°E) · CLICK PIN
                </text>

                {visibleProjects.map((p) => {
                  const px = (lonToTileX(p.lon, SAT_ZOOM) - minTileX) * 256;
                  const py = (latToTileY(p.lat, SAT_ZOOM) - minTileY) * 256;
                  const col = CAT_COLORS[p.category];
                  const isSel = activeProject?.id === p.id;
                  return (
                    <g
                      key={`sat-${p.id}`}
                      transform={`translate(${px}, ${py})`}
                      onMouseEnter={() => setHoveredId(p.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => {
                        setFocusedTheme(null);
                        onSelectProject?.(p);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      {isSel && <circle r="18" fill="none" stroke="#fff" strokeWidth="2.5" />}
                      <circle r="10" fill="#0b1220" stroke={col} strokeWidth="3.5" />
                      <circle r="4" fill="#fff" />
                      {showLabels && (
                        <g transform="translate(13, 4)">
                          <rect
                            x="-2"
                            y="-11"
                            width={Math.min(165, p.title.split('(')[0].trim().length * 6.2 + 34)}
                            height="16"
                            rx="4"
                            fill="rgba(11, 18, 32, 0.88)"
                            stroke="rgba(255,255,255,0.22)"
                          />
                          <text x="4" y="1" fill="#f8fafc" fontSize="10" fontWeight="700">
                            {p.title.split('(')[0].trim().slice(0, 20)} · {p.progressPct}%
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <svg
              viewBox="0 0 900 540"
              role="img"
              aria-label="Amaravati Capital Region interactive masterplan map showing Krishna river, 9 theme cities, ORR, railway line, and project pins"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            >
              <defs>
                <pattern id="amv-grid" width="45" height="45" patternUnits="userSpaceOnUse">
                  <path d="M 45 0 L 0 0 0 45" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
                </pattern>
                <linearGradient id="krishna-flow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              <rect width="900" height="540" fill="url(#amv-grid)" />

              {showCorridors && (
                <g>
                  <ellipse cx="455" cy="275" rx="390" ry="225" fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="10 7" opacity="0.72" />
                  <text x="145" y="102" fill="#fbbf24" fontSize="11" fontWeight="700">
                    195 km 6-Lane Amaravati Outer Ring Road (ORR)
                  </text>
                </g>
              )}

              <path
                d="M 185 170 Q 340 130 480 155 T 690 190 L 710 375 Q 520 425 250 385 Z"
                fill="rgba(15, 118, 110, 0.12)"
                stroke="rgba(94, 234, 212, 0.45)"
                strokeWidth="2"
              />

              <path
                d="M 20 205 Q 150 185 265 130 T 520 112 T 755 155 T 890 140"
                fill="none"
                stroke="url(#krishna-flow)"
                strokeWidth="28"
                strokeLinecap="round"
              />
              <text x="275" y="95" fill="#7dd3fc" fontSize="13" fontWeight="800" letterSpacing="2">
                KRISHNA RIVER · WATERFRONT CORRIDOR
              </text>

              {showCorridors && (
                <g>
                  <path d="M 225 395 Q 380 315 560 270 T 700 185" fill="none" stroke="#38bdf8" strokeWidth="3.5" opacity="0.6" />
                  <text x="580" y="255" fill="#7dd3fc" fontSize="10" fontWeight="700">
                    Kondaveeti Vagu Flood Grid (69 Bridges)
                  </text>

                  <rect x="405" y="160" width="90" height="95" rx="14" fill="rgba(16, 185, 129, 0.16)" stroke="#34d399" strokeWidth="1.5" />
                  <line x1="450" y1="135" x2="450" y2="390" stroke="#5eead4" strokeWidth="3.5" opacity="0.85" />
                  <line x1="250" y1="278" x2="680" y2="278" stroke="#94a3b8" strokeWidth="2.5" opacity="0.7" />
                  <line x1="340" y1="175" x2="340" y2="390" stroke="#94a3b8" strokeWidth="1.8" opacity="0.5" />
                  <line x1="560" y1="175" x2="560" y2="390" stroke="#94a3b8" strokeWidth="1.8" opacity="0.5" />

                  <path d="M 110 85 L 245 190 L 395 365 L 610 470" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.75" />
                  <text x="115" y="76" fill="#cbd5e1" fontSize="10" fontWeight="700">
                    57 km Amaravati Rail Line (Erupalem–Nambur)
                  </text>

                  <text x="695" y="102" fill="#94a3b8" fontSize="11" fontWeight="700">← Vijayawada / NTR</text>
                  <text x="640" y="452" fill="#94a3b8" fontSize="11" fontWeight="700">Mangalagiri / NH-16 →</text>
                  <text x="80" y="445" fill="#94a3b8" fontSize="11" fontWeight="700">← Amaravathi Stupa / Guntur</text>
                </g>
              )}

              {showThemes &&
                AMARAVATI_THEME_CITIES.map((tc) => {
                  const cx = (tc.xPct / 100) * 900;
                  const cy = (tc.yPct / 100) * 540;
                  const isFocused = focusedTheme?.id === tc.id;
                  return (
                    <g key={tc.id} onClick={() => setFocusedTheme(isFocused ? null : tc)} style={{ cursor: 'pointer' }}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isFocused ? 46 : 38}
                        fill={tc.color}
                        fillOpacity={isFocused ? 0.28 : 0.14}
                        stroke={tc.color}
                        strokeWidth={isFocused ? 2.5 : 1.2}
                        strokeDasharray="4 3"
                      />
                      <text x={cx} y={cy - 22} textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="800" style={{ textShadow: '0 1px 4px #000' }}>
                        {tc.name}
                      </text>
                    </g>
                  );
                })}

              {visibleProjects.map((p) => {
                const px = (p.xPct / 100) * 900;
                const py = (p.yPct / 100) * 540;
                const color = CAT_COLORS[p.category];
                const isSelected = activeProject?.id === p.id;
                return (
                  <g
                    key={p.id}
                    transform={`translate(${px}, ${py})`}
                    onMouseEnter={() => setHoveredId(p.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => {
                      setFocusedTheme(null);
                      onSelectProject?.(p);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {isSelected && (
                      <circle r="16" fill="none" stroke="#fff" strokeWidth="2" opacity="0.9">
                        <animate attributeName="r" values="12;19;12" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle r="9" fill="#0b1220" stroke={color} strokeWidth="3" />
                    <circle r="3.5" fill={color} />
                    {showLabels && (
                      <g transform="translate(12, 4)">
                        <rect
                          x="-2"
                          y="-10"
                          width={Math.min(138, p.title.split('(')[0].trim().length * 5.6 + 26)}
                          height="15"
                          rx="4"
                          fill="rgba(11, 18, 32, 0.85)"
                          stroke="rgba(255,255,255,0.12)"
                        />
                        <text x="3" y="1" fill="#e2e8f0" fontSize="9.2" fontWeight="700">
                          {p.title.split('(')[0].trim().slice(0, 20)} · {p.progressPct}%
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Map Legend */}
          <div
            style={{
              display: 'flex',
              gap: 14,
              flexWrap: 'wrap',
              padding: '10px 14px',
              background: 'var(--ap-surface)',
              borderTop: '1px solid var(--ap-line)',
              fontSize: 11.5,
              color: 'var(--ap-ink-soft)',
            }}
          >
            {(Object.entries(CAT_COLORS) as Array<[AmaravatiCategory, string]>).map(([cat, col]) => (
              <span key={cat} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: col, display: 'inline-block' }} />
                {cat}
              </span>
            ))}
          </div>
        </div>

        {/* Right Side Inspector */}
        <div style={{ display: 'grid', gap: 12 }}>
          {focusedTheme ? (
            <div style={{ padding: 16, borderRadius: 12, border: `1px solid ${focusedTheme.color}`, background: 'var(--ap-bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: focusedTheme.color }}>THEME CITY · {focusedTheme.teluguRole.toUpperCase()}</span>
                <button type="button" className="ap-chip-btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => setFocusedTheme(null)}>
                  Back to Pin
                </button>
              </div>
              <h4 style={{ margin: '6px 0', fontSize: 18 }}>{focusedTheme.name}</h4>
              <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{focusedTheme.focus}</p>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Key Anchor Works:</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {focusedTheme.anchorProjects.map((a) => (
                  <span key={a} className="ap-chip-pill">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            activeProject && (
              <div style={{ padding: 16, borderRadius: 12, border: '1px solid var(--ap-line)', background: 'var(--ap-bg)', display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: 6,
                      background: `${CAT_COLORS[activeProject.category]}22`,
                      color: CAT_COLORS[activeProject.category],
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {activeProject.category} · {activeProject.themeCity}
                  </span>
                  <strong style={{ fontSize: 18, color: 'var(--ap-teal-dark)' }}>{activeProject.progressPct}%</strong>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: 17 }}>{activeProject.title}</h4>
                  <small style={{ color: 'var(--ap-muted)' }}>
                    {activeProject.locationNode} ({activeProject.lat.toFixed(3)}°N, {activeProject.lon.toFixed(3)}°E) · {activeProject.targetWindow}
                  </small>
                </div>

                <div style={{ height: 8, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
                  <div style={{ width: `${activeProject.progressPct}%`, height: '100%', background: CAT_COLORS[activeProject.category] }} />
                </div>

                <p style={{ margin: 0, fontSize: 12.8, color: 'var(--ap-ink-soft)', lineHeight: 1.5 }}>{activeProject.summary}</p>

                <div style={{ fontSize: 12 }}>
                  <strong style={{ color: '#047857' }}>Done:</strong>
                  <ul style={{ margin: '4px 0 8px', paddingLeft: 18, color: 'var(--ap-ink-soft)' }}>
                    {activeProject.doneItems.slice(0, 2).map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <strong style={{ color: '#b45309' }}>Remaining:</strong>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: 'var(--ap-ink-soft)' }}>
                    {activeProject.leftItems.slice(0, 2).map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 6, borderTop: '1px solid var(--ap-line)' }}>
                  <button type="button" onClick={() => onSelectProject?.(activeProject)} className="ap-chip-btn primary" style={{ fontSize: 11.5 }}>
                    Open Full Blueprint &amp; Gallery →
                  </button>
                  <a href={activeProject.officialRefUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, fontWeight: 700 }}>
                    {activeProject.officialRefLabel} ↗
                  </a>
                </div>
              </div>
            )
          )}

          <div style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)', background: 'var(--ap-surface)' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--ap-muted)', marginBottom: 8 }}>
              9 THEME CITIES (NAVARATNAS):
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {AMARAVATI_THEME_CITIES.map((tc) => (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => {
                    setMapMode('masterplan');
                    setFocusedTheme(tc);
                  }}
                  className="ap-chip-btn"
                  style={{ padding: '4px 9px', fontSize: 11, borderColor: focusedTheme?.id === tc.id ? tc.color : undefined }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: tc.color, display: 'inline-block', marginRight: 5 }} />
                  {tc.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
