import React from 'react';

interface APLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Custom APDI Emblem:
 * Midnight navy-to-teal squircle framing a Bay of Bengal golden sunrise,
 * Satavahana radial crest, twin Krishna-Godavari river ribbons, and a satellite orbital arc.
 */
export default function APLogo({ size = 40, animated = true, className = '' }: APLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`ap-logo-svg ${animated ? 'ap-logo-animated' : ''} ${className}`.trim()}
      aria-label="Andhra Pradesh Development Intelligence Emblem"
      role="img"
    >
      <defs>
        <linearGradient id="apBgGrad" x1="12" y1="8" x2="118" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#04111d" />
          <stop offset="52%" stopColor="#0b4f5c" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="apSunGrad" x1="64" y1="26" x2="64" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id="apWaveGrad" x1="18" y1="84" x2="110" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="50%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {/* Outer Squircle Badge */}
      <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#apBgGrad)" />
      <rect
        x="5"
        y="5"
        width="118"
        height="118"
        rx="27"
        stroke="rgba(94, 234, 212, 0.42)"
        strokeWidth="2"
      />

      {/* Subtle Geospatial Coordinate Crosshair */}
      <circle cx="64" cy="64" r="44" stroke="rgba(125, 211, 252, 0.16)" strokeWidth="1" strokeDasharray="4 4" />
      <ellipse
        cx="64"
        cy="60"
        rx="48"
        ry="20"
        transform="rotate(-18 64 60)"
        stroke="rgba(94, 234, 212, 0.42)"
        strokeWidth="1.5"
        strokeDasharray="18 6 4 6"
      />

      {/* Amaravati Sunrise Dome & Rays */}
      <path d="M64 20L67.5 30H60.5L64 20Z" fill="#fde68a" />
      <path d="M40 28L47 36L41 40L40 28Z" fill="#fcd34d" opacity="0.85" />
      <path d="M88 28L87 40L81 36L88 28Z" fill="#fcd34d" opacity="0.85" />
      <circle cx="64" cy="56" r="19" fill="url(#apSunGrad)" />
      <circle cx="64" cy="56" r="11" fill="#fef3c7" opacity="0.28" />

      {/* Twin Krishna-Godavari Delta & Bay Waves */}
      <path
        d="M22 79C35 69 48 69 64 78C80 87 93 87 106 76"
        stroke="url(#apWaveGrad)"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M26 93C39 85 51 86 64 93C77 100 90 100 102 91"
        stroke="#7dd3fc"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.82"
      />

      {/* AI Satellite Apex Node */}
      <circle cx="99" cy="36" r="4.5" fill="#5eead4" />
      <circle cx="99" cy="36" r="8" stroke="#5eead4" strokeOpacity="0.4" strokeWidth="1.5" />

      {/* Crisp Monogram Anchor */}
      <text
        x="64"
        y="61"
        textAnchor="middle"
        fill="#04111d"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="16"
        letterSpacing="0.5"
      >
        AP
      </text>
      <text
        x="64"
        y="112"
        textAnchor="middle"
        fill="#ccfbf1"
        fontFamily="ui-monospace, SFMono-Regular, monospace"
        fontWeight="800"
        fontSize="10"
        letterSpacing="2.4"
      >
        2047
      </text>
    </svg>
  );
}
