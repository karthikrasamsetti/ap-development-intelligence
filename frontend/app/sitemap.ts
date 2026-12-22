import type { MetadataRoute } from 'next';

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');

const PUBLIC_ROUTES = [
  '/',
  '/amaravati',
  '/projects',
  '/districts',
  '/constituencies',
  '/analytics',
  '/economy',
  '/weather',
  '/water-grid',
  '/schemes',
  '/tourism',
  '/encyclopedia',
  '/gallery',
  '/news',
  '/ai-agents',
  '/sources',
  '/uae',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${BASE}${route}`,
    lastModified: now,
    changeFrequency: route === '/' || route === '/weather' || route === '/news' ? 'hourly' : 'daily',
    priority: route === '/' || route === '/amaravati' || route === '/projects' ? 1 : 0.8,
  }));
}
