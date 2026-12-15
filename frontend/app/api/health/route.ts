import { NextResponse } from 'next/server';
import { getConfiguredAdminToken } from '@/lib/adminAuth';
import { hasUpstashRedis } from '@/lib/runtimeStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'ap-development-intelligence-frontend',
      upstashRedis: hasUpstashRedis(),
      adminConfigured: Boolean(getConfiguredAdminToken()),
      timestamp: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
