'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import AiAccessGateBanner from './AiAccessGateBanner';
import AudioBriefButton from './AudioBriefButton';
import { useDistrictFilter } from './DistrictContext';
import { aiRequestHeaders } from '../lib/aiClientAuth';
import { safeExternal } from '../lib/liveFeed';

type SpeechWin = Window & {
  SpeechRecognition?: new () => {
    lang: string;
    interimResults: boolean;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
    start: () => void;
  };
  webkitSpeechRecognition?: SpeechWin['SpeechRecognition'];
};

type AgentStep = {
  agent: string;
  role: string;
  status: string;
  finding: string;
  latencyMs: number;
};

type AgentCard = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  detail: string;
  provenance: string;
  url?: string;
};

type AgentResponse = {
  query: string;
  engine: string;
  synthesis: string;
  cards: AgentCard[];
  trace: AgentStep[];
  tourismPortal: string;
  notice: string;
};

const QUICK_PROMPTS = [
  'Tell me about Amaravati Quantum Valley & Google Vizag AI Hub',
  'Plan a 3-day Vizag, Araku & Borra Caves trip via APTDC',
  'History of Andhra Pradesh from Satavahanas to 1953 statehood',
  'Tell me about Markapuram & Polavaram districts and Green Hydrogen',
];

export default function APAgentCopilot() {
  const { language, selectedDistrict } = useDistrictFilter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'auto' | 'historian' | 'future' | 'tourism'>('auto');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AgentResponse | null>(null);

  function startVoiceInput() {
    const win = window as SpeechWin;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Voice recognition requires Chrome/Edge/Safari SpeechRecognition.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = language === 'te' ? 'te-IN' : 'en-IN';
    rec.interimResults = false;
    setListening(true);
    setError('');
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || '';
      if (text) {
        setQuery(text);
        runQuery(text);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  }

  async function runQuery(text: string, selectedMode = mode) {
    const trimmed = text.trim();
    if (trimmed.length < 3) return;
    setBusy(true);
    setError('');
    try {
      const qFinal =
        selectedDistrict && !trimmed.toLowerCase().includes(selectedDistrict.toLowerCase())
          ? `${trimmed} (${selectedDistrict})`
          : trimmed;
      const res = await fetch('/api/ai-agents', {
        method: 'POST',
        headers: aiRequestHeaders(),
        body: JSON.stringify({ query: qFinal, agentMode: selectedMode, lang: language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Agent execution failed');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to reach AI agents');
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runQuery(query);
  }

  return (
    <>
      <button
        type="button"
        className="ap-copilot-fab"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>✦</span>
        <span>{open ? 'Close AP AI Agents' : 'Ask AP AI Agents'}</span>
      </button>

      {open && (
        <aside className="ap-copilot-drawer" aria-label="AP Multi-Agent AI Copilot">
          <div className="ap-copilot-head">
            <div>
              <strong style={{ fontSize: 14, display: 'block' }}>APDI Multi-Agent Copilot</strong>
              <small style={{ color: '#7dd3fc', fontSize: 11 }}>
                Historian · Future 2047 · APTDC Tourism · Verifier
              </small>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Link
                href="/ai-agents"
                onClick={() => setOpen(false)}
                style={{ fontSize: 11, color: '#5eead4', fontWeight: 700 }}
              >
                Full Studio ↗
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close copilot"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.25)',
                  color: '#fff',
                  borderRadius: 8,
                  padding: '3px 8px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <div className="ap-copilot-body">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(
                [
                  ['auto', 'Auto Squad'],
                  ['future', 'Future 2047'],
                  ['tourism', 'APTDC Tourism'],
                  ['historian', 'History'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMode(k)}
                  className={`ap-tab-btn ${mode === k ? 'active' : ''}`}
                  style={{ padding: '5px 10px', fontSize: 11 }}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 6 }}>
              <input
                aria-label="Ask AP AI Agents"
                placeholder={language === 'te' ? 'ఆంధ్రప్రదేశ్ గురించి అడగండి...' : 'Ask about AP history, future, districts...'}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--ap-line-strong)',
                  background: 'var(--ap-bg)',
                  color: 'var(--ap-ink)',
                  fontSize: 13,
                }}
              />
              <button
                type="button"
                onClick={startVoiceInput}
                title={`Voice input (${language === 'te' ? 'Telugu' : 'English'})`}
                className="ap-chip-btn"
                style={{ padding: '8px 10px' }}
              >
                {listening ? '🔴' : '🎙'}
              </button>
              <button
                type="submit"
                disabled={busy || query.trim().length < 3}
                className="ap-btn ap-btn-teal"
                style={{ padding: '9px 14px' }}
              >
                {busy ? '…' : 'Run'}
              </button>
            </form>

            {result && <AudioBriefButton label="Speak Reply" text={result.synthesis} />}

            {!result && !busy && (
              <div style={{ display: 'grid', gap: 6 }}>
                <small style={{ color: '#64748b', fontWeight: 700 }}>Try asking:</small>
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setQuery(p);
                      runQuery(p);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 10,
                      border: '1px solid var(--ap-line)',
                      background: 'var(--ap-bg)',
                      fontSize: 12,
                      color: 'var(--ap-ink)',
                      cursor: 'pointer',
                    }}
                  >
                    {p} →
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div style={{ display: 'grid', gap: 8 }}>
                <p role="alert" style={{ color: '#b91c1c', fontSize: 12, margin: 0 }}>
                  {error}
                </p>
                <AiAccessGateBanner errorMessage={error} onUnlocked={() => { setError(''); if (query.trim().length >= 3) runQuery(query); }} />
              </div>
            )}

            {result && (
              <div style={{ display: 'grid', gap: 10 }}>
                <div
                  style={{
                    background: 'rgba(20, 184, 166, 0.12)',
                    border: '1px solid rgba(94, 234, 212, 0.35)',
                    borderRadius: 12,
                    padding: 12,
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    whiteSpace: 'pre-line',
                    color: 'var(--ap-ink)',
                  }}
                >
                  {result.synthesis}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {result.trace.map((step) => (
                    <span
                      key={step.agent}
                      style={{
                        fontSize: 10,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: '#e2e8f0',
                        color: '#334155',
                        fontWeight: 700,
                      }}
                    >
                      ✓ {step.agent} ({step.latencyMs}ms)
                    </span>
                  ))}
                </div>

                {result.cards.slice(0, 4).map((card) => {
                  const ext = safeExternal(card.url ?? null);
                  return (
                    <div
                      key={card.id}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: 10,
                        padding: 10,
                        fontSize: 12,
                        background: '#fff',
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 800, color: '#0d9488' }}>{card.badge}</span>
                      <strong style={{ display: 'block', margin: '3px 0', color: '#0f172a' }}>{card.title}</strong>
                      <p style={{ margin: 0, color: '#475569', lineHeight: 1.45 }}>{card.detail.slice(0, 150)}...</p>
                      {ext && (
                        <a
                          href={ext}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: 'inline-block', marginTop: 6, color: '#0f766e', fontWeight: 700 }}
                        >
                          Source / Portal ↗
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
