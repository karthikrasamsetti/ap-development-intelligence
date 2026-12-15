import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionCookie,
  getConfiguredAdminToken,
  isAdminRequest,
  verifySuppliedAdminToken,
} from '@/lib/adminAuth';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'no-store' };

export async function GET(req: NextRequest) {
  return NextResponse.json(
    {
      authenticated: isAdminRequest(req),
      tokenConfigured: Boolean(getConfiguredAdminToken()),
    },
    { headers: noStore }
  );
}

export async function POST(req: NextRequest) {
  if (!getConfiguredAdminToken()) {
    return NextResponse.json(
      { error: 'APDI_ADMIN_TOKEN is not configured (must be >= 12 chars, non-default).' },
      { status: 503, headers: noStore }
    );
  }

  const ipHash = hashClientIp(getClientIp(req));
  const rl = await checkRateLimit({
    scope: 'admin-login',
    identifier: ipHash,
    limit: 5,
    windowSec: 900,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many failed/repeated login attempts. Retry in ${rl.retryAfterSec}s.` },
      { status: 429, headers: { ...noStore, ...rateLimitHeaders(rl) } }
    );
  }

  let token = '';
  try {
    const body = await req.json();
    token = String(body.token || '').trim();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400, headers: noStore });
  }

  if (!verifySuppliedAdminToken(token)) {
    return NextResponse.json(
      { error: 'Invalid Admin Token.' },
      { status: 401, headers: { ...noStore, ...rateLimitHeaders(rl) } }
    );
  }

  const cookieVal = createAdminSessionCookie();
  const isHttps = req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';
  const res = NextResponse.json({ ok: true, authenticated: true }, { headers: noStore });
  if (cookieVal) {
    res.cookies.set(ADMIN_SESSION_COOKIE, cookieVal, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 12 * 60 * 60,
    });
  }
  return res;
}

export async function DELETE(req: NextRequest) {
  const isHttps = req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';
  const res = NextResponse.json({ ok: true, authenticated: false }, { headers: noStore });
  res.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 0,
  });
  return res;
}
