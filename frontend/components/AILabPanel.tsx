'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import AiAccessGateBanner from './AiAccessGateBanner';
import AudioBriefButton from './AudioBriefButton';
import { useDistrictFilter } from './DistrictContext';
import { aiRequestHeaders } from '../lib/aiClientAuth';
import { AP_QUIZ_QUESTIONS } from '../lib/apQuiz';

type SavedScenario = {
  id: string;
  label: string;
  aiCapexB: number;
  greenGw: number;
  portScale: number;
  irrigationPct: number;
  gsdp2047: number;
};

type LabTab = 'simulator' | 'council' | 'quiz' | 'radar';

const RADAR_AXES = [
  { key: 'it', label: 'IT / AI & Talent', benchmark: 76 },
  { key: 'ports', label: 'Ports & Logistics', benchmark: 80 },
  { key: 'energy', label: 'Green Energy', benchmark: 84 },
  { key: 'agri', label: 'Agri & Water Grid', benchmark: 78 },
  { key: 'tourism', label: 'APTDC Heritage', benchmark: 72 },
  { key: 'civic', label: 'Urban & Rail Infra', benchmark: 74 },
] as const;

type RadarKey = (typeof RADAR_AXES)[number]['key'];

type CouncilResponse = {
  topic: string;
  district: string;
  engine: string;
  perspectives: Array<{ agent: string; stance: string; argument: string }>;
  verdict: string;
};

const COUNCIL_PRESETS = [
  'Should AP prioritize Green Hydrogen exports in Anakapalli or Semiconductor fabs near Bhogapuram?',
  'How to balance Amaravati Capital Phase-1 construction with Rayalaseema water & industrial growth?',
  'Maximizing Google $15B Vizag AI Hub & Amaravati Quantum Valley jobs for local AP university graduates',
];

