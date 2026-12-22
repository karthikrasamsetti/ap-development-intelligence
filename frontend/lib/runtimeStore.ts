import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type AiAccessMode = 'public' | 'approval' | 'admin-only' | 'disabled';
export type AiEngineMode = 'auto' | 'grounded-only';

export interface AiPasskey {
  id: string;
  key: string;
  label: string;
  grantedTo: string;
  active: boolean;
  createdAt: string;
  usageCount: number;
}

export interface AiAccessRequest {
  id: string;
  name: string;
  contact: string;
  reason: string;
  ipHash: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  issuedKey?: string;
}

export interface AiLogEntry {
  ts: string;
  route: string;
  detail: string;
  engine: string;
  status: number;
  cached: boolean;
}

export interface ProjectOverride {
  progressPct: number;
  stage?: string;
  weeklyNote?: string;
  sourceUrl?: string;
  autoDetected?: boolean;
  updatedAt: string;
}

export type AmaravatiOverride = ProjectOverride;

export interface AutoPilotState {
  enabled: boolean;
  autoApplyDetectedProgress: boolean;
  autoPublishBriefings: boolean;
  lastRunAt: string | null;
  lastStatus: 'ok' | 'partial' | 'error' | 'never';
  lastSummary: string;
  runsCount: number;
  lastSignalsCount: number;
  lastOrdersCount: number;
  lastWaterLive: boolean;
}

export interface PlatformControlState {
  aiAccessMode: AiAccessMode;
  aiEngineMode: AiEngineMode;
  aiDailyOpenAiCap: number;
  aiRatePerMin: number;
  aiRatePerDay: number;
  maintenanceBanner: string;
  features: {
    uaeTwin: boolean;
    aiCopilot: boolean;
    liveTicker: boolean;
  };
  passkeys: AiPasskey[];
  accessRequests: AiAccessRequest[];
  amaravatiOverrides: Record<string, AmaravatiOverride>;
  statewideOverrides: Record<string, ProjectOverride>;
  autoPilot: AutoPilotState;
  telemetry: {
    dayKey: string;
    aiRequestsToday: number;
    openAiCallsToday: number;
    cacheHits: number;
    cacheMisses: number;
    blocked429: number;
    recentAiLogs: AiLogEntry[];
  };
}

const STATE_KEY = 'apdi:control-state:v1';
const LOCAL_STATE_FILE = path.join(process.cwd(), '.apdi-runtime-state.json');

const g = globalThis as unknown as {
  __apdiControlState?: PlatformControlState;
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function defaultControlState(): PlatformControlState {
  return {
    aiAccessMode: 'public',
    aiEngineMode: 'auto',
    aiDailyOpenAiCap: 200,
    aiRatePerMin: 12,
    aiRatePerDay: 40,
    maintenanceBanner: '',
    features: {
      uaeTwin: true,
      aiCopilot: true,
      liveTicker: true,
    },
    passkeys: [],
    accessRequests: [],
    amaravatiOverrides: {},
    statewideOverrides: {},
    autoPilot: {
      enabled: true,
      autoApplyDetectedProgress: true,
      autoPublishBriefings: true,
      lastRunAt: null,
      lastStatus: 'never',
      lastSummary: 'Awaiting first Auto-Pilot cycle.',
      runsCount: 0,
      lastSignalsCount: 0,
      lastOrdersCount: 0,
      lastWaterLive: false,
    },
    telemetry: {
      dayKey: todayKey(),
      aiRequestsToday: 0,
      openAiCallsToday: 0,
      cacheHits: 0,
      cacheMisses: 0,
      blocked429: 0,
      recentAiLogs: [],
    },
  };
}

function getRedisRestConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  return url && token ? { url, token } : null;
}

export function hasUpstashRedis(): boolean {
  return Boolean(getRedisRestConfig());
}

export async function upstashCommand<T = unknown>(args: Array<string | number>): Promise<T | null> {
  const cfg = getRedisRestConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(cfg.url.replace(/\/+$/, ''), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: T };
    return data.result ?? null;
  } catch {
    return null;
  }
}

