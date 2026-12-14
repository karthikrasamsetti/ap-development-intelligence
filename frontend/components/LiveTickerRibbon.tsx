'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';

type TickerItem = {
  id: string;
  tag: string;
  text: string;
  href: string;
};

const BASE_ITEMS: TickerItem[] = [
  { id: 't1', tag: '2047', text: 'Swarna Andhra @ 2047 Target: $2.4T Economy · 48.8 GW Clean Energy', href: '/ai-lab' },
  { id: 't2', tag: 'QUANTUM', text: 'Amaravati Quantum Valley (IBM · TCS · L&T) & Deep-Tech Hub', href: '/future-ap' },
  { id: 't3', tag: 'ELECTORAL', text: '2024 Mandate: 175 Assembly (NDA 164 · YSRCP 11) + 25 Lok Sabha', href: '/constituencies' },
  { id: 't4', tag: 'TOURISM', text: 'APTDC: Araku Valley, Gandikota, Tirumala & Konaseema Eco Circuits', href: '/tourism' },
];

export default function LiveTickerRibbon() {
  const { selectedDistrict } = useDistrictFilter();
  const [liveNews, setLiveNews] = useState<TickerItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ap-pulse')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancelled || !Array.isArray(j?.news)) return;
        const distLower = selectedDistrict.toLowerCase();
        const filtered = j.news.filter(
          (n: { title?: string }) => !distLower || (n.title || '').toLowerCase().includes(distLower)
        );
        const pick = (filtered.length > 0 ? filtered : j.news).slice(0, 4).map(
          (n: { id: string; title: string; source?: string }) => ({
            id: `n-${n.id}`,
            tag: 'LIVE PULSE',
            text: `${n.title}${n.source ? ` (${n.source})` : ''}`,
            href: '/news',
          })
        );
        setLiveNews(pick);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedDistrict]);

  const items = liveNews.length > 0 ? [...liveNews, ...BASE_ITEMS] : BASE_ITEMS;
  const doubled = [...items, ...items];

  return (
    <div className="ap-ticker-bar no-print" aria-label="Andhra Pradesh Live Telemetry Ticker">
      <div className="ap-ticker-track">
        {doubled.map((item, idx) => (
          <Link key={`${item.id}-${idx}`} href={item.href} className="ap-ticker-item">
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                padding: '1px 7px',
                borderRadius: 999,
                background: 'rgba(13,148,136,0.16)',
                color: 'var(--ap-teal-dark)',
              }}
            >
              {item.tag}
            </span>
            <span>{item.text}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
