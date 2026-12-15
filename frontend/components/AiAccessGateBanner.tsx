'use client';

import { FormEvent, useState } from 'react';
import { getStoredAiPasskey, setStoredAiPasskey } from '../lib/aiClientAuth';

export default function AiAccessGateBanner({
  errorMessage,
  onUnlocked,
}: {
  errorMessage: string;
  onUnlocked?: () => void;
}) {
  const [passkey, setPasskey] = useState(() => getStoredAiPasskey());
  const [reqOpen, setReqOpen] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [reason, setReason] = useState('');
  const [reqStatus, setReqStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const needsApproval = /passkey|approval|admin|restricted|paused/i.test(errorMessage);
  if (!needsApproval) return null;

  function applyPasskey(e: FormEvent) {
    e.preventDefault();
    setStoredAiPasskey(passkey);
    if (onUnlocked) onUnlocked();
  }

  async function submitAccessRequest(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setReqStatus('');
    try {
      const r = await fetch('/api/ai-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, reason }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not submit request');
      setReqStatus(d.message || 'Submitted! Ask Admin for your Passkey.');
      setName('');
      setContact('');
      setReason('');
    } catch (err) {
      setReqStatus(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="ap-card"
      style={{
        padding: 14,
        borderColor: 'rgba(13, 148, 136, 0.45)',
        background: 'rgba(13, 148, 136, 0.08)',
        display: 'grid',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <strong style={{ fontSize: 13 }}>🔑 AI Access Controlled by Admin</strong>
        <button
          type="button"
          onClick={() => setReqOpen((v) => !v)}
          className="ap-chip-btn"
          style={{ padding: '4px 10px', fontSize: 11.5 }}
        >
          {reqOpen ? 'Hide Request Form' : 'Request AI Access'}
        </button>
      </div>

      <form onSubmit={applyPasskey} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          type="password"
          value={passkey}
          onChange={(e) => setPasskey(e.target.value)}
          placeholder="Paste Admin Passkey (APDI-AI-...)"
          aria-label="AI Access Passkey"
          className="ap-input"
          style={{ flex: 1, minWidth: 180, padding: '7px 10px', fontSize: 12.5 }}
        />
        <button type="submit" className="ap-chip-btn primary">
          Unlock AI
        </button>
      </form>

      {reqOpen && (
        <form onSubmit={submitAccessRequest} style={{ display: 'grid', gap: 8, paddingTop: 4 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="ap-input"
              style={{ padding: '7px 10px', fontSize: 12.5 }}
            />
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email or Handle (optional)"
              className="ap-input"
              style={{ padding: '7px 10px', fontSize: 12.5 }}
            />
          </div>
          <input
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="What AP topic or research do you want AI access for?"
            className="ap-input"
            style={{ padding: '7px 10px', fontSize: 12.5 }}
          />
          <button type="submit" disabled={busy} className="ap-btn ap-btn-teal" style={{ width: 'fit-content' }}>
            {busy ? 'Sending…' : 'Send Access Request to Admin'}
          </button>
          {reqStatus && (
            <small style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>{reqStatus}</small>
          )}
        </form>
      )}
    </div>
  );
}
