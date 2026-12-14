'use client';

import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import { safeExternal } from '../../lib/liveFeed';

type AgentMode = 'auto' | 'historian' | 'future' | 'tourism' | 'district' | 'verifier';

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
  agentMode: AgentMode;
  engine: string;
  synthesis: string;
  cards: AgentCard[];
  trace: AgentStep[];
  tourismPortal: string;
  notice: string;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => {
    lang: string;
    interimResults: boolean;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
    start: () => void;
  };
  webkitSpeechRecognition?: new () => {
    lang: string;
    interimResults: boolean;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
    start: () => void;
  };
};

const AGENTS: Array<{ id: AgentMode; name: string; role: string }> = [
  { id: 'auto', name: 'Auto Multi-Agent Squad', role: 'Routes across all specialists automatically' },
  { id: 'future', name: 'Future AP 2047 Analyst', role: 'Quantum Valley, Google AI Hub, Hydrogen & Ports' },
  { id: 'historian', name: 'Historian & Heritage Agent', role: 'Dynasties, 1953 Statehood & GI-tagged Culture' },
  { id: 'tourism', name: 'APTDC Tourism Concierge', role: 'Itineraries, Haritha stays & tourism.ap.gov.in' },
  { id: 'district', name: '28-District & Electoral', role: '28 districts + 175 MLA & 25 MP seats' },
];

const SAMPLE_QUESTIONS = [
  'Explain Amaravati Quantum Valley, Google $15B Vizag AI Hub & Swarna Andhra 2047',
  'Plan a 3-day Andhra Pradesh trip covering Tirupati, Gandikota & Belum Caves',
  'Summarize Andhra Pradesh history from Satavahanas & Vijayanagara to 1953 & 2014',
  'Who won 2024 AP Assembly & Lok Sabha elections in Visakhapatnam, Kakinada & Guntur?',
];

function StudioInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const { selectedDistrict, language } = useDistrictFilter();

  const [query, setQuery] = useState(initialQ);
  const [mode, setMode] = useState<AgentMode>('auto');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AgentResponse | null>(null);
  const [streamedText, setStreamedText] = useState('');

  async function execute(text: string, selectedMode = mode) {
    const q = text.trim();
    if (q.length < 3) return;
    setBusy(true);
    setError('');
    setStreamedText('');
    const finalQuery =
      selectedDistrict && !q.toLowerCase().includes(selectedDistrict.toLowerCase()) ? `${q} (${selectedDistrict})` : q;

    try {
      const res = await fetch('/api/ai-agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: finalQuery, agentMode: selectedMode, lang: language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Agent execution failed');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to run AI agents');
    } finally {
      setBusy(false);
    }
  }

  // Smooth streaming typewriter reveal for synthesis
  useEffect(() => {
    if (!result?.synthesis) return;
    const full = result.synthesis;
    let idx = 0;
    const timer = setInterval(() => {
      idx += Math.max(4, Math.ceil(full.length / 45));
      if (idx >= full.length) {
        setStreamedText(full);
        clearInterval(timer);
      } else {
        setStreamedText(full.slice(0, idx));
      }
    }, 20);
    return () => clearInterval(timer);
  }, [result]);

  useEffect(() => {
    const q = initialQ.trim();
    if (q.length < 3) return;
    const controller = new AbortController();
    fetch('/api/ai-agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, agentMode: 'auto', lang: language }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Agent execution failed');
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Unable to run AI agents');
      });
    return () => controller.abort();
  }, [initialQ, language]);

  function startVoiceInput() {
    if (typeof window === 'undefined') return;
    const w = window as SpeechWindow;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) {
      setError('Voice recognition is not supported in this browser.');
      return;
    }
    const rec = new Recognition();
    rec.lang = language === 'te' ? 'te-IN' : 'en-IN';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuery(transcript);
        execute(transcript, mode);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    execute(query, mode);
  }

  return (
    <main className="ap-portal">
      <section className="ap-agent-panel">
        <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
          VOICE &amp; STREAMING LANGGRAPH MULTI-AGENT ORCHESTRATOR
        </span>
        <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 3.8vw, 3.1rem)', margin: '10px 0 8px' }}>
          Andhra Pradesh AI Agents Studio
        </h1>
        <p style={{ color: '#cbd5e1', maxWidth: '70ch', lineHeight: 1.6, margin: 0 }}>
          Ask via text or voice ({language === 'te' ? 'Telugu te-IN' : 'English en-IN'}) about AP history, 28
          districts, 175 Assembly &amp; 25 Lok Sabha seats, Swarna Andhra 2047, live news, or APTDC tourism.
        </p>

        <div className="ap-agent-chips" style={{ marginTop: 18 }}>
          {AGENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={mode === a.id ? 'active' : ''}
              onClick={() => setMode(a.id)}
              title={a.role}
            >
              {a.name}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="ap-agent-form">
          <input
            aria-label="Prompt the APDI AI Agents"
            placeholder="Ask about Amaravati Quantum Valley, Google Vizag AI, 2024 election, Araku itinerary, Markapuram..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            minLength={3}
            maxLength={500}
          />
          <button
            type="button"
            onClick={startVoiceInput}
            style={{ background: listening ? '#ef4444' : 'rgba(255,255,255,0.14)' }}
            title="Speak query"
          >
            {listening ? '● Listening…' : '🎙 Voice'}
          </button>
          <button type="submit" disabled={busy || query.trim().length < 3}>
            {busy ? 'Agents Thinking…' : '✦ Run Multi-Agent Squad'}
          </button>
        </form>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {SAMPLE_QUESTIONS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQuery(sample);
                execute(sample, mode);
              }}
              style={{
                border: '1px solid rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.04)',
                color: '#e2e8f0',
                padding: '7px 12px',
                borderRadius: 10,
                fontSize: 12,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              {sample} →
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" style={{ color: '#fca5a5', marginTop: 16 }}>
            {error}
          </p>
        )}

        {result && (
          <div style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <strong style={{ color: '#5eead4', fontSize: 12, letterSpacing: '0.08em' }}>
                MULTI-AGENT EXECUTION TRACE ({result.engine})
              </strong>
              <a href={result.tourismPortal} target="_blank" rel="noopener noreferrer" style={{ color: '#7dd3fc', fontSize: 12 }}>
                APTDC Portal ↗
              </a>
            </div>

            <div className="ap-trace-strip">
              {result.trace.map((step) => (
                <div className="ap-trace-node" key={step.agent}>
                  <strong>
                    ✓ {step.agent} · {step.latencyMs}ms
                  </strong>
                  <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 4 }}>{step.role}</div>
                  <div style={{ color: '#e2e8f0' }}>{step.finding}</div>
                </div>
              ))}
            </div>

            <div className="ap-synthesis-box">{streamedText || result.synthesis}</div>
            <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>{result.notice}</p>
          </div>
        )}
      </section>

      {result && result.cards.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">PROVENANCE-AUDITED RESULTS</span>
              <h2>Grounded Evidence &amp; Action Cards ({result.cards.length})</h2>
            </div>
          </div>
          <div className="ap-grid-3">
            {result.cards.map((card) => {
              const ext = safeExternal(card.url ?? null);
              return (
                <article className="ap-card" key={card.id}>
                  <div className="ap-card-body">
                    <span className="ap-card-meta">{card.badge}</span>
                    <h3>{card.title}</h3>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#0f766e' }}>{card.subtitle}</p>
                    <p>{card.detail}</p>
                    <div className="ap-card-foot">
                      <span>{card.provenance}</span>
                      {ext && (
                        <a href={ext} target="_blank" rel="noopener noreferrer">
                          Open Source ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}

export default function AIAgentsPage() {
  return (
    <Suspense fallback={<main className="ap-portal">Loading AI Agents Studio…</main>}>
      <StudioInner />
    </Suspense>
  );
}
