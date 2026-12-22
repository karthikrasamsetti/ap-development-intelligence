'use client';

import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useRef, useState } from 'react';
import AiAccessGateBanner from '../../components/AiAccessGateBanner';
import AILabPanel from '../../components/AILabPanel';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import ResearchNotebookPanel from '../../components/ResearchNotebookPanel';
import { aiRequestHeaders } from '../../lib/aiClientAuth';
import { AP_ECONOMY_METRICS } from '../../lib/apExtended';
import { SATELLITE_PINS } from '../../lib/apGeoPins';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';
import { safeExternal } from '../../lib/liveFeed';

type AgentMode = 'auto' | 'historian' | 'future' | 'tourism' | 'district' | 'verifier';
type StudioTab = 'chat' | 'extractor' | 'advisor' | 'simulator' | 'notebook';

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

type DocResult = {
  engine: string;
  districts: string[];
  sector: string;
  stage: string;
  investmentMention: string | null;
  jobsMention: string | null;
  summary: string;
  quotes: {
    primary: string;
    investmentEvidence: string | null;
    jobsEvidence: string | null;
    stageEvidence: string | null;
  };
  warnings: string[];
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

const SAMPLE_GO_TEXT =
  'Government of Andhra Pradesh Industries & Commerce Department approved a ₹2,450 crore Green Hydrogen and Electrolyser Manufacturing Facility at Pudimadaka in Anakapalli district. The MoU signed with clean energy partners projects 3,200 direct jobs once Phase-1 is commissioned near the Visakhapatnam coastal corridor.';

function StudioInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialTabParam = searchParams.get('tab') as StudioTab | null;
  const { selectedDistrict, language } = useDistrictFilter();

  const [tab, setTab] = useState<StudioTab>('chat');
  useEffect(() => {
    if (initialTabParam && ['chat', 'extractor', 'advisor', 'simulator', 'notebook'].includes(initialTabParam)) {
      setTab(initialTabParam);
    }
  }, [initialTabParam]);
  const [query, setQuery] = useState(initialQ);
  const [mode, setMode] = useState<AgentMode>('auto');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AgentResponse | null>(null);
  const [streamedText, setStreamedText] = useState('');

  // Tab 2: Document / GO Extractor state
  const [docText, setDocText] = useState(SAMPLE_GO_TEXT);
  const [docBusy, setDocBusy] = useState(false);
  const [docError, setDocError] = useState('');
  const [docResult, setDocResult] = useState<DocResult | null>(null);

  // Tab 3: Investor Site Advisor state
  const [distA, setDistA] = useState(selectedDistrict || 'Anakapalli');
  const [distB, setDistB] = useState('Tirupati');
  const [sectorChoice, setSectorChoice] = useState('Green Hydrogen & Clean Energy');

  const liveStreamedRef = useRef(false);

  async function execute(text: string, selectedMode = mode) {
    const q = text.trim();
    if (q.length < 3) return;
    setBusy(true);
    setError('');
    setStreamedText('');
    liveStreamedRef.current = false;
    const finalQuery =
      selectedDistrict && !q.toLowerCase().includes(selectedDistrict.toLowerCase()) ? `${q} (${selectedDistrict})` : q;

    try {
      const res = await fetch('/api/ai-agents?stream=1', {
        method: 'POST',
        headers: aiRequestHeaders(),
        body: JSON.stringify({ query: finalQuery, agentMode: selectedMode, lang: language }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error((errData as { error?: string }).error || 'Agent execution failed');
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('text/event-stream') || !res.body) {
        const data = (await res.json()) as AgentResponse;
        setResult(data);
        return;
      }

      liveStreamedRef.current = true;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split('\n\n');
        buffer = frames.pop() || '';
        for (const frame of frames) {
          let eventName = 'message';
          let rawData = '';
          for (const line of frame.split('\n')) {
            if (line.startsWith('event: ')) eventName = line.slice(7).trim();
            else if (line.startsWith('data: ')) rawData += line.slice(6);
          }
          if (!rawData) continue;
          const parsed = JSON.parse(rawData);
          if (eventName === 'token' && typeof parsed.text === 'string') {
            accText += parsed.text;
            setStreamedText(accText);
          } else if (eventName === 'done') {
            setResult(parsed as AgentResponse);
            if (!accText && typeof (parsed as AgentResponse).synthesis === 'string') {
              setStreamedText((parsed as AgentResponse).synthesis);
            }
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to run AI agents');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!result?.synthesis || liveStreamedRef.current) return;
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
      headers: aiRequestHeaders(),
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

  async function runDocExtract(e: FormEvent) {
    e.preventDefault();
    setDocBusy(true);
    setDocError('');
    try {
      const r = await fetch('/api/ai-document', {
        method: 'POST',
        headers: aiRequestHeaders(),
        body: JSON.stringify({ text: docText }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Extraction failed');
      setDocResult(d);
    } catch (err) {
      setDocError(err instanceof Error ? err.message : 'Extraction unavailable');
    } finally {
      setDocBusy(false);
    }
  }

  function siteProfile(name: string) {
    const dossier = DISTRICT_DOSSIERS.find((d) => d.name === name);
    const ports = SATELLITE_PINS.filter((p) => p.category === 'port' && p.district === name);
    const airports = SATELLITE_PINS.filter((p) => p.category === 'airport' && p.district === name);
    const corridors = AP_ECONOMY_METRICS.corridors.filter((c) => c.nodes.includes(name));
    return { dossier, ports, airports, corridors };
  }

  const profA = siteProfile(distA);
  const profB = siteProfile(distB);

  return (
    <main className="ap-portal">
      <section className="ap-agent-panel">
        <span className="ap-eyebrow">
          VOICE · STREAMING · GO EXTRACTOR · INVESTOR POLICY ADVISOR
        </span>
        <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 3.8vw, 3.1rem)', margin: '10px 0 8px' }}>
          Andhra Pradesh AI Agents Studio
        </h1>
        <p style={{ color: 'var(--ap-ink-soft)', maxWidth: '72ch', lineHeight: 1.6, margin: '0 0 16px' }}>
          Multi-Agent LangGraph Squad, Government Order / Press Release Verbatim Extractor, and Investor Site-Selection
          Advisor across all 28 districts.
        </p>

        {/* Studio Mode Tabs */}
        <div className="ap-agent-chips" style={{ marginBottom: 18 }}>
          <button type="button" className={tab === 'chat' ? 'active' : ''} onClick={() => setTab('chat')}>
            1. Multi-Agent Chat &amp; Voice
          </button>
          <button type="button" className={tab === 'extractor' ? 'active' : ''} onClick={() => setTab('extractor')}>
            2. AI GO / Press-Release Extractor
          </button>
          <button type="button" className={tab === 'advisor' ? 'active' : ''} onClick={() => setTab('advisor')}>
            3. Investor Site &amp; Policy Advisor
          </button>
          <button type="button" className={tab === 'simulator' ? 'active' : ''} onClick={() => setTab('simulator')}>
            4. 2047 Lab &amp; Council
          </button>
          <button type="button" className={tab === 'notebook' ? 'active' : ''} onClick={() => setTab('notebook')}>
            5. Research Notebook &amp; PDF
          </button>
        </div>

        {tab === 'chat' && (
          <>
            <div className="ap-agent-chips">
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                execute(query, mode);
              }}
              className="ap-agent-form"
            >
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
                style={{
                  background: listening ? '#dc2626' : 'var(--ap-bg)',
                  color: listening ? '#fff' : 'var(--ap-ink)',
                  border: '1px solid var(--ap-line-strong)',
                }}
              >
                {listening ? '● Listening…' : '🎙 Voice'}
              </button>
              <button type="submit" disabled={busy || query.trim().length < 3}>
                {busy ? 'Agents Thinking…' : 'Run Squad'}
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
                    border: '1px solid var(--ap-line-strong)',
                    background: 'var(--ap-bg)',
                    color: 'var(--ap-ink-soft)',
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
              <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
                <p role="alert" style={{ color: '#dc2626', margin: 0 }}>
                  {error}
                </p>
                <AiAccessGateBanner errorMessage={error} onUnlocked={() => { setError(''); execute(query, mode); }} />
              </div>
            )}

            {result && (
              <div style={{ marginTop: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10, alignItems: 'center' }}>
                  <strong style={{ color: 'var(--ap-teal)', fontSize: 12, letterSpacing: '0.08em' }}>
                    EXECUTION TRACE ({result.engine})
                  </strong>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <AudioBriefButton text={result.synthesis} label="Listen Audio" />
                    <a href={result.tourismPortal} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ap-teal)', fontSize: 12, fontWeight: 700 }}>
                      APTDC Portal ↗
                    </a>
                  </div>
                </div>

                <div className="ap-trace-strip">
                  {result.trace.map((step) => (
                    <div className="ap-trace-node" key={step.agent}>
                      <strong>
                        ✓ {step.agent} · {step.latencyMs}ms
                      </strong>
                      <div style={{ color: 'var(--ap-muted)', fontSize: 11, marginBottom: 4 }}>{step.role}</div>
                      <div style={{ color: 'var(--ap-ink-soft)' }}>{step.finding}</div>
                    </div>
                  ))}
                </div>

                <div className="ap-synthesis-box">{streamedText || result.synthesis}</div>
                <p style={{ fontSize: 12, color: 'var(--ap-muted)', margin: 0 }}>{result.notice}</p>
              </div>
            )}
          </>
        )}

        {tab === 'extractor' && (
          <div style={{ marginTop: 10 }}>
            <p style={{ color: 'var(--ap-ink-soft)', fontSize: 13.5, marginTop: 0 }}>
              Paste any AP Government Order (GO), tender text, or press release below to extract structured project
              claims with verbatim source evidence quotes.
            </p>
            <form onSubmit={runDocExtract} style={{ display: 'grid', gap: 10 }}>
              <textarea
                aria-label="Document text to analyze"
                rows={5}
                value={docText}
                onChange={(e) => setDocText(e.target.value)}
                style={{
                  width: '100%',
                  borderRadius: 12,
                  padding: 14,
                  border: '1px solid var(--ap-line-strong)',
                  background: 'var(--ap-bg)',
                  color: 'var(--ap-ink)',
                  fontSize: 13.5,
                }}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" disabled={docBusy} className="ap-btn ap-btn-teal">
                  {docBusy ? 'Extracting…' : 'Extract Claims & Verbatim Quotes'}
                </button>
              </div>
            </form>
            {docError && <p role="alert" style={{ color: '#dc2626' }}>{docError}</p>}
            {docResult && (
              <div className="ap-trace-strip" style={{ marginTop: 16 }}>
                <div className="ap-trace-node">
                  <strong>Districts &amp; Sector</strong>
                  <div>{docResult.districts.join(', ') || 'Unconfirmed'}</div>
                  <div style={{ color: '#7dd3fc', marginTop: 4 }}>{docResult.sector}</div>
                </div>
                <div className="ap-trace-node">
                  <strong>Stage &amp; Investment</strong>
                  <div>Stage: {docResult.stage}</div>
                  <div>Amount: {docResult.investmentMention || 'Not specified'}</div>
                  <div>Jobs: {docResult.jobsMention || 'Not specified'}</div>
                </div>
                <div className="ap-trace-node">
                  <strong>Verbatim Evidence Quotes</strong>
                  <div>{docResult.quotes.investmentEvidence || docResult.quotes.primary}</div>
                  {docResult.quotes.jobsEvidence && <div style={{ marginTop: 4, color: '#fde68a' }}>{docResult.quotes.jobsEvidence}</div>}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'advisor' && (
          <div style={{ marginTop: 10, display: 'grid', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
              <select className="ap-select" value={sectorChoice} onChange={(e) => setSectorChoice(e.target.value)}>
                <option>Green Hydrogen &amp; Clean Energy</option>
                <option>AI, Quantum &amp; IT/GCCs</option>
                <option>Electronics, EVs &amp; Aerospace</option>
                <option>Aquaculture &amp; Food Processing</option>
                <option>Pharmaceuticals &amp; Bulk Drugs</option>
              </select>
              <select className="ap-select" value={distA} onChange={(e) => setDistA(e.target.value)}>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
              <select className="ap-select" value={distB} onChange={(e) => setDistB(e.target.value)}>
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="ap-grid-2">
              {[
                { name: distA, prof: profA },
                { name: distB, prof: profB },
              ].map(({ name, prof }) => (
                <div key={name} className="ap-trace-node" style={{ padding: 16 }}>
                  <strong style={{ fontSize: 16 }}>{name} · Site Readiness ({sectorChoice})</strong>
                  <p style={{ margin: '6px 0', color: 'var(--ap-ink-soft)' }}>{prof.dossier?.present}</p>
                  <p style={{ margin: '6px 0', color: 'var(--ap-teal)', fontWeight: 600 }}>Future Pipeline: {prof.dossier?.future}</p>
                  <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
                    Ports: {prof.ports.map((p) => p.name).join(', ') || 'Regional port connectivity'} · Airports:{' '}
                    {prof.airports.map((a) => a.name).join(', ') || 'Regional airport'} · Corridors:{' '}
                    {prof.corridors.map((c) => c.name).join(', ') || 'State highway grid'}
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--ap-teal)', fontWeight: 600 }}>
              AP Industrial Policy 4.0 (2024–29) offers single-desk clearances, APIIC plot allotments, and stage-linked
              SGST/power incentives across both districts.
            </p>
          </div>
        )}
      </section>

      {tab === 'simulator' && (
        <section className="ap-section" style={{ marginTop: 22 }}>
          <AILabPanel initialTab="simulator" />
        </section>
      )}

      {tab === 'notebook' && (
        <section className="ap-section" style={{ marginTop: 22 }}>
          <ResearchNotebookPanel />
        </section>
      )}

      {tab === 'chat' && result && result.cards.length > 0 && (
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
