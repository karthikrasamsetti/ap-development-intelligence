import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type TrackerHeadline = {
  id: string;
  title: string;
  url: string;
  source: string;
  published: string | null;
  topic: string;
};

const AMARAVATI_QUERIES: ReadonlyArray<readonly [string, string]> = [
  ['Capital Works & APCRDA', 'Amaravati capital city APCRDA Secretariat High Court Assembly construction'],
  ['Quantum & Private Campuses', 'Amaravati Quantum Valley VIT SRM BITS XLRI Happy Nest'],
  ['ORR, Bridges & Flood Grid', 'Amaravati Outer Ring Road railway line Kondaveeti Vagu iconic bridge'],
];

function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/\s+/g, ' ')
    .trim();
}

function readTag(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeXml(m[1]) : '';
}

async function fetchRssTopic(topic: string, query: string): Promise<TrackerHeadline[]> {
  try {
    const url =
      'https://news.google.com/rss/search?q=' +
      encodeURIComponent(`${query} when:30d`) +
      '&hl=en-IN&gl=IN&ceid=IN:en';
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6500),
      next: { revalidate: 900 },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
      .slice(0, 10)
      .map((m, idx) => {
        const block = m[1];
        const rawTitle = readTag(block, 'title');
        const source = readTag(block, 'source') || 'Publisher via Google News';
        const title = source && rawTitle.endsWith(' - ' + source) ? rawTitle.slice(0, -source.length - 3) : rawTitle;
        const pub = Date.parse(readTag(block, 'pubDate'));
        return {
          id: `amv-rss-${idx}-${pub || 0}-${title.slice(0, 12)}`,
          title,
          url: readTag(block, 'link'),
          source,
          published: Number.isFinite(pub) ? new Date(pub).toISOString() : null,
          topic,
        };
      })
      .filter((x) => x.title && x.url.startsWith('https://'));
  } catch {
    return [];
  }
}

export async function GET() {
  const backendBase = (process.env.APDI_API_URL || process.env.BACKEND_URL || '').replace(/\/+$/, '');

  const [rssGroups, backendNews, backendDash] = await Promise.all([
    Promise.all(AMARAVATI_QUERIES.map(([topic, q]) => fetchRssTopic(topic, q))),
    (async () => {
      if (!backendBase) return null;
      try {
        const r = await fetch(`${backendBase}/api/v1/public/daily-news?limit=80`, {
          signal: AbortSignal.timeout(5000),
          cache: 'no-store',
        });
        return r.ok ? await r.json() : null;
      } catch {
        return null;
      }
    })(),
    (async () => {
      if (!backendBase) return null;
      try {
        const r = await fetch(`${backendBase}/api/v1/dashboard`, {
          signal: AbortSignal.timeout(5000),
          cache: 'no-store',
        });
        return r.ok ? await r.json() : null;
      } catch {
        return null;
      }
    })(),
  ]);

  const seen = new Set<string>();
  const headlines = rssGroups
    .flat()
    .filter((h) => /amaravati|crda|velagapudi|nelapadu|rayapudi|mangalagiri|quantum valley|kondaveeti|happy nest/i.test(h.title))
    .filter((h) => {
      const k = h.title.toLowerCase().replace(/\W+/g, '').slice(0, 80);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => Date.parse(b.published || '') - Date.parse(a.published || ''))
    .slice(0, 24);

  const officialSnapshots = Array.isArray(backendNews?.articles)
    ? backendNews.articles.filter((a: { title?: string; source_url?: string }) =>
        /amaravati|crda|quantum|ap\.gov|apiic|water/i.test(`${a.title || ''} ${a.source_url || ''}`)
      )
    : [];

  const discoveredLinks = Array.isArray(backendNews?.discovered_links)
    ? backendNews.discovered_links.filter((l: { title?: string; source_url?: string }) =>
        /amaravati|crda|quantum|capital|housing|tender|road|bridge/i.test(`${l.title || ''} ${l.source_url || ''}`)
      )
    : [];

  const dbDevelopments = Array.isArray(backendDash?.recent_developments)
    ? backendDash.recent_developments.filter(
        (d: { title?: string; district?: string; summary?: string }) =>
          /amaravati|quantum|guntur|crda/i.test(`${d.title || ''} ${d.district || ''} ${d.summary || ''}`)
      )
    : [];

  return NextResponse.json(
    {
      live: headlines.length > 0,
      checkedAt: new Date().toISOString(),
      cadence: 'Live RSS every 15m · Official APCRDA portal scan daily 08:00 IST',
      headlines,
      officialSnapshots: officialSnapshots.slice(0, 12),
      discoveredLinks: discoveredLinks.slice(0, 18),
      dbDevelopments,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=300',
      },
    }
  );
}
