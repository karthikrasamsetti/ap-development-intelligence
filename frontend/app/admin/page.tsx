'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { AMARAVATI_PROJECTS, type AmaravatiStage } from '../../lib/apAmaravati';
import { STATEWIDE_PROJECT_PORTFOLIO } from '../../lib/apProjectsCatalog';
import type { AutoPilotSnapshot } from '../../lib/autopilot';
import type { AiAccessMode, AiEngineMode, PlatformControlState } from '../../lib/runtimeStore';

type EnvReadiness = {
  adminTokenConfigured: boolean;
  openaiConfigured: boolean;
  upstashRedisConfigured: boolean;
  backendConfigured: boolean;
  siteUrlConfigured: boolean;
};

type ControlPayload = {
  state: PlatformControlState;
  envReadiness: EnvReadiness;
  cacheStats: { entries: number };
};

const EDITORIAL_QUEUES = [
  { href: '/admin/review-workflow', title: 'Evidence Review Queue', desc: 'Approve, verify, or reject draft extracted development claims.' },
  { href: '/admin/briefings', title: 'Daily Briefings Review', desc: 'Generate and publish verified daily intelligence briefings.' },
  { href: '/admin/developments', title: 'Developments Queue', desc: 'Inspect project queue ingestion and deduplication status.' },
  { href: '/admin/discovery-workflow', title: 'Source Discovery Workflow', desc: 'Monitor allowlisted portal discovery runs and RSS crawls.' },
  { href: '/admin/publication', title: 'Publication Moderation', desc: 'Audit or withdraw public-facing draft items.' },
];

