'use client';

import Link from 'next/link';

interface SourceBadgeProps {
  tier: 'Live API' | 'Statutory Dataset' | 'Official Portal' | 'Illustrative Sim';
  label: string;
  href?: string;
}

export default function SourceBadge({ tier, label, href = '/sources' }: SourceBadgeProps) {
  const palette =
    tier === 'Live API'
      ? { bg: 'rgba(16,185,129,0.14)', border: 'rgba(16,185,129,0.35)', text: '#10b981' }
      : tier === 'Statutory Dataset' || tier === 'Official Portal'
        ? { bg: 'rgba(2,132,199,0.14)', border: 'rgba(2,132,199,0.35)', text: '#38bdf8' }
        : { bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.35)', text: '#fbbf24' };

  return (
    <Link
      href={href}
      title={`Data Provenance: ${tier} — ${label} (Click to inspect all APDI sources)`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        color: palette.text,
        textDecoration: 'none',
      }}
    >
      <span aria-hidden="true">ⓘ</span>
      <span>
        {tier}: {label}
      </span>
    </Link>
  );
}
