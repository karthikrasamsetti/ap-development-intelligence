import crypto from 'crypto';
import { hasUpstashRedis, mutateControlState, upstashCommand } from './runtimeStore';

type CacheEntry = {
  expiresAtMs: number;
  value: unknown;
};

const MAX_MEMORY_ENTRIES = 600;

const g = globalThis as unknown as {
  __apdiResponseCache?: Map<string, CacheEntry>;
};
if (!g.__apdiResponseCache) {
  g.__apdiResponseCache = new Map();
}

export function buildCacheKey(namespace: string, parts: Record<string, unknown>): string {
  const canonical = JSON.stringify(parts, Object.keys(parts).sort());
  const hash = crypto.createHash('sha256').update(canonical).digest('hex').slice(0, 24);
  return `apdi:cache:${namespace}:${hash}`;
}

export async function getCachedJson<T>(key: string, recordTelemetry = true): Promise<T | null> {
  if (hasUpstashRedis()) {
    const raw = await upstashCommand<string>(['GET', key]);
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw) as T;
        if (recordTelemetry) {
          void mutateControlState((s) => ({
            ...s,
            telemetry: { ...s.telemetry, cacheHits: s.telemetry.cacheHits + 1 },
          }));
        }
        return parsed;
      } catch {
        // ignore invalid cache entry
      }
    }
  }

  const cache = g.__apdiResponseCache!;
  const entry = cache.get(key);
  if (entry && entry.expiresAtMs > Date.now()) {
    // Refresh LRU order
    cache.delete(key);
    cache.set(key, entry);
    if (recordTelemetry) {
      void mutateControlState((s) => ({
        ...s,
        telemetry: { ...s.telemetry, cacheHits: s.telemetry.cacheHits + 1 },
      }));
    }
    return entry.value as T;
  }

  if (entry) cache.delete(key);
  if (recordTelemetry) {
    void mutateControlState((s) => ({
      ...s,
      telemetry: { ...s.telemetry, cacheMisses: s.telemetry.cacheMisses + 1 },
    }));
  }
  return null;
}

export async function setCachedJson<T>(key: string, value: T, ttlSec: number): Promise<void> {
  const safeTtl = Math.max(10, ttlSec);
  const cache = g.__apdiResponseCache!;
  if (cache.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, {
    value,
    expiresAtMs: Date.now() + safeTtl * 1000,
  });

  if (hasUpstashRedis()) {
    try {
      await upstashCommand(['SET', key, JSON.stringify(value), 'EX', safeTtl]);
    } catch {
      // ignore serialization or redis write failures
    }
  }
}

export function getMemoryCacheStats(): { entries: number } {
  const now = Date.now();
  const cache = g.__apdiResponseCache!;
  for (const [k, v] of cache.entries()) {
    if (v.expiresAtMs <= now) cache.delete(k);
  }
  return { entries: cache.size };
}

export async function flushAllCaches(): Promise<{ clearedMemoryEntries: number }> {
  const cache = g.__apdiResponseCache!;
  const count = cache.size;
  cache.clear();
  if (hasUpstashRedis()) {
    const keys = await upstashCommand<string[]>(['KEYS', 'apdi:cache:*']);
    if (Array.isArray(keys) && keys.length > 0) {
      await upstashCommand(['DEL', ...keys.slice(0, 200)]);
    }
  }
  return { clearedMemoryEntries: count };
}
