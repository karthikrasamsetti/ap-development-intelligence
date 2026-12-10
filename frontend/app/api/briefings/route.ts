import {NextResponse} from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const base = (process.env.APDI_API_URL || process.env.BACKEND_URL || 'http://localhost:8000').replace(/\/+$/, '');
  try {
    const response = await fetch(`${base}/api/v1/public/briefings?limit=60`, {
      cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return NextResponse.json({error: 'Briefing service unavailable'}, {status: 502});
    }
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== 'object' || !('items' in payload) ||
        !Array.isArray((payload as {items: unknown}).items)) {
      return NextResponse.json({error: 'Unexpected briefing response'}, {status: 502});
    }
    return NextResponse.json(payload, {headers: {'Cache-Control': 'no-store'}});
  } catch {
    return NextResponse.json({error: 'Unable to reach the briefing service'}, {status: 503});
  }
}