export default function AdminCommandCenterPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [tokenConfigured, setTokenConfigured] = useState(true);
  const [tokenInput, setTokenInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [data, setData] = useState<ControlPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  // Editable form mirrors
  const [aiAccessMode, setAiAccessMode] = useState<AiAccessMode>('public');
  const [aiEngineMode, setAiEngineMode] = useState<AiEngineMode>('auto');
  const [dailyCap, setDailyCap] = useState(200);
  const [ratePerMin, setRatePerMin] = useState(12);
  const [ratePerDay, setRatePerDay] = useState(40);
  const [banner, setBanner] = useState('');
  const [featUae, setFeatUae] = useState(true);
  const [featCopilot, setFeatCopilot] = useState(true);
  const [featTicker, setFeatTicker] = useState(true);

  const [newKeyUser, setNewKeyUser] = useState('');
  const [newKeyLabel, setNewKeyLabel] = useState('');

  const [amvProjectId, setAmvProjectId] = useState(AMARAVATI_PROJECTS[0].id);
  const [amvPct, setAmvPct] = useState(AMARAVATI_PROJECTS[0].progressPct);
  const [amvStage, setAmvStage] = useState<string>(AMARAVATI_PROJECTS[0].stage);
  const [amvNote, setAmvNote] = useState('');

  const [stProjectId, setStProjectId] = useState(STATEWIDE_PROJECT_PORTFOLIO[0].id);
  const [stPct, setStPct] = useState(STATEWIDE_PROJECT_PORTFOLIO[0].progressPct);
  const [stStage, setStStage] = useState<string>(STATEWIDE_PROJECT_PORTFOLIO[0].stage);
  const [stNote, setStNote] = useState('');

  const [autoEnabled, setAutoEnabled] = useState(true);
  const [autoApplyProgress, setAutoApplyProgress] = useState(true);
  const [autoPublishBriefs, setAutoPublishBriefs] = useState(true);
  const [autoSnap, setAutoSnap] = useState<AutoPilotSnapshot | null>(null);
  const [autoBusy, setAutoBusy] = useState(false);

  const syncFormFromState = useCallback((st: PlatformControlState) => {
    setAiAccessMode(st.aiAccessMode);
    setAiEngineMode(st.aiEngineMode);
    setDailyCap(st.aiDailyOpenAiCap);
    setRatePerMin(st.aiRatePerMin);
    setRatePerDay(st.aiRatePerDay);
    setBanner(st.maintenanceBanner);
    setFeatUae(st.features.uaeTwin);
    setFeatCopilot(st.features.aiCopilot);
    setFeatTicker(st.features.liveTicker);
    setAutoEnabled(st.autoPilot?.enabled ?? true);
    setAutoApplyProgress(st.autoPilot?.autoApplyDetectedProgress ?? true);
    setAutoPublishBriefs(st.autoPilot?.autoPublishBriefings ?? true);
  }, []);

  const loadControl = useCallback(async () => {
    const r = await fetch('/api/admin/control', { cache: 'no-store' });
    if (r.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (r.ok) {
      const payload = (await r.json()) as ControlPayload;
      setData(payload);
      syncFormFromState(payload.state);
    }
  }, [syncFormFromState]);

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then(async (s) => {
        setTokenConfigured(Boolean(s.tokenConfigured));
        setAuthenticated(Boolean(s.authenticated));
        if (s.authenticated) await loadControl();
      })
      .finally(() => setAuthChecking(false));
  }, [loadControl]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setBusy(true);
    try {
      const r = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenInput }),
      });
      const out = await r.json();
      if (!r.ok) throw new Error(out.error || 'Authentication failed');
      setAuthenticated(true);
      setTokenInput('');
      await loadControl();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/session', { method: 'DELETE' });
    setAuthenticated(false);
    setData(null);
  }

  async function triggerAutoPilotNow() {
    setAutoBusy(true);
    setNotice('');
    try {
      const r = await fetch('/api/autopilot/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syncBackend: true }),
      });
      const out = await r.json();
      if (!r.ok) throw new Error(out.error || 'Auto-Pilot run failed');
      setAutoSnap(out.snapshot || null);
      await loadControl();
      setNotice('✓ Auto-Pilot completed: RSS milestones, GOs/tenders, 28 district pulse scores & backend synced.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Auto-Pilot run failed');
    } finally {
      setAutoBusy(false);
    }
  }

  async function runAdminAction(body: Record<string, unknown>, message: string) {
    setBusy(true);
    setNotice('');
    try {
      const r = await fetch('/api/admin/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const out = await r.json();
      if (!r.ok) throw new Error(out.error || 'Action failed');
      if (out.state) {
        setData({ state: out.state, envReadiness: out.envReadiness, cacheStats: out.cacheStats });
        syncFormFromState(out.state);
      }
      setNotice(message);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setBusy(false);
    }
  }

  if (authChecking) {
    return (
      <main className="ap-portal">
        <div className="ap-card" style={{ padding: 28, textAlign: 'center' }}>
          Checking Admin Session…
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="ap-portal" style={{ maxWidth: 560, paddingTop: 48 }}>
        <div className="ap-card" style={{ padding: 28, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="ap-eyebrow">APDI SECURITY GATEWAY</span>
            <Link href="/" className="ap-chip-btn">
              ← Back to Atlas
            </Link>
          </div>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', margin: 0, fontSize: 28 }}>
            Admin Command Center
          </h1>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)' }}>
            Control AI access modes, approve or revoke AI passkeys, set daily OpenAI caps, flush caches, and manage editorial queues.
          </p>

          {!tokenConfigured && (
            <div style={{ padding: 12, borderRadius: 10, background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(245, 158, 11, 0.4)', fontSize: 12.5 }}>
              <strong>Setup Notice:</strong> Set <code>APDI_ADMIN_TOKEN</code> (at least 12 characters, not the placeholder value) in <code>.env</code> or your hosting dashboard to unlock login.
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 12 }}>
            <input
              type="password"
              required
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Enter APDI_ADMIN_TOKEN"
              aria-label="Admin Token"
              className="ap-input"
              style={{ padding: '10px 12px', fontSize: 14 }}
            />
            {authError && <p role="alert" style={{ margin: 0, color: '#dc2626', fontSize: 13 }}>{authError}</p>}
            <button type="submit" disabled={busy} className="ap-btn ap-btn-teal">
              {busy ? 'Verifying…' : 'Sign In with HttpOnly Session →'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const st = data?.state;
  const tel = st?.telemetry;
  const hitTotal = (tel?.cacheHits || 0) + (tel?.cacheMisses || 0);
  const hitRatePct = hitTotal > 0 ? Math.round(((tel?.cacheHits || 0) / hitTotal) * 100) : 0;

  return (
    <main className="ap-portal" style={{ display: 'grid', gap: 22 }}>
      <section className="ap-sat-banner">
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
          <div>
            <span className="ap-eyebrow" style={{ color: '#5eead4' }}>APDI OPERATIONS &amp; GOVERNANCE CONSOLE</span>
            <h1 style={{ fontFamily: 'var(--ap-font-display)', margin: '6px 0 4px', fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)', color: '#fff' }}>
              Admin Control Center
            </h1>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: 13.5 }}>
              Central governance for AI access requests, OpenAI cost kill-switches, rate limits, response caching &amp; editorial queues.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link href="/" className="ap-btn ap-btn-teal">
              ← Return to AP Atlas
            </Link>
            <button type="button" onClick={handleLogout} className="ap-btn">
              Lock / Sign Out
            </button>
          </div>
        </div>
      </section>

      {notice && (
        <div className="ap-card" style={{ padding: '12px 16px', borderColor: 'var(--ap-teal)', background: 'rgba(13, 148, 136, 0.1)', fontWeight: 700, fontSize: 13 }}>
          {notice}
        </div>
      )}

      {/* Telemetry KPI Strip */}
      <section className="ap-kpi-strip">
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">AI Requests Today</div>
          <div className="ap-kpi-value">{tel?.aiRequestsToday ?? 0}</div>
          <div className="ap-kpi-sub">Mode: {st?.aiAccessMode || 'public'}</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">OpenAI Calls Today</div>
          <div className="ap-kpi-value">
            {tel?.openAiCallsToday ?? 0} / {st?.aiDailyOpenAiCap ?? 200}
          </div>
          <div className="ap-kpi-sub">Engine: {st?.aiEngineMode || 'auto'}</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Response Cache Hits</div>
          <div className="ap-kpi-value">{hitRatePct}% Hit Rate</div>
          <div className="ap-kpi-sub">{tel?.cacheHits ?? 0} hits · {data?.cacheStats.entries ?? 0} live keys</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">429 Rate-Limit Blocks</div>
          <div className="ap-kpi-value">{tel?.blocked429 ?? 0}</div>
          <div className="ap-kpi-sub">Active Passkeys: {st?.passkeys.filter((p) => p.active).length ?? 0}</div>
        </div>
      </section>

      {/* Zero-Touch Auto-Pilot Heartbeat & Automation Controls */}
      <section className="ap-card" style={{ padding: 20, display: 'grid', gap: 14, borderLeft: '4px solid #0f766e' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="ap-eyebrow">ZERO-TOUCH DAILY AUTO-PILOT ENGINE</span>
            <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>
              Autonomous Ingestion, Progress Sync &amp; Daily Briefing Publisher
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="ap-chip-pill">
              Status: {(st?.autoPilot?.lastStatus || 'never').toUpperCase()} · Runs: {st?.autoPilot?.runsCount ?? 0}
            </span>
            <button type="button" disabled={autoBusy || busy} onClick={triggerAutoPilotNow} className="ap-btn ap-btn-teal">
              {autoBusy ? 'Running Full Auto-Pilot…' : 'Run Auto-Pilot Cycle Now →'}
            </button>
          </div>
        </div>

        <div style={{ fontSize: 13, color: 'var(--ap-ink-soft)' }}>
          <strong>Last Cycle:</strong>{' '}
          {st?.autoPilot?.lastRunAt ? `${new Date(st.autoPilot.lastRunAt).toLocaleString()} — ${st.autoPilot.lastSummary}` : 'Not run yet (GitHub Actions triggers daily at 08:00 AM IST or click Run Now).'}
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13 }}>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={autoEnabled} onChange={(e) => setAutoEnabled(e.target.checked)} />
            Auto-Pilot Daily Schedule Active
          </label>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={autoApplyProgress} onChange={(e) => setAutoApplyProgress(e.target.checked)} />
            Auto-Update Project Progress &amp; Milestone Notes from Verified RSS
          </label>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={autoPublishBriefs} onChange={(e) => setAutoPublishBriefs(e.target.checked)} />
            Auto-Publish Official Snapshots &amp; Daily Briefings
          </label>
        </div>

        {autoSnap && (
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--ap-surface-2)', border: '1px solid var(--ap-line)', fontSize: 12.5, display: 'grid', gap: 6 }}>
            <strong>Latest Manual Cycle Output:</strong>
            <div>
              Milestones Matched: <strong>{autoSnap.signals.length}</strong> · Official GOs/Tenders:{' '}
              <strong>{autoSnap.officialOrders.length}</strong> · Districts Scored:{' '}
              <strong>{autoSnap.districtPulse.length}</strong> · Backend Auto-Published:{' '}
              <strong>{autoSnap.backendSync.autoPublishedDevelopments}</strong> ({autoSnap.backendSync.briefingStatus})
            </div>
          </div>
        )}
      </section>

      {/* AI Policy, Rate Limits & Platform Flags */}
      <section className="ap-grid-2" style={{ alignItems: 'start' }}>
        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div>
            <span className="ap-eyebrow">AI GOVERNANCE &amp; COST PROTECTION</span>
            <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>Access Mode, Rate Limits &amp; Feature Flags</h2>
          </div>

          <label style={{ display: 'grid', gap: 6, fontSize: 13, fontWeight: 700 }}>
            Who Can Access AI Features?
            <select value={aiAccessMode} onChange={(e) => setAiAccessMode(e.target.value as AiAccessMode)} className="ap-select">
              <option value="public">Public (Rate-Limited, Recommended Default)</option>
              <option value="approval">Approval / Passkey Required (Users must request access)</option>
              <option value="admin-only">Admin Session Only</option>
              <option value="disabled">Paused / Disabled Globally</option>
            </select>
          </label>

          <label style={{ display: 'grid', gap: 6, fontSize: 13, fontWeight: 700 }}>
            AI Execution Engine
            <select value={aiEngineMode} onChange={(e) => setAiEngineMode(e.target.value as AiEngineMode)} className="ap-select">
              <option value="auto">Auto (OpenAI + Grounded Multi-Agent Fallback)</option>
              <option value="grounded-only">Grounded Knowledge Only ($0 OpenAI Spend)</option>
            </select>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700 }}>
              OpenAI Daily Cap
              <input type="number" min={0} max={5000} value={dailyCap} onChange={(e) => setDailyCap(Number(e.target.value))} className="ap-input" style={{ padding: '7px 9px' }} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700 }}>
              AI Req / Min / IP
              <input type="number" min={1} max={240} value={ratePerMin} onChange={(e) => setRatePerMin(Number(e.target.value))} className="ap-input" style={{ padding: '7px 9px' }} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, fontWeight: 700 }}>
              AI Req / Day / IP
              <input type="number" min={1} max={2000} value={ratePerDay} onChange={(e) => setRatePerDay(Number(e.target.value))} className="ap-input" style={{ padding: '7px 9px' }} />
            </label>
          </div>

          <label style={{ display: 'grid', gap: 4, fontSize: 12.5, fontWeight: 700 }}>
            Global Notice / Maintenance Banner (optional)
            <input
              value={banner}
              onChange={(e) => setBanner(e.target.value)}
              placeholder="e.g. Scheduled data refresh at 08:00 IST"
              className="ap-input"
              style={{ padding: '8px 10px' }}
            />
          </label>

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13 }}>
            <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" checked={featUae} onChange={(e) => setFeatUae(e.target.checked)} />
              UAE Twin Module
            </label>
            <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" checked={featCopilot} onChange={(e) => setFeatCopilot(e.target.checked)} />
              AI Copilot Widget
            </label>
            <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" checked={featTicker} onChange={(e) => setFeatTicker(e.target.checked)} />
              Live Telemetry Ticker
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runAdminAction(
                  {
                    action: 'updateSettings',
                    aiAccessMode,
                    aiEngineMode,
                    aiDailyOpenAiCap: dailyCap,
                    aiRatePerMin: ratePerMin,
                    aiRatePerDay: ratePerDay,
                    maintenanceBanner: banner,
                    features: { uaeTwin: featUae, aiCopilot: featCopilot, liveTicker: featTicker },
                    autoPilot: {
                      enabled: autoEnabled,
                      autoApplyDetectedProgress: autoApplyProgress,
                      autoPublishBriefings: autoPublishBriefs,
                    },
                  },
                  '✓ Saved AI policies, rate limits & feature flags'
                )
              }
              className="ap-btn ap-btn-teal"
            >
              Save Controls
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => runAdminAction({ action: 'flushCache' }, '✓ Flushed all cached AI & telemetry responses')}
              className="ap-btn"
            >
              Flush Response Cache
            </button>
          </div>
        </div>

        {/* Free Hosting Env Readiness & Issue Passkey */}
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <div>
              <span className="ap-eyebrow">FREE HOSTING READINESS</span>
              <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>Environment &amp; Deployment Checklist</h2>
            </div>
            <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
              {[
                ['APDI_ADMIN_TOKEN (Timing-safe Auth)', data?.envReadiness.adminTokenConfigured],
                ['UPSTASH_REDIS_REST_URL / KV_REST_API_URL (Cache & RL)', data?.envReadiness.upstashRedisConfigured],
                ['OPENAI_API_KEY (Optional GPT Synthesis)', data?.envReadiness.openaiConfigured],
                ['APDI_API_URL (FastAPI + Postgres Pipeline)', data?.envReadiness.backendConfigured],
                ['NEXT_PUBLIC_SITE_URL (Canonical Sitemap/OG)', data?.envReadiness.siteUrlConfigured],
              ].map(([label, ok]) => (
                <div key={String(label)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', borderRadius: 10, border: '1px solid var(--ap-line)' }}>
                  <span>{label}</span>
                  <span className="ap-chip-pill" style={{ background: ok ? 'rgba(13, 148, 136, 0.14)' : 'rgba(245, 158, 11, 0.14)' }}>
                    {ok ? 'Configured ✓' : 'Local / Optional'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <div>
              <span className="ap-eyebrow">MANUAL AI PASSKEY GENERATOR</span>
              <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>Issue Scoped AI Access Key</h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                value={newKeyUser}
                onChange={(e) => setNewKeyUser(e.target.value)}
                placeholder="Recipient Name / Team"
                className="ap-input"
                style={{ flex: 1, minWidth: 140, padding: '8px 10px' }}
              />
              <input
                value={newKeyLabel}
                onChange={(e) => setNewKeyLabel(e.target.value)}
                placeholder="Role / Purpose"
                className="ap-input"
                style={{ flex: 1, minWidth: 140, padding: '8px 10px' }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  runAdminAction(
                    { action: 'issuePasskey', grantedTo: newKeyUser || 'Guest Analyst', label: newKeyLabel || 'AI Access' },
                    '✓ Issued new AI Passkey'
                  );
                  setNewKeyUser('');
                  setNewKeyLabel('');
                }}
                className="ap-btn ap-btn-teal"
              >
                + Issue Key
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* AI Access Requests Queue & Active Passkeys */}
      <section className="ap-grid-2" style={{ alignItems: 'start' }}>
        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
          <span className="ap-eyebrow">USER AI ACCESS REQUESTS</span>
          <h2 style={{ margin: 0, fontSize: 19 }}>Pending &amp; Reviewed Requests ({st?.accessRequests.length ?? 0})</h2>
          {!st?.accessRequests.length ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
              When AI Mode is set to &ldquo;Approval / Passkey Required&rdquo;, incoming user requests appear here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {st.accessRequests.map((reqItem) => (
                <div key={reqItem.id} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)', display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong>{reqItem.name} <small style={{ color: 'var(--ap-muted)' }}>({reqItem.contact})</small></strong>
                    <span className="ap-chip-pill">{reqItem.status.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ap-ink-soft)' }}>{reqItem.reason}</div>
                  {reqItem.issuedKey && (
                    <code style={{ fontSize: 12, padding: '4px 8px', borderRadius: 6, background: 'rgba(13, 148, 136, 0.12)' }}>
                      Issued Key: {reqItem.issuedKey}
                    </code>
                  )}
                  {reqItem.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAdminAction({ action: 'reviewRequest', requestId: reqItem.id, decision: 'approved' }, `✓ Approved ${reqItem.name} & generated Passkey`)}
                        className="ap-chip-btn primary"
                      >
                        Approve &amp; Issue Key
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAdminAction({ action: 'reviewRequest', requestId: reqItem.id, decision: 'rejected' }, `Rejected request from ${reqItem.name}`)}
                        className="ap-chip-btn"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
          <span className="ap-eyebrow">ACTIVE AI CREDENTIALS</span>
          <h2 style={{ margin: 0, fontSize: 19 }}>Issued AI Passkeys ({st?.passkeys.length ?? 0})</h2>
          {!st?.passkeys.length ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
              No custom AI passkeys issued yet. Issue one manually or approve a request.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {st.passkeys.map((pk) => (
                <div key={pk.id} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--ap-line)', display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{pk.grantedTo} · <small style={{ color: 'var(--ap-muted)' }}>{pk.label}</small></strong>
                    <span className="ap-chip-pill">{pk.active ? 'ACTIVE' : 'PAUSED'} · {pk.usageCount} uses</span>
                  </div>
                  <code style={{ fontSize: 12.5 }}>{pk.key}</code>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(pk.key).catch(() => {});
                        setNotice(`Copied ${pk.key} to clipboard`);
                      }}
                      className="ap-chip-btn"
                    >
                      Copy Key
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAdminAction({ action: 'togglePasskey', id: pk.id }, 'Updated passkey status')}
                      className="ap-chip-btn"
                    >
                      {pk.active ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAdminAction({ action: 'revokePasskey', id: pk.id }, 'Revoked passkey')}
                      className="ap-chip-btn"
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Live Amaravati Weekly Progress Editor (Upstash Redis) */}
      <section className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <span className="ap-eyebrow">LIVE WEEKLY PROGRESS OVERRIDE (UPSTASH REDIS · NO REDEPLOY)</span>
            <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>Update Amaravati Project % &amp; Field Note</h2>
          </div>
          <Link href="/amaravati" className="ap-chip-btn">
            View Live /amaravati ↗
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
            Select Amaravati Package
            <select
              className="ap-select"
              value={amvProjectId}
              onChange={(e) => {
                const nextId = e.target.value;
                setAmvProjectId(nextId);
                const ov = st?.amaravatiOverrides?.[nextId];
                const base = AMARAVATI_PROJECTS.find((p) => p.id === nextId);
                setAmvPct(ov ? ov.progressPct : base?.progressPct ?? 50);
                setAmvStage(ov?.stage || base?.stage || 'Active Execution');
                setAmvNote(ov?.weeklyNote || '');
              }}
            >
              {AMARAVATI_PROJECTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({st?.amaravatiOverrides?.[p.id]?.progressPct ?? p.progressPct}%)
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
            Progress % (0–100)
            <input
              type="number"
              min={0}
              max={100}
              className="ap-input"
              value={amvPct}
              onChange={(e) => setAmvPct(Math.max(0, Math.min(100, Number(e.target.value))))}
            />
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
            Execution Stage
            <select className="ap-select" value={amvStage} onChange={(e) => setAmvStage(e.target.value)}>
              {(['Completed', 'Near Completion', 'Active Execution', 'Retendered / Revived', 'Tender / Land Pooling', 'Operational'] as AmaravatiStage[]).map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          </label>
        </div>

        <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
          Weekly Site Progress / Inspection Note
          <input
            type="text"
            className="ap-input"
            placeholder="e.g. GAD Tower reached floor 18 slab; High Court MEP ducting underway"
            value={amvNote}
            onChange={(e) => setAmvNote(e.target.value)}
          />
        </label>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            disabled={busy}
            className="ap-btn ap-btn-teal"
            onClick={() =>
              runAdminAction(
                {
                  action: 'updateAmaravatiProject',
                  projectId: amvProjectId,
                  progressPct: amvPct,
                  stage: amvStage,
                  weeklyNote: amvNote,
                },
                'Saved live Amaravati progress override to Upstash Redis'
              )
            }
          >
            Save Live Update
          </button>
          {st?.amaravatiOverrides?.[amvProjectId] && (
            <button
              type="button"
              disabled={busy}
              className="ap-btn"
              onClick={() =>
                runAdminAction({ action: 'resetAmaravatiProject', projectId: amvProjectId }, 'Reset package to baseline dataset')
              }
            >
              Reset to Baseline
            </button>
          )}
          <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
            Active live overrides: {Object.keys(st?.amaravatiOverrides || {}).length}
          </span>
        </div>
      </section>

      {/* Live All-AP Statewide Project Override Editor (Upstash Redis) */}
      <section className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <span className="ap-eyebrow">ALL-AP FLAGSHIP PROJECTS LIVE OVERRIDE (AUTO-PILOT + MANUAL)</span>
            <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>Update Any Statewide Project % &amp; Stage</h2>
          </div>
          <Link href="/projects" className="ap-chip-btn">
            View Live /projects ↗
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
            Select AP Mega-Project
            <select
              className="ap-select"
              value={stProjectId}
              onChange={(e) => {
                const nextId = e.target.value;
                setStProjectId(nextId);
                const ov = st?.statewideOverrides?.[nextId];
                const base = STATEWIDE_PROJECT_PORTFOLIO.find((p) => p.id === nextId);
                setStPct(ov ? ov.progressPct : base?.progressPct ?? 50);
                setStStage(ov?.stage || base?.stage || 'Active Execution');
                setStNote(ov?.weeklyNote || '');
              }}
            >
              {STATEWIDE_PROJECT_PORTFOLIO.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({st?.statewideOverrides?.[p.id]?.progressPct ?? p.progressPct}%)
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
            Progress % (0–100)
            <input
              type="number"
              min={0}
              max={100}
              className="ap-input"
              value={stPct}
              onChange={(e) => setStPct(Math.max(0, Math.min(100, Number(e.target.value))))}
            />
          </label>

          <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
            Execution Stage
            <input
              type="text"
              className="ap-input"
              value={stStage}
              onChange={(e) => setStStage(e.target.value)}
            />
          </label>
        </div>

        <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
          Latest Milestone / Auto-Detected Headline
          <input
            type="text"
            className="ap-input"
            placeholder="e.g. Polavaram diaphragm wall milestone cleared; steel works ongoing"
            value={stNote}
            onChange={(e) => setStNote(e.target.value)}
          />
        </label>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            disabled={busy}
            className="ap-btn ap-btn-teal"
            onClick={() =>
              runAdminAction(
                {
                  action: 'updateStatewideProject',
                  projectId: stProjectId,
                  progressPct: stPct,
                  stage: stStage,
                  weeklyNote: stNote,
                },
                'Saved live statewide project override to Upstash Redis'
              )
            }
          >
            Save Statewide Update
          </button>
          {st?.statewideOverrides?.[stProjectId] && (
            <button
              type="button"
              disabled={busy}
              className="ap-btn"
              onClick={() =>
                runAdminAction({ action: 'resetStatewideProject', projectId: stProjectId }, 'Reset statewide project to baseline dataset')
              }
            >
              Reset Statewide Override
            </button>
          )}
          <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>
            Active statewide overrides: {Object.keys(st?.statewideOverrides || {}).length}
          </span>
        </div>
      </section>

      {/* Editorial Workflow Shortcuts */}
      <section className="ap-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
        <div>
          <span className="ap-eyebrow">EXISTING EDITORIAL PIPELINE QUEUES</span>
          <h2 style={{ margin: '2px 0 0', fontSize: 19 }}>All Admin Workflows</h2>
        </div>
        <div className="ap-grid-3">
          {EDITORIAL_QUEUES.map((q) => (
            <Link key={q.href} href={q.href} className="ap-card" style={{ padding: 14, textDecoration: 'none', color: 'inherit', display: 'grid', gap: 4 }}>
              <strong style={{ fontSize: 15, color: 'var(--ap-teal-dark)' }}>{q.title} →</strong>
              <span style={{ fontSize: 12.5, color: 'var(--ap-muted)' }}>{q.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent AI Logs */}
      {tel?.recentAiLogs && tel.recentAiLogs.length > 0 && (
        <section className="ap-card" style={{ padding: 20 }}>
          <span className="ap-eyebrow">AUDIT TELEMETRY</span>
          <h2 style={{ margin: '2px 0 12px', fontSize: 19 }}>Recent AI Calls ({tel.recentAiLogs.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Time (UTC)</th>
                  <th>Route</th>
                  <th>Engine</th>
                  <th>Cache</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {tel.recentAiLogs.slice(0, 15).map((log, idx) => (
                  <tr key={`${log.ts}-${idx}`}>
                    <td>{log.ts.slice(11, 19)}</td>
                    <td><code>/{log.route}</code></td>
                    <td>{log.engine}</td>
                    <td>{log.cached ? 'HIT ✓' : 'MISS'}</td>
                    <td>{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