function normalizeControlState(raw: Partial<PlatformControlState> | null | undefined): PlatformControlState {
  const base = defaultControlState();
  if (!raw || typeof raw !== 'object') return base;
  const currentDay = todayKey();
  const telemetry = {
    ...base.telemetry,
    ...(raw.telemetry || {}),
  };
  if (telemetry.dayKey !== currentDay) {
    telemetry.dayKey = currentDay;
    telemetry.aiRequestsToday = 0;
    telemetry.openAiCallsToday = 0;
    telemetry.blocked429 = 0;
  }
  return {
    aiAccessMode: ['public', 'approval', 'admin-only', 'disabled'].includes(String(raw.aiAccessMode))
      ? (raw.aiAccessMode as AiAccessMode)
      : base.aiAccessMode,
    aiEngineMode: raw.aiEngineMode === 'grounded-only' ? 'grounded-only' : 'auto',
    aiDailyOpenAiCap: Number.isFinite(raw.aiDailyOpenAiCap) ? Math.max(0, Math.min(5000, Number(raw.aiDailyOpenAiCap))) : base.aiDailyOpenAiCap,
    aiRatePerMin: Number.isFinite(raw.aiRatePerMin) ? Math.max(1, Math.min(240, Number(raw.aiRatePerMin))) : base.aiRatePerMin,
    aiRatePerDay: Number.isFinite(raw.aiRatePerDay) ? Math.max(1, Math.min(2000, Number(raw.aiRatePerDay))) : base.aiRatePerDay,
    maintenanceBanner: typeof raw.maintenanceBanner === 'string' ? raw.maintenanceBanner.slice(0, 200) : '',
    features: {
      uaeTwin: raw.features?.uaeTwin ?? true,
      aiCopilot: raw.features?.aiCopilot ?? true,
      liveTicker: raw.features?.liveTicker ?? true,
    },
    passkeys: Array.isArray(raw.passkeys) ? raw.passkeys.slice(0, 100) : [],
    accessRequests: Array.isArray(raw.accessRequests) ? raw.accessRequests.slice(0, 100) : [],
    amaravatiOverrides:
      raw.amaravatiOverrides && typeof raw.amaravatiOverrides === 'object' ? raw.amaravatiOverrides : {},
    statewideOverrides:
      raw.statewideOverrides && typeof raw.statewideOverrides === 'object' ? raw.statewideOverrides : {},
    autoPilot: {
      ...base.autoPilot,
      ...(raw.autoPilot && typeof raw.autoPilot === 'object' ? raw.autoPilot : {}),
    },
    telemetry: {
      ...telemetry,
      recentAiLogs: Array.isArray(telemetry.recentAiLogs) ? telemetry.recentAiLogs.slice(0, 40) : [],
    },
  };
}

export async function getControlState(): Promise<PlatformControlState> {
  if (hasUpstashRedis()) {
    const rawJson = await upstashCommand<string>(['GET', STATE_KEY]);
    if (typeof rawJson === 'string' && rawJson.length > 2) {
      try {
        const parsed = normalizeControlState(JSON.parse(rawJson));
        g.__apdiControlState = parsed;
        return parsed;
      } catch {
        // fall through
      }
    }
  }

  if (g.__apdiControlState) {
    return normalizeControlState(g.__apdiControlState);
  }

  try {
    if (fs.existsSync(LOCAL_STATE_FILE)) {
      const disk = JSON.parse(fs.readFileSync(LOCAL_STATE_FILE, 'utf8'));
      const normalized = normalizeControlState(disk);
      g.__apdiControlState = normalized;
      return normalized;
    }
  } catch {
    // ignore read-only FS
  }

  const fresh = defaultControlState();
  g.__apdiControlState = fresh;
  return fresh;
}

export async function saveControlState(next: PlatformControlState): Promise<PlatformControlState> {
  const normalized = normalizeControlState(next);
  g.__apdiControlState = normalized;
  const payload = JSON.stringify(normalized);

  if (hasUpstashRedis()) {
    await upstashCommand(['SET', STATE_KEY, payload]);
  }
  try {
    fs.writeFileSync(LOCAL_STATE_FILE, payload, 'utf8');
  } catch {
    // read-only serverless fs is expected on Vercel
  }
  return normalized;
}

export async function mutateControlState(
  updater: (prev: PlatformControlState) => PlatformControlState
): Promise<PlatformControlState> {
  const prev = await getControlState();
  const next = updater(prev);
  return saveControlState(next);
}

export function generateAiPasskey(): string {
  const rand = crypto.randomBytes(8).toString('hex').toUpperCase();
  return `APDI-AI-${rand.slice(0, 4)}-${rand.slice(4, 8)}-${rand.slice(8, 12)}`;
}
