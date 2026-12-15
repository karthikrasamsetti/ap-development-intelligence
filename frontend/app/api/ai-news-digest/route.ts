import { NextRequest, NextResponse } from 'next/server';
import { buildCacheKey, getCachedJson, setCachedJson } from '@/lib/cacheStore';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from '@/lib/rateLimit';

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
  const rl = await checkRateLimit({
    scope: 'public-digest',
    identifier: hashClientIp(getClientIp(req)),
    limit: 60,
    windowSec: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${rl.retryAfterSec}s.` },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const district = (req.nextUrl.searchParams.get('district') || '').trim().toLowerCase();
  const cacheKey = buildCacheKey('news-digest', { district });
  const cached = await getCachedJson<Record<string, unknown>>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      headers: { ...rateLimitHeaders(rl), 'X-Cache': 'HIT', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  }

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

    const digestPayload = {
      total: items.length,
      district: district || 'Statewide',
      takeaways,
      counts: Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v.length])),
      topStories: items.slice(0, 6),
      generatedAt: new Date().toISOString(),
    };
    await setCachedJson(cacheKey, digestPayload, 600);

    return NextResponse.json(digestPayload, {
      headers: { ...rateLimitHeaders(rl), 'X-Cache': 'MISS', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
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
