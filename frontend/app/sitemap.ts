import type { MetadataRoute } from 'next';

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');

const PUBLIC_ROUTES = [
  '/',
  '/showcase',
  '/analytics',
  '/constituencies',
  '/directory',
  '/gallery',
  '/districts',
  '/encyclopedia',
  '/ap-map',
  '/horizon-3d',
  '/weather',
  '/water-grid',
  '/tourism',
  '/economy',
  '/future-ap',
  '/schemes',
  '/amaravati',
  '/investments',
  '/projects',
  '/public-impact',
  '/compare',
  '/uae',
  '/ai-agents',
  '/ai-lab',
  '/notebook',
  '/sources',
  '/news',
  '/briefing-history',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${BASE}${route}`,
    lastModified: now,
    changeFrequency: route === '/' || route === '/weather' || route === '/news' ? 'hourly' : 'daily',
    priority: route === '/' || route === '/showcase' ? 1 : 0.8,
  }));
}
