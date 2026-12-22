import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/adminAuth';
import { runAutoPilotCycle } from '@/lib/autopilot';

export const dynamic = 'force-dynamic';
export const maxDuration = 45;

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401 });
  }

  let syncBackend = true;
  try {
    const body = (await req.json()) as { syncBackend?: boolean };
    if (typeof body?.syncBackend === 'boolean') {
      syncBackend = body.syncBackend;
    }
  } catch {
    // empty body is fine
  }

  const snapshot = await runAutoPilotCycle({ syncBackend });
  return NextResponse.json(
    {
      ok: true,
      snapshot,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