export default function AILabPanel({ initialTab = 'simulator' }: { initialTab?: LabTab }) {
  const { selectedDistrict, showToast } = useDistrictFilter();
  const [tab, setTab] = useState<LabTab>(initialTab);

  const [aiCapexB, setAiCapexB] = useState(18);
  const [greenGw, setGreenGw] = useState(49);
  const [portScale, setPortScale] = useState(2.2);
  const [irrigationPct, setIrrigationPct] = useState(80);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const sim = useMemo(() => {
    const base2025 = 0.21;
    const annualGrowth =
      10.5 + (aiCapexB / 30) * 2.1 + (greenGw / 60) * 1.5 + (portScale / 3.5) * 1.4 + (irrigationPct / 100) * 1.0;
    const years = [2025, 2030, 2035, 2040, 2047];
    const curve = years.map((yr) => {
      const n = yr - 2025;
      const gsdp = +(base2025 * Math.pow(1 + annualGrowth / 100, n)).toFixed(2);
      return { yr, gsdp };
    });
    const gsdp2047 = curve[curve.length - 1].gsdp;
    const jobsLakh = Math.round(aiCapexB * 0.45 + greenGw * 0.38 + portScale * 6.5 + irrigationPct * 0.18);
    const cleanShare = Math.min(95, Math.round(28 + (greenGw / 60) * 58));
    return { annualGrowth: +annualGrowth.toFixed(1), curve, gsdp2047, jobsLakh, cleanShare };
  }, [aiCapexB, greenGw, portScale, irrigationPct]);

  const maxGsdp = Math.max(2.6, sim.gsdp2047);
  const svgPoints = sim.curve
    .map((pt, idx) => {
      const x = 40 + idx * 115;
      const y = 175 - (pt.gsdp / maxGsdp) * 140;
      return `${x},${y.toFixed(1)}`;
    })
    .join(' ');

  const [topic, setTopic] = useState(COUNCIL_PRESETS[0]);
  const [councilBusy, setCouncilBusy] = useState(false);
  const [councilErr, setCouncilErr] = useState('');
  const [councilRes, setCouncilRes] = useState<CouncilResponse | null>(null);
  const [revealCount, setRevealCount] = useState(4);

  useEffect(() => {
    if (!councilRes || revealCount > councilRes.perspectives.length) return;
    const t = setTimeout(() => setRevealCount((c) => c + 1), 360);
    return () => clearTimeout(t);
  }, [councilRes, revealCount]);

  async function runCouncil(text: string) {
    if (text.trim().length < 5) return;
    setCouncilBusy(true);
    setCouncilErr('');
    try {
      const r = await fetch('/api/ai-council', {
        method: 'POST',
        headers: aiRequestHeaders(),
        body: JSON.stringify({ topic: text.trim(), district: selectedDistrict || undefined }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Council request failed');
      setRevealCount(1);
      setCouncilRes(data);
    } catch (e) {
      setCouncilErr(e instanceof Error ? e.message : 'Unable to reach AI Council');
    } finally {
      setCouncilBusy(false);
    }
  }

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answeredCount = Object.keys(answers).length;
  const score = AP_QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.answerIndex).length;

  const [radarScores, setRadarScores] = useState<Record<RadarKey, number>>({
    it: 85,
    ports: 88,
    energy: 91,
    agri: 76,
    tourism: 82,
    civic: 79,
  });

  const radarComposite = Math.round(Object.values(radarScores).reduce((s, n) => s + n, 0) / RADAR_AXES.length);

  function radarPolygonPoints(values: number[]) {
    const cx = 160;
    const cy = 150;
    const radius = 108;
    return values
      .map((val, i) => {
        const angle = (Math.PI * 2 * i) / values.length - Math.PI / 2;
        const r = (Math.max(10, Math.min(100, val)) / 100) * radius;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="ap-tabs" style={{ marginBottom: 0 }}>
        <button type="button" className={`ap-tab-btn ${tab === 'simulator' ? 'active' : ''}`} onClick={() => setTab('simulator')}>
          2047 What-If Simulator
        </button>
        <button type="button" className={`ap-tab-btn ${tab === 'council' ? 'active' : ''}`} onClick={() => setTab('council')}>
          4-Agent Policy Council
        </button>
        <button type="button" className={`ap-tab-btn ${tab === 'radar' ? 'active' : ''}`} onClick={() => setTab('radar')}>
          Sector Radar ({radarComposite}/100)
        </button>
        <button type="button" className={`ap-tab-btn ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
          AP Knowledge Quiz ({score}/{AP_QUIZ_QUESTIONS.length})
        </button>
      </div>

      {tab === 'simulator' && (
        <section style={{ display: 'grid', gap: 18 }}>
          <div className="ap-kpi-strip" style={{ marginBottom: 0 }}>
            <div className="ap-kpi-card highlight">
              <div className="ap-kpi-label">Simulated 2047 GSDP</div>
              <div className="ap-kpi-value">${sim.gsdp2047} Trillion</div>
              <div className="ap-kpi-sub">Target: $2.4T · CAGR {sim.annualGrowth}%</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Projected New Jobs</div>
              <div className="ap-kpi-value">{sim.jobsLakh} Lakh+</div>
              <div className="ap-kpi-sub">Across 28 AP districts</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Clean Energy Share</div>
              <div className="ap-kpi-value">{sim.cleanShare}%</div>
              <div className="ap-kpi-sub">{greenGw} GW Solar, Wind, Hydro &amp; H₂</div>
            </div>
            <div className="ap-kpi-card">
              <div className="ap-kpi-label">Scenario Focus</div>
              <div className="ap-kpi-value" style={{ fontSize: 18 }}>{selectedDistrict || 'All 28 Districts'}</div>
              <div className="ap-kpi-sub">Illustrative what-if model</div>
            </div>
          </div>

          <div className="ap-grid-2">
            <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
              <span className="ap-card-meta">ADJUST GROWTH LEVERS</span>
              <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>AI, Quantum &amp; Deep-Tech Capex</strong>
                  <span>${aiCapexB}B</span>
                </div>
                <input type="range" min={5} max={35} step={1} value={aiCapexB} onChange={(e) => setAiCapexB(Number(e.target.value))} />
              </label>

              <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Green Hydrogen &amp; Renewable Corridor</strong>
                  <span>{greenGw} GW</span>
                </div>
                <input type="range" min={15} max={75} step={1} value={greenGw} onChange={(e) => setGreenGw(Number(e.target.value))} />
              </label>

              <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Coastal Ports &amp; Export Multiplier</strong>
                  <span>{portScale.toFixed(1)}×</span>
                </div>
                <input type="range" min={1} max={3.5} step={0.1} value={portScale} onChange={(e) => setPortScale(Number(e.target.value))} />
              </label>

              <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Polavaram &amp; Veligonda Grid Completion</strong>
                  <span>{irrigationPct}%</span>
                </div>
                <input type="range" min={40} max={100} step={5} value={irrigationPct} onChange={(e) => setIrrigationPct(Number(e.target.value))} />
              </label>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ap-btn ap-btn-teal"
                  onClick={() => {
                    const q = `Evaluating a ${sim.annualGrowth}% AP growth path reaching $${sim.gsdp2047}T by 2047 with $${aiCapexB}B AI/Quantum capex and ${greenGw} GW clean power`;
                    setTopic(q);
                    setTab('council');
                    runCouncil(q);
                  }}
                >
                  Debate Scenario in Council →
                </button>
                <button
                  type="button"
                  className="ap-btn"
                  onClick={() => {
                    const item: SavedScenario = {
                      id: `${Date.now()}`,
                      label: `${selectedDistrict || 'AP'} · $${sim.gsdp2047}T`,
                      aiCapexB,
                      greenGw,
                      portScale,
                      irrigationPct,
                      gsdp2047: sim.gsdp2047,
                    };
                    setSavedScenarios((prev) => [item, ...prev].slice(0, 4));
                    showToast(`Pinned scenario: ${item.label}`);
                  }}
                >
                  + Pin Snapshot ({savedScenarios.length}/4)
                </button>
                <button
                  type="button"
                  className="ap-btn"
                  onClick={() => {
                    const u = new URL(window.location.href);
                    u.searchParams.set('tab', 'simulator');
                    navigator.clipboard?.writeText(u.toString());
                    setCopiedUrl(true);
                    setTimeout(() => setCopiedUrl(false), 1800);
                  }}
                >
                  {copiedUrl ? 'Copied' : 'Copy Link'}
                </button>
              </div>
              {savedScenarios.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {savedScenarios.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className="ap-chip-btn"
                      onClick={() => {
                        setAiCapexB(sc.aiCapexB);
                        setGreenGw(sc.greenGw);
                        setPortScale(sc.portScale);
                        setIrrigationPct(sc.irrigationPct);
                      }}
                    >
                      Load {sc.label} ({sc.greenGw} GW)
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ap-card" style={{ padding: 22 }}>
              <span className="ap-card-meta">2025 → 2047 TRAJECTORY ($ TRILLION GSDP)</span>
              <h3 style={{ margin: '6px 0 12px' }}>Projected Economy Curve</h3>
              <svg viewBox="0 0 540 210" style={{ width: '100%', height: 'auto', background: '#0b1220', borderRadius: 12 }}>
                <line x1="40" y1="35" x2="500" y2="35" stroke="rgba(255,255,255,0.14)" strokeDasharray="4 4" />
                <text x="45" y="30" fill="#94a3b8" fontSize="10">$2.4T Target Line</text>
                <polyline points={svgPoints} fill="none" stroke="#14b8a6" strokeWidth="3.5" strokeLinecap="round" />
                {sim.curve.map((pt, idx) => {
                  const x = 40 + idx * 115;
                  const y = 175 - (pt.gsdp / maxGsdp) * 140;
                  return (
                    <g key={pt.yr}>
                      <circle cx={x} cy={y} r="5.5" fill="#5eead4" stroke="#0b1220" strokeWidth="2" />
                      <text x={x} y={y - 10} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                        ${pt.gsdp}T
                      </text>
                      <text x={x} y="196" textAnchor="middle" fill="#94a3b8" fontSize="11">
                        {pt.yr}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </section>
      )}

      {tab === 'council' && (
        <section className="ap-agent-panel">
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            4-NODE POLICY COUNCIL (ECONOMIST · SUSTAINABILITY · CITIZEN · MODERATOR)
          </span>
          <h2 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 26, margin: '8px 0' }}>
            Andhra Pradesh AI Policy Council
          </h2>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              runCouncil(topic);
            }}
            className="ap-agent-form"
          >
            <input
              aria-label="Policy or strategy topic for AI Council"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              minLength={5}
              maxLength={400}
            />
            <button type="submit" disabled={councilBusy || topic.trim().length < 5}>
              {councilBusy ? 'Debating…' : 'Convene Council'}
            </button>
          </form>

          <div className="ap-agent-chips">
            {COUNCIL_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setTopic(p);
                  runCouncil(p);
                }}
              >
                {p}
              </button>
            ))}
          </div>

          {councilErr && (
            <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
              <p role="alert" style={{ color: '#fca5a5', margin: 0 }}>{councilErr}</p>
              <AiAccessGateBanner errorMessage={councilErr} onUnlocked={() => { setCouncilErr(''); runCouncil(topic); }} />
            </div>
          )}

          {councilRes && (
            <div style={{ marginTop: 20, display: 'grid', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ color: '#5eead4', fontSize: 12 }}>
                  COUNCIL TRANSCRIPT ({councilRes.engine}) · SCOPE: {councilRes.district}
                </strong>
                <AudioBriefButton
                  label="Listen Verdict"
                  text={`${councilRes.perspectives.map((p) => `${p.agent}: ${p.argument}`).join(' ')} ${councilRes.verdict}`}
                />
              </div>

              <div className="ap-trace-strip">
                {councilRes.perspectives.slice(0, revealCount).map((p) => (
                  <div className="ap-trace-node" key={p.agent} style={{ padding: 16 }}>
                    <strong style={{ fontSize: 14 }}>{p.agent}</strong>
                    <div style={{ color: '#7dd3fc', fontSize: 11, marginBottom: 8 }}>{p.stance}</div>
                    <div style={{ color: '#e2e8f0', lineHeight: 1.55, fontSize: 13 }}>{p.argument}</div>
                  </div>
                ))}
              </div>

              {revealCount > councilRes.perspectives.length && (
                <div className="ap-synthesis-box" style={{ marginBottom: 0 }}>
                  <strong style={{ color: '#5eead4', display: 'block', marginBottom: 6 }}>
                    Moderator Consensus
                  </strong>
                  {councilRes.verdict}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {tab === 'quiz' && (
        <section style={{ display: 'grid', gap: 16 }}>
          <div className="ap-card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="ap-card-meta">INTERACTIVE APPSC / EXPLORER CHALLENGE</span>
              <h3 style={{ margin: '4px 0 0' }}>Score: {score} / {AP_QUIZ_QUESTIONS.length} ({answeredCount} answered)</h3>
            </div>
            <button type="button" className="ap-btn" onClick={() => setAnswers({})}>
              Reset Quiz ↺
            </button>
          </div>
          <div className="ap-grid-2">
            {AP_QUIZ_QUESTIONS.map((q, idx) => {
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              return (
                <article key={q.id} className="ap-card" style={{ padding: 20 }}>
                  <span className="ap-card-meta">Q{idx + 1} · {q.category}</span>
                  <h3 style={{ margin: '8px 0 12px', fontSize: 16.5 }}>{q.question}</h3>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.answerIndex;
                      const isPicked = picked === optIdx;
                      let bg = 'transparent';
                      let border = 'var(--ap-line-strong)';
                      if (isAnswered) {
                        if (isCorrect) {
                          bg = 'rgba(16, 185, 129, 0.14)';
                          border = '#10b981';
                        } else if (isPicked) {
                          bg = 'rgba(239, 68, 68, 0.14)';
                          border = '#ef4444';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          style={{
                            textAlign: 'left',
                            padding: '9px 12px',
                            borderRadius: 8,
                            border: `1px solid ${border}`,
                            background: bg,
                            color: 'var(--ap-ink)',
                            fontSize: 13,
                            fontWeight: isPicked || (isAnswered && isCorrect) ? 700 : 500,
                            cursor: 'pointer',
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p style={{ margin: '10px 0 0', fontSize: 12.5, color: 'var(--ap-teal-dark)', lineHeight: 1.5 }}>
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'radar' && (
        <section className="ap-grid-2">
          <div className="ap-card" style={{ padding: 22, background: '#0b1220', color: '#f8fafc' }}>
            <span className="ap-eyebrow" style={{ color: '#5eead4' }}>6-AXIS CAPABILITY RADAR</span>
            <h3 style={{ margin: '6px 0 10px', color: '#fff' }}>{selectedDistrict || 'AP Corridor'} ({radarComposite}/100)</h3>
            <svg viewBox="0 0 320 300" style={{ width: '100%', maxWidth: 360, height: 'auto', display: 'block', margin: '0 auto' }}>
              {[25, 50, 75, 100].map((ring) => (
                <polygon key={ring} points={radarPolygonPoints(RADAR_AXES.map(() => ring))} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
              ))}
              {RADAR_AXES.map((ax, i) => {
                const angle = (Math.PI * 2 * i) / RADAR_AXES.length - Math.PI / 2;
                const x2 = 160 + 108 * Math.cos(angle);
                const y2 = 150 + 108 * Math.sin(angle);
                const lx = 160 + 128 * Math.cos(angle);
                const ly = 150 + 128 * Math.sin(angle);
                return (
                  <g key={ax.key}>
                    <line x1={160} y1={150} x2={x2} y2={y2} stroke="rgba(148,163,184,0.25)" />
                    <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700">
                      {ax.label}
                    </text>
                  </g>
                );
              })}
              <polygon points={radarPolygonPoints(RADAR_AXES.map((a) => a.benchmark))} fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.5" />
              <polygon points={radarPolygonPoints(RADAR_AXES.map((a) => radarScores[a.key]))} fill="rgba(45,212,191,0.28)" stroke="#14b8a6" strokeWidth="2.5" />
            </svg>
          </div>

          <div className="ap-card" style={{ padding: 22, display: 'grid', gap: 14, alignContent: 'start' }}>
            <span className="ap-card-meta">TUNE CAPABILITY PILLARS FOR {selectedDistrict || 'AP'}</span>
            {RADAR_AXES.map((ax) => (
              <label key={ax.key} style={{ display: 'grid', gap: 5, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{ax.label}</strong>
                  <span>{radarScores[ax.key]}/100 (Target {ax.benchmark})</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={100}
                  step={1}
                  value={radarScores[ax.key]}
                  onChange={(e) => setRadarScores((prev) => ({ ...prev, [ax.key]: Number(e.target.value) }))}
                />
              </label>
            ))}
            <button
              type="button"
              className="ap-btn ap-btn-teal"
              onClick={() => {
                const weakest = [...RADAR_AXES].sort((a, b) => radarScores[a.key] - radarScores[b.key])[0];
                const q = `How can ${selectedDistrict || 'Andhra Pradesh'} close the ${weakest.label} gap (${radarScores[weakest.key]}/100)?`;
                setTopic(q);
                setTab('council');
                runCouncil(q);
              }}
            >
              Debate Weakest Pillar in Council →
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
