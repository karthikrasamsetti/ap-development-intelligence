import { NextRequest, NextResponse } from 'next/server';
import {
  APTDC_PORTAL,
  TOURISM_CIRCUITS,
  TOURISM_DESTINATIONS,
  type TourismCategory,
} from '@/lib/apTourism';

export const dynamic = 'force-dynamic';

type PortalStatus = {
  reachable: boolean;
  checkedAt: string;
  portalUrl: string;
  statusCode: number | null;
  note: string;
};

async function checkAptdcPortal(): Promise<PortalStatus> {
  const checkedAt = new Date().toISOString();
  try {
    const res = await fetch(APTDC_PORTAL.homeUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(3500),
      next: { revalidate: 1800 },
      headers: { 'User-Agent': 'APDI-Tourism-Explorer/1.0' },
    });
    return {
      reachable: res.ok || res.status === 403 || res.status === 405,
      checkedAt,
      portalUrl: APTDC_PORTAL.homeUrl,
      statusCode: res.status,
      note: 'Connected reference to official APTDC portal (tourism.ap.gov.in).',
    };
  } catch {
    return {
      reachable: false,
      checkedAt,
      portalUrl: APTDC_PORTAL.homeUrl,
      statusCode: null,
      note: 'Serving curated APTDC destination & circuit directory with direct official portal links.',
    };
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = (searchParams.get('category') || '').toLowerCase();
  const district = (searchParams.get('district') || '').toLowerCase();
  const region = (searchParams.get('region') || '').toLowerCase();
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  const backendBase = (process.env.APDI_API_URL || process.env.BACKEND_URL || '').replace(/\/+$/, '');
  let backendPayload: Record<string, unknown> | null = null;
  if (backendBase) {
    try {
      const r = await fetch(`${backendBase}/api/v1/public/tourism?${searchParams.toString()}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      });
      if (r.ok) backendPayload = await r.json();
    } catch {
      backendPayload = null;
    }
  }

  const destinations = TOURISM_DESTINATIONS.filter((dest) => {
    if (category && category !== 'all' && dest.category !== (category as TourismCategory)) return false;
    if (district && !dest.district.toLowerCase().includes(district)) return false;
    if (region && region !== 'all' && !dest.region.toLowerCase().includes(region)) return false;
    if (
      q &&
      ![dest.name, dest.district, dest.region, dest.tagline, dest.description, ...dest.highlights]
        .join(' ')
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  const circuits = TOURISM_CIRCUITS.filter((c) => {
    if (category && category !== 'all' && c.category !== category) return false;
    if (q && ![c.title, c.summary, ...c.route].join(' ').toLowerCase().includes(q)) return false;
    return true;
  });

  const portal = await checkAptdcPortal();

  return NextResponse.json(
    {
      portal: {
        ...APTDC_PORTAL,
        liveStatus: portal,
      },
      counts: {
        destinations: destinations.length,
        circuits: circuits.length,
      },
      destinations,
      circuits,
      backendSynced: Boolean(backendPayload),
    },
    { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=300' } }
  );
}
