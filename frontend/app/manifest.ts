import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Andhra Pradesh Development Intelligence & Atlas',
    short_name: 'APDI Atlas',
    description:
      'Andhra Pradesh Encyclopedia (History, Present & Future 2047), 28-District Satellite GIS, 175 Constituencies, APTDC Tourism & Multi-Agent AI.',
    start_url: '/',
    display: 'standalone',
    background_color: '#07141f',
    theme_color: '#0d9488',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
