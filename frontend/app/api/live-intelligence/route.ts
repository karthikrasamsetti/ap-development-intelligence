import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const view = params.get('view') || 'developments';
  if (view !== 'developments' && view !== 'activity' && view !== 'briefing') {
    return NextResponse.json({ error: 'Unknown intelligence view' }, { status: 400 });
  }
  const base = (process.env.APDI_API_URL || process.env.BACKEND_URL || 'http://localhost:8000').replace(/\/+$/, '');
  const path = view === 'developments' ? '' : `/${view}`;
  const query = new URLSearchParams();
  for (const key of ['district', 'limit', 'offset']) {
    const value = params.get(key);
    if (value !== null) query.set(key, value);
  }
  try {
    const response = await fetch(`${base}/api/v1/public/live-intelligence${path}?${query}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error('Live intelligence service unavailable');
    return NextResponse.json(await response.json(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Live intelligence service unavailable' }, { status: 503 });
  }
}
