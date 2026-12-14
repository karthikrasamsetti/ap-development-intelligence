'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { safeExternal } from '../lib/liveFeed';
import './apdi-v42.css';

type Item = {
  id: string;
  title: string;
  summary?: string;
  source_name?: string;
  source_url: string;
  published_on?: string | null;
  collected_at?: string | null;
};
type Result = { answer: string; notice: string; items: Item[]; mode: string; total_sources: number };

type AgentCard = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  detail: string;
  provenance: string;
  url?: string;
};
type AgentResult = {
  synthesis: string;
  engine: string;
  cards: AgentCard[];
  notice: string;
};

const examples = [
  'Amaravati Quantum Valley & Google Vizag AI Hub',
  'Plan a trip to Araku Valley, Borra Caves & Gandikota',
  'History of Andhra Pradesh from Satavahanas to 1953',
  'What investment sources and schemes are available?',
];

export default function AskAPDesk() {
  const [q, setQ] = useState('');
  const [mode, setMode] = useState<'agents' | 'sources'>('agents');
  const [result, setResult] = useState<Result | null>(null);
  const [agentResult, setAgentResult] = useState<AgentResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function ask(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    setAgentResult(null);
    try {
      if (mode === 'agents') {
        const r = await fetch('/api/ai-agents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, agentMode: 'auto' }),
        });
        const data = await r.json();
        if (!r.ok) throw Error(data.error || 'Agent request failed');
        setAgentResult(data);
      } else {
        const r = await fetch('/api/ask-ap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q }),
        });
        const data = await r.json();
        if (!r.ok) throw Error(data.error || 'Request failed');
        setResult(data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unavailable');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="ap42-assistant">
      <div className="ap42-assistant-header">
        <Link href="/">← APDI Portal</Link>
        <span>ASK AP · MULTI-AGENT &amp; SOURCE SEARCH</span>
      </div>
      <div className="ap42-ask-hero">
        <span className="ap42-kicker">MULTI-AGENT AI + EVIDENCE RETRIEVAL</span>
        <h1>
          Ask anything about <em>Andhra Pradesh.</em>
        </h1>
        <p>
          Switch between Multi-Agent AI Synthesis (History, Present, Future 2047 &amp; APTDC Tourism) or direct live
          source retrieval. Every card preserves its provenance.
        </p>

        <div className="ap-tabs" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={`ap-tab-btn ${mode === 'agents' ? 'active' : ''}`}
            onClick={() => setMode('agents')}
          >
            ✦ Multi-Agent AI Squad
          </button>
          <button
            type="button"
            className={`ap-tab-btn ${mode === 'sources' ? 'active' : ''}`}
            onClick={() => setMode('sources')}
          >
            Live News &amp; Source Search
          </button>
        </div>

        <form onSubmit={ask}>
          <input
            aria-label="Your question"
            placeholder="Ask about Quantum Valley, Vizag AI, Araku tourism, dynasties, schemes, districts…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            minLength={3}
            maxLength={400}
          />
          <button disabled={busy || q.trim().length < 3}>{busy ? 'Analyzing…' : 'Ask AP →'}</button>
        </form>
        <div className="ap42-examples">
          {examples.map((x) => (
            <button key={x} type="button" onClick={() => setQ(x)}>
              {x}
            </button>
          ))}
        </div>
      </div>

      <div className="ap42-assistant-results">
        {error && (
          <div role="alert" className="ap42-alert">
            {error}
          </div>
        )}

        {agentResult && (
          <>
            <span className="ap42-kicker">MULTI-AGENT SYNTHESIS ({agentResult.engine})</span>
            <div
              style={{
                background: '#f0fdfa',
                border: '1px solid #99f6e4',
                borderRadius: 14,
                padding: 18,
                whiteSpace: 'pre-line',
                lineHeight: 1.65,
                margin: '12px 0 18px',
              }}
            >
              {agentResult.synthesis}
            </div>
            <p className="ap42-muted">{agentResult.notice}</p>
            <div className="ap42-results-grid">
              {agentResult.cards.map((c) => {
                const ext = safeExternal(c.url ?? null);
                return (
                  <article key={c.id}>
                    <span className="ap42-kicker">{c.badge}</span>
                    <h3>{c.title}</h3>
                    <p>{c.detail}</p>
                    <small>{c.provenance}</small>
                    {ext && (
                      <a href={ext} target="_blank" rel="noopener noreferrer">
                        Open Source / Portal ↗
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}

        {result && (
          <>
            <span className="ap42-kicker">SOURCE-GROUNDED RESULTS</span>
            <h2>{result.answer}</h2>
            <p className="ap42-muted">{result.notice}</p>
            <div className="ap42-results-grid">
              {result.items.map((x) => (
                <article key={x.id}>
                  <span className="ap42-kicker">{x.source_name || 'Source record'}</span>
                  <h3>{x.title}</h3>
                  <p>{x.summary?.slice(0, 260) || 'Open the source to read the full content.'}</p>
                  <small>
                    Published: {x.published_on || 'Unknown'} · Collected: {x.collected_at?.slice(0, 10) || 'Unknown'}
                  </small>
                  <a href={x.source_url} target="_blank" rel="noopener noreferrer">
                    Original source ↗
                  </a>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
