import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type NewsItem = {
  id: string;
  title: string;
  url: string;
  source: string;
  published: string | null;
  category: string;
};

export async function GET(req: NextRequest) {
  const district = (req.nextUrl.searchParams.get('district') || '').trim().toLowerCase();
  try {
    const origin = new URL(req.url).origin;
    const res = await fetch(`${origin}/api/ap-pulse`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error('Pulse unavailable');
    const payload = await res.json();
    const all: NewsItem[] = payload.news || [];
    const items = district ? all.filter((n) => n.title.toLowerCase().includes(district)) : all;

    const buckets: Record<string, NewsItem[]> = {
      investments: [],
      projects: [],
      schemes: [],
      summits: [],
      general: [],
    };
    for (const item of items) {
      const key = buckets[item.category] ? item.category : 'general';
      buckets[key].push(item);
    }

    const takeaways = [
      buckets.investments.length ? `${buckets.investments.length} investment/MoU headlines (${buckets.investments[0].title})` : null,
      buckets.projects.length ? `${buckets.projects.length} infrastructure/Amaravati/port headlines (${buckets.projects[0].title})` : null,
      buckets.schemes.length ? `${buckets.schemes.length} welfare/scheme headlines (${buckets.schemes[0].title})` : null,
      buckets.summits.length ? `${buckets.summits.length} summit/conference headlines (${buckets.summits[0].title})` : null,
    ].filter(Boolean);

    return NextResponse.json({
      total: items.length,
      district: district || 'Statewide',
      takeaways,
      counts: Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v.length])),
      topStories: items.slice(0, 6),
      generatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      total: 0,
      district: district || 'Statewide',
      takeaways: ['Live RSS digest is temporarily unavailable; curated AP knowledge remains active.'],
      counts: {},
      topStories: [],
      generatedAt: new Date().toISOString(),
    });
  }
}
