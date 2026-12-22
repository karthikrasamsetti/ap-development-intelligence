import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getConfiguredAdminToken, isAdminRequest } from '@/lib/adminAuth';
import { flushAllCaches, getMemoryCacheStats } from '@/lib/cacheStore';
import { getServerEnv } from '@/lib/rootEnv';
import {
  generateAiPasskey,
  getControlState,
  hasUpstashRedis,
  mutateControlState,
  type AiAccessMode,
} from '@/lib/runtimeStore';

export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'no-store' };

function envReadiness() {
  return {
    adminTokenConfigured: Boolean(getConfiguredAdminToken()),
    openaiConfigured: Boolean(getServerEnv('OPENAI_API_KEY')),
    upstashRedisConfigured: hasUpstashRedis(),
    backendConfigured: Boolean(getServerEnv('APDI_API_URL') || getServerEnv('BACKEND_URL')),
    siteUrlConfigured: Boolean(getServerEnv('NEXT_PUBLIC_SITE_URL')),
  };
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401, headers: noStore });
  }
  const state = await getControlState();
  return NextResponse.json(
    {
      state,
      envReadiness: envReadiness(),
      cacheStats: getMemoryCacheStats(),
    },
    { headers: noStore }
  );
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Admin authentication required.' }, { status: 401, headers: noStore });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400, headers: noStore });
  }

  const action = String(body.action || '');

  if (action === 'flushCache') {
    const flushed = await flushAllCaches();
    const state = await getControlState();
    return NextResponse.json(
      { ok: true, flushed, state, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'updateSettings') {
    const next = await mutateControlState((prev) => {
      const accessMode = ['public', 'approval', 'admin-only', 'disabled'].includes(String(body.aiAccessMode))
        ? (body.aiAccessMode as AiAccessMode)
        : prev.aiAccessMode;
      const engineMode = body.aiEngineMode === 'grounded-only' ? 'grounded-only' : body.aiEngineMode === 'auto' ? 'auto' : prev.aiEngineMode;
      const featRaw = (body.features || {}) as Record<string, unknown>;
      const autoRaw = (body.autoPilot || {}) as Record<string, unknown>;
      return {
        ...prev,
        aiAccessMode: accessMode,
        aiEngineMode: engineMode,
        aiDailyOpenAiCap: body.aiDailyOpenAiCap !== undefined ? Number(body.aiDailyOpenAiCap) : prev.aiDailyOpenAiCap,
        aiRatePerMin: body.aiRatePerMin !== undefined ? Number(body.aiRatePerMin) : prev.aiRatePerMin,
        aiRatePerDay: body.aiRatePerDay !== undefined ? Number(body.aiRatePerDay) : prev.aiRatePerDay,
        maintenanceBanner: typeof body.maintenanceBanner === 'string' ? body.maintenanceBanner.slice(0, 200) : prev.maintenanceBanner,
        features: {
          uaeTwin: typeof featRaw.uaeTwin === 'boolean' ? featRaw.uaeTwin : prev.features.uaeTwin,
          aiCopilot: typeof featRaw.aiCopilot === 'boolean' ? featRaw.aiCopilot : prev.features.aiCopilot,
          liveTicker: typeof featRaw.liveTicker === 'boolean' ? featRaw.liveTicker : prev.features.liveTicker,
        },
        autoPilot: {
          ...prev.autoPilot,
          enabled: typeof autoRaw.enabled === 'boolean' ? autoRaw.enabled : prev.autoPilot.enabled,
          autoApplyDetectedProgress:
            typeof autoRaw.autoApplyDetectedProgress === 'boolean'
              ? autoRaw.autoApplyDetectedProgress
              : prev.autoPilot.autoApplyDetectedProgress,
          autoPublishBriefings:
            typeof autoRaw.autoPublishBriefings === 'boolean'
              ? autoRaw.autoPublishBriefings
              : prev.autoPilot.autoPublishBriefings,
        },
      };
    });
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'issuePasskey') {
    const label = String(body.label || 'Custom Key').trim().slice(0, 60) || 'Custom Key';
    const grantedTo = String(body.grantedTo || 'Approved User').trim().slice(0, 80) || 'Approved User';
    const newKey = {
      id: `pk-${crypto.randomBytes(4).toString('hex')}`,
      key: generateAiPasskey(),
      label,
      grantedTo,
      active: true,
      createdAt: new Date().toISOString(),
      usageCount: 0,
    };
    const next = await mutateControlState((prev) => ({
      ...prev,
      passkeys: [newKey, ...prev.passkeys].slice(0, 100),
    }));
    return NextResponse.json(
      { ok: true, issuedKey: newKey, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'togglePasskey') {
    const id = String(body.id || '');
    const next = await mutateControlState((prev) => ({
      ...prev,
      passkeys: prev.passkeys.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'revokePasskey') {
    const id = String(body.id || '');
    const next = await mutateControlState((prev) => ({
      ...prev,
      passkeys: prev.passkeys.filter((p) => p.id !== id),
    }));
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'reviewRequest') {
    const requestId = String(body.requestId || '');
    const decision = body.decision === 'approved' ? 'approved' : 'rejected';
    let generatedKey: string | undefined;

    const next = await mutateControlState((prev) => {
      const target = prev.accessRequests.find((r) => r.id === requestId);
      if (!target) return prev;
      let nextPasskeys = prev.passkeys;
      if (decision === 'approved') {
        generatedKey = generateAiPasskey();
        nextPasskeys = [
          {
            id: `pk-${crypto.randomBytes(4).toString('hex')}`,
            key: generatedKey,
            label: 'Approved Request',
            grantedTo: target.name,
            active: true,
            createdAt: new Date().toISOString(),
            usageCount: 0,
          },
          ...prev.passkeys,
        ].slice(0, 100);
      }
      return {
        ...prev,
        passkeys: nextPasskeys,
        accessRequests: prev.accessRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: decision,
                reviewedAt: new Date().toISOString(),
                issuedKey: generatedKey || r.issuedKey,
              }
            : r
        ),
      };
    });
    return NextResponse.json(
      { ok: true, issuedKey: generatedKey, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'updateAmaravatiProject') {
    const projectId = String(body.projectId || '').trim().slice(0, 80);
    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required.' }, { status: 400, headers: noStore });
    }
    const pctNum = Math.max(0, Math.min(100, Math.round(Number(body.progressPct ?? 0))));
    const stage = String(body.stage || '').trim().slice(0, 48) || undefined;
    const weeklyNote = String(body.weeklyNote || '').trim().slice(0, 280) || undefined;
    const next = await mutateControlState((prev) => ({
      ...prev,
      amaravatiOverrides: {
        ...(prev.amaravatiOverrides || {}),
        [projectId]: {
          progressPct: pctNum,
          stage,
          weeklyNote,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'resetAmaravatiProject') {
    const projectId = String(body.projectId || '').trim();
    const next = await mutateControlState((prev) => {
      const nextMap = { ...(prev.amaravatiOverrides || {}) };
      delete nextMap[projectId];
      return { ...prev, amaravatiOverrides: nextMap };
    });
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'updateStatewideProject') {
    const projectId = String(body.projectId || '').trim().slice(0, 80);
    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required.' }, { status: 400, headers: noStore });
    }
    const pctNum = Math.max(0, Math.min(100, Math.round(Number(body.progressPct ?? 0))));
    const stage = String(body.stage || '').trim().slice(0, 48) || undefined;
    const weeklyNote = String(body.weeklyNote || '').trim().slice(0, 280) || undefined;
    const next = await mutateControlState((prev) => ({
      ...prev,
      statewideOverrides: {
        ...(prev.statewideOverrides || {}),
        [projectId]: {
          progressPct: pctNum,
          stage,
          weeklyNote,
          autoDetected: false,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  if (action === 'resetStatewideProject') {
    const projectId = String(body.projectId || '').trim();
    const next = await mutateControlState((prev) => {
      const nextMap = { ...(prev.statewideOverrides || {}) };
      delete nextMap[projectId];
      return { ...prev, statewideOverrides: nextMap };
    });
    return NextResponse.json(
      { ok: true, state: next, cacheStats: getMemoryCacheStats(), envReadiness: envReadiness() },
      { headers: noStore }
    );
  }

  return NextResponse.json({ error: 'Unknown admin action.' }, { status: 400, headers: noStore });
}
