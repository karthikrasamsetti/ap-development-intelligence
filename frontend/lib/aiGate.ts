import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from './adminAuth';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from './rateLimit';
import { getServerEnv } from './rootEnv';
import { getControlState, mutateControlState, type AiAccessMode } from './runtimeStore';

export type AiGateSuccess = {
  ok: true;
  isAdmin: boolean;
  allowOpenAi: boolean;
  passkeyId: string | null;
  ipHash: string;
  headers: Record<string, string>;
};

export type AiGateDenied = {
  ok: false;
  response: NextResponse;
};

export type AiGateResult = AiGateSuccess | AiGateDenied;

export function sanitizePromptInput(raw: unknown, maxLen = 500): string {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export async function guardAiRequest(
  req: NextRequest,
  routeLabel: string
): Promise<AiGateResult> {
  const state = await getControlState();
  const isAdmin = isAdminRequest(req);
  const ip = getClientIp(req);
  const ipHash = hashClientIp(ip);

  // 1. Global Pause / Disabled Switch
  if (state.aiAccessMode === 'disabled') {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: 'AI services are temporarily paused by the APDI administrator.',
          code: 'AI_DISABLED',
          accessMode: 'disabled' satisfies AiAccessMode,
        },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      ),
    };
  }

  // 2. Access Policy Check (admin-only / approval passkey / public)
  let matchedPasskeyId: string | null = null;
  if (!isAdmin) {
    if (state.aiAccessMode === 'admin-only') {
      return {
        ok: false,
        response: NextResponse.json(
          {
            error: 'AI tools are currently restricted to Admin sessions only.',
            code: 'AI_ADMIN_ONLY',
            accessMode: 'admin-only' satisfies AiAccessMode,
          },
          { status: 403, headers: { 'Cache-Control': 'no-store' } }
        ),
      };
    }

    if (state.aiAccessMode === 'approval') {
      const suppliedKey = (req.headers.get('x-ai-passkey') || '').trim();
      const matched = state.passkeys.find((p) => p.active && p.key === suppliedKey);
      if (!matched) {
        return {
          ok: false,
          response: NextResponse.json(
            {
              error: 'Admin approval or an active AI Passkey is required to query AI features.',
              code: 'AI_ACCESS_REQUIRED',
              accessMode: 'approval' satisfies AiAccessMode,
            },
            { status: 403, headers: { 'Cache-Control': 'no-store' } }
          ),
        };
      }
      matchedPasskeyId = matched.id;
    }
  }

  // 3. Per-IP Rate Limit (Admin gets higher operational headroom, public strictly bounded)
  const perMinLimit = isAdmin ? Math.max(60, state.aiRatePerMin * 4) : state.aiRatePerMin;
  const perDayLimit = isAdmin ? Math.max(500, state.aiRatePerDay * 10) : state.aiRatePerDay;

  const minRes = await checkRateLimit({
    scope: 'ai-min',
    identifier: ipHash,
    limit: perMinLimit,
    windowSec: 60,
  });

  if (!minRes.allowed) {
    await mutateControlState((s) => ({
      ...s,
      telemetry: { ...s.telemetry, blocked429: s.telemetry.blocked429 + 1 },
    }));
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: `Rate limit exceeded. Try again in ${minRes.retryAfterSec}s.`,
          code: 'RATE_LIMITED',
        },
        { status: 429, headers: { ...rateLimitHeaders(minRes), 'Cache-Control': 'no-store' } }
      ),
    };
  }

  const dayRes = await checkRateLimit({
    scope: 'ai-day',
    identifier: ipHash,
    limit: perDayLimit,
    windowSec: 86400,
  });

  if (!dayRes.allowed) {
    await mutateControlState((s) => ({
      ...s,
      telemetry: { ...s.telemetry, blocked429: s.telemetry.blocked429 + 1 },
    }));
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: 'Daily AI request quota reached for this client. Request an Admin Passkey or retry tomorrow.',
          code: 'DAILY_QUOTA_EXCEEDED',
        },
        { status: 429, headers: { ...rateLimitHeaders(dayRes), 'Cache-Control': 'no-store' } }
      ),
    };
  }

  // 4. Budget & Engine Check
  const allowOpenAi =
    state.aiEngineMode === 'auto' &&
    Boolean(getServerEnv('OPENAI_API_KEY')) &&
    state.telemetry.openAiCallsToday < state.aiDailyOpenAiCap;

  await mutateControlState((s) => {
    const nextPasskeys = matchedPasskeyId
      ? s.passkeys.map((p) => (p.id === matchedPasskeyId ? { ...p, usageCount: p.usageCount + 1 } : p))
      : s.passkeys;
    return {
      ...s,
      passkeys: nextPasskeys,
      telemetry: {
        ...s.telemetry,
        aiRequestsToday: s.telemetry.aiRequestsToday + 1,
      },
    };
  });

  return {
    ok: true,
    isAdmin,
    allowOpenAi,
    passkeyId: matchedPasskeyId,
    ipHash,
    headers: {
      ...rateLimitHeaders(minRes),
      'X-AI-Route': routeLabel,
    },
  };
}

export async function recordAiInvocation(opts: {
  route: string;
  detail: string;
  engine: string;
  status: number;
  cached: boolean;
  usedOpenAi?: boolean;
}) {
  await mutateControlState((s) => ({
    ...s,
    telemetry: {
      ...s.telemetry,
      openAiCallsToday: s.telemetry.openAiCallsToday + (opts.usedOpenAi ? 1 : 0),
      recentAiLogs: [
        {
          ts: new Date().toISOString(),
          route: opts.route,
          detail: opts.detail.slice(0, 90),
          engine: opts.engine,
          status: opts.status,
          cached: opts.cached,
        },
        ...s.telemetry.recentAiLogs,
      ].slice(0, 40),
    },
  }));
}
