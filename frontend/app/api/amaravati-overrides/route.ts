import { NextResponse } from 'next/server';
import { getControlState } from '@/lib/runtimeStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const state = await getControlState();
  return NextResponse.json(
    {
      overrides: state.amaravatiOverrides || {},
      count: Object.keys(state.amaravatiOverrides || {}).length,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
