import { NextResponse } from 'next/server';
import { AP_DATA_SOURCES, DATA_PIPELINE_STAGES } from '@/lib/apDataSources';

export const dynamic = 'force-dynamic';

export async function GET() {
  const raw = process.env.APDI_API_URL || process.env.BACKEND_URL || '';
  let backendCatalog: unknown = null;
  let backendReachable = false;

  if (raw) {
    try {
      const res = await fetch(`${raw.replace(/\/$/, '')}/api/v1/public/sources-catalog`, {
        signal: AbortSignal.timeout(3500),
        cache: 'no-store',
      });
      if (res.ok) {
        backendCatalog = await res.json();
        backendReachable = true;
      }
    } catch {
      backendReachable = false;
    }
  }

  return NextResponse.json({
    backendReachable,
    backendCatalog,
    sources: AP_DATA_SOURCES,
    pipeline: DATA_PIPELINE_STAGES,
    generatedAt: new Date().toISOString(),
  });
}
