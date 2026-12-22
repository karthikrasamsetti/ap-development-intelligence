import React from 'react';

interface APLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Refined APDI Civic Architectural Emblem:
 * Matte obsidian frame with bronze hairline, stepped Amaravati stupa-capitol silhouette,
 * and coastal baseline — designed for crisp editorial legibility from 16px to 128px.
 */
export default function APLogo({ size = 38, animated = true, className = '' }: APLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`ap-logo-svg ${animated ? 'ap-logo-animated' : ''} ${className}`.trim()}
      aria-label="Andhra Pradesh Development Intelligence Emblem"
      role="img"
    >
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#0b1220" />
      <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="13.25" stroke="rgba(217, 160, 91, 0.38)" strokeWidth="1.5" />

      {/* Subtle latitude meridian */}
      <path d="M14 42C24 37.5 40 37.5 50 42" stroke="#0d9488" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 47.5H46" stroke="rgba(226, 232, 240, 0.24)" strokeWidth="1.5" strokeLinecap="round" />

      {/* Stepped Amaravati Civic Stupa / Capitol Spire */}
      <path
        d="M21 36L32 16L43 36"
        stroke="#f8fafc"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 36L32 23.5L38 36"
        stroke="rgba(248, 250, 252, 0.62)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="32" y1="16" x2="32" y2="36" stroke="rgba(248, 250, 252, 0.35)" strokeWidth="1.4" />
      <circle cx="32" cy="13" r="2.2" fill="#d97706" />
    </svg>
  );
}
