import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { getServerEnv } from './rootEnv';

export const ADMIN_SESSION_COOKIE = 'apdi_admin_session';
const PLACEHOLDER_TOKENS = new Set(['', 'replace-with-your-generated-token', 'changeme', 'admin']);

export function getConfiguredAdminToken(): string | null {
  const token = (getServerEnv('APDI_ADMIN_TOKEN') || '').trim();
  if (!token || token.length < 12 || PLACEHOLDER_TOKENS.has(token.toLowerCase())) {
    return null;
  }
  return token;
}

export function timingSafeTokenEqual(supplied: string, expected: string): boolean {
  const h1 = crypto.createHash('sha256').update(supplied).digest();
  const h2 = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(h1, h2);
}

export function verifySuppliedAdminToken(supplied: string | null | undefined): boolean {
  const configured = getConfiguredAdminToken();
  if (!configured || !supplied) return false;
  const cleaned = supplied.trim();
  if (!cleaned || cleaned.length > 512) return false;
  return timingSafeTokenEqual(cleaned, configured);
}

export function createAdminSessionCookie(ttlSec = 12 * 60 * 60): string | null {
  const secret = getConfiguredAdminToken();
  if (!secret) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + ttlSec;
  const payload = `${nowSec}.${expSec}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyAdminSessionCookie(cookieValue: string | null | undefined): boolean {
  const secret = getConfiguredAdminToken();
  if (!secret || !cookieValue) return false;
  const parts = cookieValue.split('.');
  if (parts.length !== 3) return false;
  const [iatRaw, expRaw, sig] = parts;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const payload = `${iatRaw}.${expRaw}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeTokenEqual(sig, expectedSig);
}

export function isAdminRequest(req: NextRequest): boolean {
  const headerToken = req.headers.get('x-admin-token');
  if (verifySuppliedAdminToken(headerToken)) return true;
  const cookieVal = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionCookie(cookieVal);
}
