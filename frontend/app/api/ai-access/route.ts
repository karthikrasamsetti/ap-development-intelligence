import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { sanitizePromptInput } from '@/lib/aiGate';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from '@/lib/rateLimit';
import { getControlState, mutateControlState } from '@/lib/runtimeStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const state = await getControlState();
  return NextResponse.json(
    {
      aiAccessMode: state.aiAccessMode,
      aiEngineMode: state.aiEngineMode,
      maintenanceBanner: state.maintenanceBanner,
      features: state.features,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest) {
  const ipHash = hashClientIp(getClientIp(req));
  const rl = await checkRateLimit({
    scope: 'ai-access-request',
    identifier: ipHash,
    limit: 5,
    windowSec: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.retryAfterSec}s before requesting again.` },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  let name = '';
  let contact = '';
  let reason = '';
  try {
    const body = await req.json();
    name = sanitizePromptInput(body.name, 80);
    contact = sanitizePromptInput(body.contact, 120);
    reason = sanitizePromptInput(body.reason, 280);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400, headers: rateLimitHeaders(rl) });
  }

  if (name.length < 2 || reason.length < 6) {
    return NextResponse.json(
      { error: 'Please provide your name and a brief reason (6+ chars).' },
      { status: 400, headers: rateLimitHeaders(rl) }
    );
  }

  const requestItem = {
    id: `req-${crypto.randomBytes(5).toString('hex')}`,
    name,
    contact: contact || 'Not provided',
    reason,
    ipHash,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };

  await mutateControlState((s) => ({
    ...s,
    accessRequests: [requestItem, ...s.accessRequests].slice(0, 100),
  }));

  return NextResponse.json(
    {
      ok: true,
      requestId: requestItem.id,
      message: 'AI access request submitted! An APDI administrator can approve and issue your Passkey in /admin.',
    },
    { status: 201, headers: { ...rateLimitHeaders(rl), 'Cache-Control': 'no-store' } }
  );
}
