'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import APDaily from '../../components/APDaily';
import BriefingHistory from '../../components/BriefingHistory';
import { useDistrictFilter } from '../../components/DistrictContext';

type NewsTab = 'news' | 'summits' | 'briefings';

function NewsHubInner() {
  const params = useSearchParams();
  const qTab = params.get('tab') as NewsTab | null;
  const { selectedDistrict } = useDistrictFilter();
  const [tab, setTab] = useState<NewsTab>('news');
  const [orders, setOrders] = useState<Array<{ id: string; kind: string; title: string; source: string; url: string; district: string }>>([]);

  useEffect(() => {
    if (qTab && ['news', 'summits', 'briefings'].includes(qTab)) setTab(qTab);
  }, [qTab]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/autopilot/status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && Array.isArray(d?.snapshot?.officialOrders)) {
          setOrders(d.snapshot.officialOrders);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleOrders = selectedDistrict
    ? orders.filter((o) => o.district.toLowerCase() === selectedDistrict.toLowerCase())
    : orders;

  return (
    <main className="ap-portal">
      <div className="ap-tabs" style={{ marginBottom: 18 }}>
        <button type="button" className={`ap-tab-btn ${tab === 'news' ? 'active' : ''}`} onClick={() => setTab('news')}>
          Latest News &amp; Auto-Pilot GOs
        </button>
        <button type="button" className={`ap-tab-btn ${tab === 'summits' ? 'active' : ''}`} onClick={() => setTab('summits')}>
          Events &amp; Summits
        </button>
        <button type="button" className={`ap-tab-btn ${tab === 'briefings' ? 'active' : ''}`} onClick={() => setTab('briefings')}>
          Verified Daily Briefings
        </button>
      </div>

      {tab === 'news' && (
        <div style={{ display: 'grid', gap: 18 }}>
          {visibleOrders.length > 0 && (
            <section className="ap-card" style={{ padding: 18, display: 'grid', gap: 10 }}>
              <span className="ap-eyebrow">AUTO-PILOT OFFICIAL ORDERS &amp; TENDERS ({visibleOrders.length})</span>
              <div className="ap-grid-3">
                {visibleOrders.slice(0, 6).map((o) => (
                  <a
                    key={o.id}
                    href={o.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--ap-line)',
                      textDecoration: 'none',
                      color: 'inherit',
                      display: 'grid',
                      gap: 4,
                    }}
                  >
                    <span style={{ fontSize: 10.5, fontWeight: 800, color: '#0f766e' }}>
                      {o.kind} · {o.district}
                    </span>
                    <strong style={{ fontSize: 13 }}>{o.title}</strong>
                    <small style={{ color: 'var(--ap-muted)' }}>{o.source} ↗</small>
                  </a>
                ))}
              </div>
            </section>
          )}
          <APDaily section="news" embedded />
        </div>
      )}

      {tab === 'summits' && <APDaily section="summits" embedded />}
      {tab === 'briefings' && <BriefingHistory embedded />}
    </main>
  );
}

export default function NewsPage() {
  return (
    <Suspense fallback={<main className="ap-portal">Loading AP News &amp; Briefings…</main>}>
      <NewsHubInner />
    </Suspense>
  );
}
