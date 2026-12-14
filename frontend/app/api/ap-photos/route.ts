import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const queries: Record<string, string> = {
  general: 'Andhra Pradesh landscape Eastern Ghats',
  investments: 'Visakhapatnam port industrial Andhra Pradesh',
  projects: 'Amaravati Andhra Pradesh',
  summits: 'Visakhapatnam beach skyline',
  schemes: 'Andhra Pradesh rural village paddy',
  impact: 'Andhra Pradesh handloom textile craft',
  districts: 'Godavari river Konaseema Andhra Pradesh',
  future: 'Amaravati Vijayawada Krishna river',
  opportunities: 'Visakhapatnam industrial corridor',
  tourism_tirupati: 'Tirumala Venkateswara Temple Andhra Pradesh',
  tourism_araku: 'Araku Valley Borra Caves Andhra Pradesh',
  tourism_gandikota: 'Gandikota fort gorge Andhra Pradesh',
  tourism_lepakshi: 'Lepakshi temple Nandi Andhra Pradesh',
  tourism_srisailam: 'Srisailam dam temple Andhra Pradesh',
};

type Page = {
  title?: string;
  imageinfo?: {
    thumburl?: string;
    descriptionurl?: string;
    extmetadata?: {
      LicenseShortName?: { value: string };
      Artist?: { value: string };
    };
  }[];
};

export async function GET() {
  const results: Record<string, { url: string; page: string; license: string; artist: string } | null> = {};
  await Promise.all(
    Object.entries(queries).map(async ([cat, q]) => {
      results[cat] = null;
      try {
        const search = new URL('https://commons.wikimedia.org/w/api.php');
        search.searchParams.set('action', 'query');
        search.searchParams.set('generator', 'search');
        search.searchParams.set('gsrsearch', 'filetype:bitmap ' + q);
        search.searchParams.set('gsrnamespace', '6');
        search.searchParams.set('gsrlimit', '8');
        search.searchParams.set('prop', 'imageinfo');
        search.searchParams.set('iiprop', 'url|extmetadata');
        search.searchParams.set('iiurlwidth', '900');
        search.searchParams.set('format', 'json');
        const r = await fetch(search.toString(), {
          next: { revalidate: 86400 },
          signal: AbortSignal.timeout(7000),
          headers: { 'User-Agent': 'APDI-personal-news-project/1.0 (educational image attribution)' },
        });
        if (!r.ok) return;
        const data = await r.json();
        const pages = Object.values((data.query?.pages || {}) as Record<string, Page>);
        for (const p of pages) {
          const im = p.imageinfo?.[0];
          const license = im?.extmetadata?.LicenseShortName?.value || '';
          if (im?.thumburl && im.descriptionurl && /CC BY|CC0|Public domain|PD-/i.test(license)) {
            results[cat] = {
              url: im.thumburl,
              page: im.descriptionurl,
              license,
              artist: (im.extmetadata?.Artist?.value || 'Wikimedia Commons contributor')
                .replace(/<[^>]*>/g, '')
                .slice(0, 140),
            };
            break;
          }
        }
      } catch {
        // Ignore network errors cleanly
      }
    })
  );

  return NextResponse.json(
    {
      images: results,
      note: 'Illustrative Andhra Pradesh photography from Wikimedia Commons with license attribution, paired with bespoke local APDI visual media.',
    },
    { headers: { 'Cache-Control': 'public, s-maxage=86400' } }
  );
}
