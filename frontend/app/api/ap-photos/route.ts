import { NextRequest, NextResponse } from 'next/server';
import { buildCacheKey, getCachedJson, setCachedJson } from '@/lib/cacheStore';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from '@/lib/rateLimit';
import { getDistrictMedia, resolvePhotoQuery, type LivePhotoItem } from '../../../lib/apMedia';

export const dynamic = 'force-dynamic';

const PRESET_QUERIES: Record<string, { query: string; wikiTitle: string }> = {
  vizagCoast: { query: 'RK Beach Visakhapatnam coastline port', wikiTitle: 'Visakhapatnam' },
  amaravatiFuture: { query: 'Amaravati Vijayawada Krishna river Andhra Pradesh', wikiTitle: 'Amaravati' },
  amaravatiStupa: { query: 'Amaravati Stupa Buddhist Andhra Pradesh', wikiTitle: 'Amaravati_Mahachaitya' },
  arakuValley: { query: 'Araku Valley Eastern Ghats coffee plantations', wikiTitle: 'Araku_Valley' },
  quantumHydrogen: { query: 'Visakhapatnam port solar wind power Andhra Pradesh', wikiTitle: 'Visakhapatnam_Port' },
  gandikotaCanyon: { query: 'Gandikota fort gorge Penna river', wikiTitle: 'Gandikota' },
  tirumalaSunrise: { query: 'Tirumala Venkateswara Temple hills', wikiTitle: 'Venkateswara_Temple,_Tirumala' },
  konaseemaDelta: { query: 'Konaseema coconut Godavari backwaters', wikiTitle: 'Konaseema' },
  lepakshiHeritage: { query: 'Lepakshi Veerabhadra temple Nandi monolith', wikiTitle: 'Lepakshi' },
  polavaram: { query: 'Polavaram dam Godavari Andhra Pradesh', wikiTitle: 'Polavaram_Project' },
  srisailam: { query: 'Srisailam Dam Krishna river Andhra Pradesh', wikiTitle: 'Srisailam_Dam' },
  'nagarjuna-sagar': { query: 'Nagarjuna Sagar Dam Krishna river', wikiTitle: 'Nagarjuna_Sagar_Dam' },
  prakasam: { query: 'Prakasam Barrage Vijayawada Krishna river', wikiTitle: 'Prakasam_Barrage' },
  dowleswaram: { query: 'Dowleswaram Barrage Godavari Rajahmundry', wikiTitle: 'Dowleswaram_Barrage' },
  somasila: { query: 'Somasila Dam Nellore Penna river', wikiTitle: 'Somasila_Dam' },
  tourism_tirupati: { query: 'Tirumala Venkateswara Temple Andhra Pradesh', wikiTitle: 'Venkateswara_Temple,_Tirumala' },
  tourism_araku: { query: 'Araku Valley Borra Caves Andhra Pradesh', wikiTitle: 'Borra_Caves' },
  tourism_gandikota: { query: 'Gandikota fort gorge Andhra Pradesh', wikiTitle: 'Gandikota' },
  tourism_lepakshi: { query: 'Lepakshi temple Nandi Andhra Pradesh', wikiTitle: 'Lepakshi' },
  tourism_srisailam: { query: 'Srisailam dam temple Andhra Pradesh', wikiTitle: 'Srisailam' },
};

const USER_AGENT = 'APDI-Atlas/2.1 (https://ap-development-intelligence.vercel.app; educational-atlas)';

type CommonsPage = {
  title?: string;
  imageinfo?: {
    thumburl?: string;
    descriptionurl?: string;
    extmetadata?: {
      LicenseShortName?: { value: string };
      Artist?: { value: string };
      ObjectName?: { value: string };
    };
  }[];
};

