import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { hasUpstashRedis, upstashCommand } from './runtimeStore';

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSec: number;
  retryAfterSec: number;
};

type MemoryBucket = {
  count: number;
  expiresAtMs: number;
};

const g = globalThis as unknown as {
  __apdiRateBuckets?: Map<string, MemoryBucket>;
};
if (!g.__apdiRateBuckets) {
  g.__apdiRateBuckets = new Map();
}

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() || 'local-client';
}

export function hashClientIp(ip: string): string {
  return crypto.createHash('sha256').update(`apdi-ip:${ip}`).digest('hex').slice(0, 14);
}

export async function checkRateLimit(opts: {
  scope: string;
  identifier: string;
  limit: number;
  windowSec: number;
}): Promise<RateLimitResult> {
  const limit = Math.max(1, opts.limit);
  const windowSec = Math.max(1, opts.windowSec);
  const key = `apdi:rl:${opts.scope}:${opts.identifier}`;

  if (hasUpstashRedis()) {
    const count = await upstashCommand<number>(['INCR', key]);
    if (typeof count === 'number') {
      if (count === 1) {
        await upstashCommand(['EXPIRE', key, windowSec]);
      }
      const ttl = await upstashCommand<number>(['TTL', key]);
      const resetSec = typeof ttl === 'number' && ttl > 0 ? ttl : windowSec;
      const allowed = count <= limit;
      return {
        allowed,
        limit,
        remaining: Math.max(0, limit - count),
        resetSec,
        retryAfterSec: allowed ? 0 : resetSec,
      };
    }
  }

  const now = Date.now();
  const buckets = g.__apdiRateBuckets!;
  if (buckets.size > 4000) {
    for (const [k, v] of buckets.entries()) {
      if (v.expiresAtMs <= now) buckets.delete(k);
    }
  }

  const current = buckets.get(key);
  if (!current || current.expiresAtMs <= now) {
    buckets.set(key, { count: 1, expiresAtMs: now + windowSec * 1000 });
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - 1),
      resetSec: windowSec,
      retryAfterSec: 0,
    };
  }

  current.count += 1;
  const remainingSec = Math.max(1, Math.ceil((current.expiresAtMs - now) / 1000));
  const allowed = current.count <= limit;
  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - current.count),
    resetSec: remainingSec,
    retryAfterSec: allowed ? 0 : remainingSec,
  };
}

export function rateLimitHeaders(res: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(res.limit),
    'X-RateLimit-Remaining': String(res.remaining),
    'X-RateLimit-Reset': String(res.resetSec),
  };
  if (!res.allowed && res.retryAfterSec > 0) {
    headers['Retry-After'] = String(res.retryAfterSec);
  }
  return headers;
}
