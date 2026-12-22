'use client';

import { useMemo, useState } from 'react';
import { AMARAVATI_PROJECTS, type AmaravatiProject } from '../lib/apAmaravati';

const LANDMARK_IDS = [
  'amv-assembly',
  'amv-secretariat-towers',
  'amv-high-court',
  'amv-quantum-valley',
  'amv-mla-quarters',
  'amv-ais-quarters',
  'amv-happy-nest',
  'amv-vit-ap',
  'amv-srm-ap',
  'amv-aiims-mangalagiri',
  'amv-iconic-bridges',
  'amv-kondaveeti-flood',
];

const COLORS: Record<string, string> = {
  Government: '#0f766e',
  'Private & Institutional': '#6d28d9',
  'Other Main': '#b45309',
  'Civic & Heritage': '#047857',
};

export default function Amaravati3DDiagram({
  onSelect,
  projectsList = AMARAVATI_PROJECTS,
}: {
  onSelect?: (p: AmaravatiProject) => void;
  projectsList?: AmaravatiProject[];
}) {
  const [yawDeg, setYawDeg] = useState(-22);
  const [tilt, setTilt] = useState(0.55);
  const [activeId, setActiveId] = useState('amv-assembly');

  const items = useMemo(() => {
    const yaw = (yawDeg * Math.PI) / 180;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    return projectsList
      .filter((p) => LANDMARK_IDS.includes(p.id))
      .map((p) => {
        const nx = (p.xPct - 50) * 5.2;
        const ny = (p.yPct - 46) * 4.8;
        const rx = nx * cosY - ny * sinY;
        const ry = (nx * sinY + ny * cosY) * tilt;
        const sx = 370 + rx;
        const sy = 250 + ry;
        const fullH = Math.round(36 + p.heightScore * 1.1);
        const builtH = Math.max(10, Math.round((fullH * p.progressPct) / 100));
        return { p, sx, sy, fullH, builtH };
      })
      .sort((a, b) => a.sy - b.sy);
  }, [yawDeg, tilt, projectsList]);

  const active = projectsList.find((x) => x.id === activeId) || projectsList[0];

  return (
    <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="ap-eyebrow">INTERACTIVE 3D ISOMETRIC CAPITAL DIAGRAM</span>
          <h3 style={{ margin: '4px 0 0', fontSize: 19 }}>
            3D Amaravati Skyline: Built Progress (Solid) vs. Planned Height (Wireframe)
          </h3>
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', fontSize: 12 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            Rotate:
            <input type="range" min={-55} max={55} value={yawDeg} onChange={(e) => setYawDeg(Number(e.target.value))} />
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            Tilt:
            <input
              type="range"
              min={35}
              max={80}
              value={Math.round(tilt * 100)}
              onChange={(e) => setTilt(Number(e.target.value) / 100)}
            />
          </label>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16, alignItems: 'center' }}>
        <div style={{ borderRadius: 16, overflow: 'hidden', background: '#07141f', border: '1px solid rgba(94,234,212,0.2)' }}>
          <svg viewBox="0 0 740 430" role="img" aria-label="3D isometric diagram of Amaravati landmark projects showing percentage built versus full design height" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Perspective ground grid */}
            <ellipse cx="370" cy="255" rx="310" ry={145 * tilt + 25} fill="rgba(13,148,136,0.08)" stroke="rgba(94,234,212,0.25)" strokeDasharray="6 6" />
            <text x="24" y="30" fill="#5eead4" fontSize="11" fontWeight="700">
              SOLID BAR = % BUILT · DASHED WIREFRAME = REMAINING TARGET · CLICK ANY TOWER
            </text>

            {items.map(({ p, sx, sy, fullH, builtH }) => {
              const col = COLORS[p.category] || '#0d9488';
              const isActive = activeId === p.id;
              const w = 13;
              const d = 7;
              return (
                <g
                  key={p.id}
                  onClick={() => {
                    setActiveId(p.id);
                    onSelect?.(p);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Full planned wireframe ghost prism */}
                  <polygon
                    points={`${sx - w},${sy - fullH} ${sx},${sy - fullH - d} ${sx + w},${sy - fullH} ${sx + w},${sy} ${sx},${sy + d} ${sx - w},${sy}`}
                    fill="rgba(255,255,255,0.03)"
                    stroke={isActive ? '#fff' : 'rgba(203,213,225,0.35)'}
                    strokeWidth={isActive ? 1.6 : 1}
                    strokeDasharray="3 2"
                  />

                  {/* Solid built extrusion: left face, right face, top diamond */}
                  <polygon
                    points={`${sx - w},${sy} ${sx},${sy + d} ${sx},${sy + d - builtH} ${sx - w},${sy - builtH}`}
                    fill={col}
                    fillOpacity="0.82"
                  />
                  <polygon
                    points={`${sx},${sy + d} ${sx + w},${sy} ${sx + w},${sy - builtH} ${sx},${sy + d - builtH}`}
                    fill={col}
                    fillOpacity="0.56"
                  />
                  <polygon
                    points={`${sx - w},${sy - builtH} ${sx},${sy - d - builtH} ${sx + w},${sy - builtH} ${sx},${sy + d - builtH}`}
                    fill="#f8fafc"
                    fillOpacity={isActive ? 0.9 : 0.45}
                  />

                  <text x={sx} y={sy - fullH - 12} textAnchor="middle" fill={isActive ? '#fbbf24' : '#e2e8f0'} fontSize="9.5" fontWeight="800">
                    {p.title.split('(')[0].trim().slice(0, 14)} ({p.progressPct}%)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--ap-bg)', border: '1px solid var(--ap-line)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ap-card-meta">{active.category} · {active.themeCity}</span>
              <strong style={{ fontSize: 20, color: 'var(--ap-teal-dark)' }}>{active.progressPct}% Built</strong>
            </div>
            <h4 style={{ margin: '6px 0' }}>{active.title}</h4>
            <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--ap-ink-soft)' }}>
              <strong>Design Concept:</strong> {active.designVision}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
              <div style={{ padding: 8, borderRadius: 8, background: 'rgba(16, 185, 129, 0.08)' }}>
                <strong style={{ color: '#10b981' }}>Completed ({active.progressPct}%)</strong>
                <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{active.doneItems[0]}</div>
              </div>
              <div style={{ padding: 8, borderRadius: 8, background: 'rgba(245, 158, 11, 0.08)' }}>
                <strong style={{ color: '#d97706' }}>Remaining ({100 - active.progressPct}%)</strong>
                <div style={{ marginTop: 4, color: 'var(--ap-ink-soft)' }}>{active.leftItems[0]}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {items.map(({ p }) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                className={`ap-chip-btn ${activeId === p.id ? 'primary' : ''}`}
                style={{ padding: '4px 9px', fontSize: 11 }}
              >
                {p.title.split('(')[0].trim().slice(0, 18)} · {p.progressPct}%
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