function cleanText(raw?: string, max = 120): string {
  return (raw || '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function isAllowedHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

async function fetchWikimediaCommons(query: string, limit = 8, district?: string): Promise<LivePhotoItem[]> {
  try {
    const search = new URL('https://commons.wikimedia.org/w/api.php');
    search.searchParams.set('action', 'query');
    search.searchParams.set('generator', 'search');
    search.searchParams.set('gsrsearch', `filetype:bitmap ${query}`);
    search.searchParams.set('gsrnamespace', '6');
    search.searchParams.set('gsrlimit', String(Math.min(18, Math.max(limit * 2, 8))));
    search.searchParams.set('prop', 'imageinfo');
    search.searchParams.set('iiprop', 'url|extmetadata');
    search.searchParams.set('iiurlwidth', '960');
    search.searchParams.set('format', 'json');
    search.searchParams.set('origin', '*');
    const r = await fetch(search.toString(), {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6500),
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!r.ok) return [];
    const data = await r.json();
    const pages = Object.values((data.query?.pages || {}) as Record<string, CommonsPage>);
    const items: LivePhotoItem[] = [];
    for (const p of pages) {
      const im = p.imageinfo?.[0];
      const license = cleanText(im?.extmetadata?.LicenseShortName?.value, 60);
      if (
        im?.thumburl &&
        im.descriptionurl &&
        isAllowedHttpUrl(im.thumburl) &&
        isAllowedHttpUrl(im.descriptionurl) &&
        /CC BY|CC0|Public domain|PD-/i.test(license)
      ) {
        const title = cleanText(im.extmetadata?.ObjectName?.value || p.title?.replace(/^File:/, '').replace(/\.\w+$/, ''), 90);
        items.push({
          id: `commons-${items.length}-${title.slice(0, 18)}`,
          url: im.thumburl,
          pageUrl: im.descriptionurl,
          title: title || query,
          source: 'Wikimedia Commons',
          license,
          artist: cleanText(im.extmetadata?.Artist?.value, 100) || 'Wikimedia Commons contributor',
          district,
        });
        if (items.length >= limit) break;
      }
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchWikipediaLead(wikiTitle: string, district?: string): Promise<LivePhotoItem | null> {
  if (!wikiTitle) return null;
  try {
    const endpoint = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`;
    const r = await fetch(endpoint, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!r.ok) return null;
    const data = await r.json();
    const imgUrl = data?.thumbnail?.source || data?.originalimage?.source;
    const pageUrl = data?.content_urls?.desktop?.page;
    if (!isAllowedHttpUrl(imgUrl) || !isAllowedHttpUrl(pageUrl)) return null;
    return {
      id: `wiki-${wikiTitle}`,
      url: imgUrl,
      pageUrl,
      title: cleanText(data.title, 90) || wikiTitle.replace(/_/g, ' '),
      source: 'Wikipedia',
      license: 'Wikipedia / CC BY-SA',
      artist: 'Wikipedia Encyclopedia Visual',
      district,
    };
  } catch {
    return null;
  }
}

async function fetchOpenversePhotos(query: string, limit = 4, district?: string): Promise<LivePhotoItem[]> {
  try {
    const u = new URL('https://api.openverse.org/v1/images/');
    u.searchParams.set('q', query);
    u.searchParams.set('license_type', 'all-cc');
    u.searchParams.set('page_size', String(Math.min(8, limit)));
    const r = await fetch(u.toString(), {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5500),
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!r.ok) return [];
    const data = await r.json();
    const rows = Array.isArray(data?.results) ? data.results : [];
    const items: LivePhotoItem[] = [];
    for (const row of rows) {
      const url = row.thumbnail || row.url;
      const pageUrl = row.foreign_landing_url || row.url;
      if (isAllowedHttpUrl(url) && isAllowedHttpUrl(pageUrl)) {
        items.push({
          id: `openverse-${row.id || items.length}`,
          url,
          pageUrl,
          title: cleanText(row.title, 90) || query,
          source: 'Openverse',
          license: cleanText(`${row.license || 'CC'} ${row.license_version || ''}`, 40).toUpperCase(),
          artist: cleanText(row.creator, 90) || 'Openverse contributor',
          district,
        });
      }
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchWikipediaSearchImages(query: string, limit = 6, district?: string): Promise<LivePhotoItem[]> {
  try {
    const search = new URL('https://en.wikipedia.org/w/api.php');
    search.searchParams.set('action', 'query');
    search.searchParams.set('generator', 'search');
    search.searchParams.set('gsrsearch', query);
    search.searchParams.set('gsrlimit', String(Math.min(12, Math.max(limit * 2, 6))));
    search.searchParams.set('prop', 'pageimages|info');
    search.searchParams.set('inprop', 'url');
    search.searchParams.set('piprop', 'thumbnail');
    search.searchParams.set('pithumbsize', '960');
    search.searchParams.set('format', 'json');
    search.searchParams.set('origin', '*');
    const r = await fetch(search.toString(), {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5500),
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!r.ok) return [];
    const data = await r.json();
    const pages = Object.values((data.query?.pages || {}) as Record<string, { title?: string; fullurl?: string; thumbnail?: { source?: string } }>);
    const items: LivePhotoItem[] = [];
    for (const p of pages) {
      const thumb = p.thumbnail?.source;
      const pageUrl = p.fullurl;
      if (isAllowedHttpUrl(thumb) && isAllowedHttpUrl(pageUrl) && thumb && pageUrl) {
        const title = cleanText(p.title, 90) || query;
        items.push({
          id: `wiki-search-${items.length}-${title.slice(0, 16)}`,
          url: thumb,
          pageUrl,
          title,
          source: 'Wikipedia',
          license: 'Wikipedia / CC BY-SA',
          artist: 'Wikipedia Encyclopedia Visual',
          district,
        });
        if (items.length >= limit) break;
      }
    }
    return items;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const rl = await checkRateLimit({
    scope: 'public-photos',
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

  const sp = req.nextUrl.searchParams;
  const district = (sp.get('district') || '').trim();
  const topic = (sp.get('topic') || sp.get('q') || '').trim();
  const limit = Math.min(12, Math.max(2, Number(sp.get('limit') || '6') || 6));

  const cacheKey = buildCacheKey('photos', {
    mode: district || topic || sp.has('limit') ? 'query' : 'presets',
    district,
    topic,
    limit,
  });
  const cached = await getCachedJson<Record<string, unknown>>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      headers: {
        ...rateLimitHeaders(rl),
        'X-Cache': 'HIT',
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      },
    });
  }

  // Dynamic query mode (?district=... or ?topic=... or ?q=...)
  if (district || topic || sp.has('limit')) {
    const resolved = resolvePhotoQuery(district, topic);
    const [wikiHero, commonsList] = await Promise.all([
      fetchWikipediaLead(resolved.wikiTitle, district || undefined),
      fetchWikimediaCommons(resolved.query, limit, district || undefined),
    ]);

    const combined: LivePhotoItem[] = [];
    const seen = new Set<string>();
    const pushUnique = (item: LivePhotoItem | null) => {
      if (!item || seen.has(item.url)) return;
      seen.add(item.url);
      combined.push(item);
    };

    pushUnique(wikiHero);
    commonsList.forEach((c) => pushUnique(c));

    if (combined.length < Math.min(4, limit)) {
      const [wikiExtra, ov] = await Promise.all([
        fetchWikipediaSearchImages(resolved.query, limit - combined.length, district || undefined),
        fetchOpenversePhotos(resolved.query, limit - combined.length, district || undefined),
      ]);
      wikiExtra.forEach((c) => pushUnique(c));
      ov.forEach((c) => pushUnique(c));
    }

    // Offline / blocked fallback so gallery never renders broken/empty
    if (combined.length === 0) {
      const fallbackPath = getDistrictMedia(district || 'Visakhapatnam');
      pushUnique({
        id: `local-fallback-${district || 'ap'}`,
        url: fallbackPath,
        pageUrl: '/gallery',
        title: `${district || 'Andhra Pradesh'} Illustrative Visual`,
        source: 'APDI Local Visual',
        license: 'APDI Local Asset',
        artist: 'APDI Studio',
        district: district || undefined,
      });
    }

    const payload = {
      photos: combined.slice(0, limit),
      queryUsed: resolved.query,
      wikiTitle: resolved.wikiTitle,
      sources: Array.from(new Set(combined.map((c) => c.source))),
      note: 'Multi-source CC-licensed photography fetched from Wikimedia Commons, Wikipedia REST & Openverse with attribution metadata.',
    };
    await setCachedJson(cacheKey, payload, 1800);

    return NextResponse.json(payload, {
      headers: {
        ...rateLimitHeaders(rl),
        'X-Cache': 'MISS',
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      },
    });
  }

  // Batch preset / backward-compatible preset category map (used by <APSmartImage /> & /tourism)
  const results: Record<string, { url: string; page: string; license: string; artist: string; source: string } | null> = {};
  await Promise.all(
    Object.entries(PRESET_QUERIES).map(async ([cat, cfg]) => {
      const wikiLead = await fetchWikipediaLead(cfg.wikiTitle);
      if (wikiLead) {
        results[cat] = {
          url: wikiLead.url,
          page: wikiLead.pageUrl,
          license: wikiLead.license,
          artist: wikiLead.artist,
          source: wikiLead.source,
        };
        return;
      }
      const list = await fetchWikimediaCommons(cfg.query, 1);
      const first = list[0];
      results[cat] = first
        ? { url: first.url, page: first.pageUrl, license: first.license, artist: first.artist, source: first.source }
        : null;
    })
  );

  const batchPayload = {
    images: results,
    note: 'Real Andhra Pradesh photography from Wikipedia REST & Wikimedia Commons with license attribution.',
  };
  await setCachedJson(cacheKey, batchPayload, 3600);

  return NextResponse.json(batchPayload, {
    headers: {
      ...rateLimitHeaders(rl),
      'X-Cache': 'MISS',
      'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
    },
  });
}
