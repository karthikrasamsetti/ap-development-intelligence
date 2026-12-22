import fs from 'fs';
import path from 'path';
import type { NextConfig } from 'next';

// Hydrate server env from repository root ../.env when running from frontend/
try {
  const rootEnv = path.resolve(process.cwd(), '../.env');
  if (fs.existsSync(rootEnv)) {
    for (const line of fs.readFileSync(rootEnv, 'utf8').split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq <= 0) continue;
      const k = t.slice(0, eq).trim();
      let v = t.slice(eq + 1).trim();
      if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) {
        v = v.slice(1, -1);
      }
      if (k && !process.env[k] && v) {
        process.env[k] = v;
      }
    }
  }
} catch {
  // ignore when root .env is absent (e.g., cloud deploys)
}

const isDev = process.env.NODE_ENV !== 'production';

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https://server.arcgisonline.com https://*.wikimedia.org https://*.wikipedia.org https://live.staticflickr.com https://*.staticflickr.com https://images.unsplash.com https://api.openverse.org",
  "connect-src 'self' https://api.open-meteo.com https://air-quality-api.open-meteo.com https://server.arcgisonline.com https://*.wikimedia.org https://*.wikipedia.org https://api.openverse.org",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.wikimedia.org' },
      { protocol: 'https', hostname: 'live.staticflickr.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  async redirects() {
    return [
      { source: '/ask-ap', destination: '/ai-agents', permanent: true },
      { source: '/ask-verified', destination: '/ai-agents', permanent: true },
      { source: '/ai-lab', destination: '/ai-agents?tab=simulator', permanent: true },
      { source: '/notebook', destination: '/ai-agents?tab=notebook', permanent: true },
      { source: '/ap-map', destination: '/districts?tab=map', permanent: true },
      { source: '/compare', destination: '/districts?tab=compare', permanent: true },
      { source: '/horizon-3d', destination: '/districts?tab=3d', permanent: true },
      { source: '/directory', destination: '/districts?tab=towns', permanent: true },
      { source: '/investments', destination: '/projects?tab=2047', permanent: true },
      { source: '/future-ap', destination: '/projects?tab=2047', permanent: true },
      { source: '/public-impact', destination: '/schemes?tab=impact', permanent: true },
      { source: '/briefing', destination: '/news?tab=briefings', permanent: true },
      { source: '/briefing-history', destination: '/news?tab=briefings', permanent: true },
      { source: '/events', destination: '/news?tab=summits', permanent: true },
      { source: '/reports', destination: '/sources', permanent: true },
      { source: '/updates', destination: '/sources', permanent: true },
      { source: '/showcase', destination: '/', permanent: true },
      { source: '/daily-report', destination: '/news', permanent: true },
      { source: '/intelligence', destination: '/news', permanent: true },
      { source: '/opportunities', destination: '/projects', permanent: true },
      { source: '/monitor', destination: '/admin', permanent: true },
      { source: '/discovery', destination: '/admin', permanent: true },
      { source: '/review', destination: '/admin', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: cspDirectives },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
      {
        source: '/api/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
        ],
      },
    ];
  },
};

export default nextConfig;
