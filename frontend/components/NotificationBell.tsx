'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';

type AlertItem = {
  id: string;
  kind: 'Weather' | 'News';
  title: string;
  detail: string;
  href: string;
  priority: 'high' | 'normal';
};

export default function NotificationBell() {
  const { selectedDistrict, watchlist, setSelectedDistrict } = useDistrictFilter();
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    const watchedNames = new Set(watchlist.filter((w) => w.kind === 'District').map((w) => w.title));
    if (selectedDistrict) watchedNames.add(selectedDistrict);

    Promise.all([
      fetch('/api/ap-weather?mode=grid').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/ap-pulse').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([wJson, nJson]) => {
      if (cancelled) return;
      const next: AlertItem[] = [];

      if (Array.isArray(wJson?.items)) {
        for (const row of wJson.items) {
          const isImportant =
            row.advisory?.level === 'Alert' ||
            row.advisory?.level === 'Watch' ||
            (watchedNames.size > 0 && watchedNames.has(row.district));
          if (isImportant) {
            next.push({
              id: `w-${row.district}`,
              kind: 'Weather',
              title: `${row.district}: ${row.advisory?.tag || row.condition}`,
              detail: `${row.temperatureC ?? '—'}°C · Wind ${row.windKmh ?? '—'} km/h · AQI ${row.usAqi ?? '—'}`,
              href: '/weather',
              priority: row.advisory?.level === 'Alert' ? 'high' : 'normal',
            });
          }
        }
      }

      if (Array.isArray(nJson?.news)) {
        for (const st of nJson.news.slice(0, 3)) {
          next.push({
            id: `n-${st.id}`,
            kind: 'News',
            title: st.title,
            detail: st.source || 'AP Publisher Feed',
            href: '/news',
            priority: 'normal',
          });
        }
      }

      setAlerts(next.slice(0, 8));
    });

    return () => {
      cancelled = true;
    };
  }, [selectedDistrict, watchlist]);

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ap-chip-btn"
        aria-expanded={open}
        title="Live AP Weather & News Alerts"
      >
        🔔 {alerts.length > 0 ? alerts.length : '0'}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Live AP Notifications"
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 8px)',
            width: 'min(360px, 88vw)',
            background: 'var(--ap-surface)',
            color: 'var(--ap-ink)',
            border: '1px solid var(--ap-line-strong)',
            borderRadius: 16,
            boxShadow: 'var(--ap-shadow-lg)',
            padding: 14,
            zIndex: 60,
            display: 'grid',
            gap: 10,
            maxHeight: '70vh',
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 13 }}>AP Live Telemetry &amp; Alerts</strong>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--ap-muted)', fontSize: 13 }}
            >
              ✕
            </button>
          </div>

          {alerts.length === 0 ? (
            <p style={{ margin: 0, fontSize: 12, color: 'var(--ap-muted)' }}>
              No severe advisories active right now across 28 districts.
            </p>
          ) : (
            alerts.map((a) => (
              <Link
                key={a.id}
                href={a.href}
                onClick={() => {
                  if (a.kind === 'Weather') {
                    const dist = a.title.split(':')[0];
                    if (dist) setSelectedDistrict(dist);
                  }
                  setOpen(false);
                }}
                style={{
                  display: 'grid',
                  gap: 2,
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: '1px solid var(--ap-line)',
                  background: a.priority === 'high' ? 'rgba(239,68,68,0.08)' : 'transparent',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 800, color: a.kind === 'Weather' ? '#0d9488' : '#0284c7' }}>
                  {a.kind.toUpperCase()} {a.priority === 'high' ? '· ADVISORY' : ''}
                </span>
                <strong style={{ fontSize: 12.5, lineHeight: 1.35 }}>{a.title}</strong>
                <span style={{ fontSize: 11, color: 'var(--ap-muted)' }}>{a.detail}</span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
