import { NextResponse } from 'next/server';
import { getAutoPilotSnapshot } from '@/lib/autopilot';
import { getControlState } from '@/lib/runtimeStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [state, snapshot] = await Promise.all([getControlState(), getAutoPilotSnapshot()]);
  return NextResponse.json(
    {
      autoPilot: state.autoPilot,
      statewideOverrides: state.statewideOverrides || {},
      amaravatiOverrides: state.amaravatiOverrides || {},
      snapshot,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300',
      },
    }
  );
}
