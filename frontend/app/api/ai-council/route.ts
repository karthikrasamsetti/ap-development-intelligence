import { NextRequest, NextResponse } from 'next/server';
import { guardAiRequest, recordAiInvocation, sanitizePromptInput } from '@/lib/aiGate';
import { buildCacheKey, getCachedJson, setCachedJson } from '@/lib/cacheStore';
import { DISTRICT_DOSSIERS, FUTURE_AP_PROJECTS } from '@/lib/apKnowledge';
import { ASSEMBLY_CONSTITUENCIES, LOK_SABHA_SEATS } from '@/lib/apElectoral';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const gate = await guardAiRequest(req, 'ai-council');
  if (!gate.ok) return gate.response;

  let topic = '';
  let district = '';
  try {
    const body = await req.json();
    topic = sanitizePromptInput(body.topic || '', 400);
    district = sanitizePromptInput(body.district || '', 80);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400, headers: gate.headers });
  }

  if (topic.length < 5) {
    return NextResponse.json(
      { error: 'Please enter a topic of at least 5 characters.' },
      { status: 400, headers: gate.headers }
    );
  }

  const cacheKey = buildCacheKey('ai-council', {
    topic: topic.toLowerCase(),
    district: district.toLowerCase(),
    engine: gate.allowOpenAi ? 'auto' : 'grounded',
  });
  const cached = await getCachedJson<Record<string, unknown>>(cacheKey);
  if (cached) {
    await recordAiInvocation({
      route: 'ai-council',
      detail: topic,
      engine: `${String(cached.engine || 'council')} (cached)`,
      status: 200,
      cached: true,
    });
    return NextResponse.json({ ...cached, cached: true }, { headers: { ...gate.headers, 'X-Cache': 'HIT' } });
  }

  const backendBase = (process.env.APDI_API_URL || process.env.BACKEND_URL || '').replace(/\/+$/, '');
  if (backendBase) {
    try {
      const r = await fetch(`${backendBase}/api/v1/public/ai-agents/council`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, district: district || null }),
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) return NextResponse.json(await r.json());
    } catch {
      // graceful grounded fallback below
    }
  }

  const dossier = district
    ? DISTRICT_DOSSIERS.find((d) => d.name.toLowerCase() === district.toLowerCase())
    : null;
  const seatCount = district
    ? ASSEMBLY_CONSTITUENCIES.filter((c) => c.district.toLowerCase() === district.toLowerCase()).length
    : ASSEMBLY_CONSTITUENCIES.length;
  const lsNames = district
    ? LOK_SABHA_SEATS.filter((ls) => ls.districts.some((d) => d.toLowerCase() === district.toLowerCase())).map((l) => l.name)
    : [];
  const relatedProjects = FUTURE_AP_PROJECTS.filter(
    (p) => !district || p.districts.some((d) => d.toLowerCase() === district.toLowerCase())
  ).slice(0, 2);

  const openaiKey = gate.allowOpenAi ? process.env.OPENAI_API_KEY : undefined;
  if (openaiKey) {
    try {
      const llmRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.APDI_BRIEFING_MODEL || 'gpt-4o-mini',
          temperature: 0.3,
          max_tokens: 550,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Return JSON {"perspectives":[{"agent":"Economist Agent","stance":"Fiscal & Export ROI","argument":"..."},{"agent":"Sustainability & Water Agent","stance":"Ecology & Clean Power","argument":"..."},{"agent":"Citizen Impact Agent","stance":"Jobs & Regional Equity","argument":"..."}],"verdict":"..."} analyzing the Andhra Pradesh policy topic concisely and factually.',
            },
            { role: 'user', content: JSON.stringify({ topic, district: district || 'Statewide', dossier, relatedProjects }) },
          ],
        }),
        signal: AbortSignal.timeout(9000),
      });
      if (llmRes.ok) {
        const out = await llmRes.json();
        const parsed = JSON.parse(out?.choices?.[0]?.message?.content || '{}');
        if (Array.isArray(parsed.perspectives) && parsed.verdict) {
          const openaiPayload = {
            topic,
            district: district || 'Statewide',
            engine: 'nextjs-openai-council',
            perspectives: parsed.perspectives,
            verdict: parsed.verdict,
          };
          await setCachedJson(cacheKey, openaiPayload, 6 * 3600);
          await recordAiInvocation({
            route: 'ai-council',
            detail: topic,
            engine: openaiPayload.engine,
            status: 200,
            cached: false,
            usedOpenAi: true,
          });
          return NextResponse.json(openaiPayload, { headers: { ...gate.headers, 'X-Cache': 'MISS' } });
        }
      }
    } catch {
      // fall through
    }
  }

  const scopeLabel = dossier ? `${dossier.name} (${dossier.region}, HQ: ${dossier.hq})` : 'Andhra Pradesh Statewide';
  const perspectives = [
    {
      agent: 'Economist Agent',
      stance: 'Fiscal & Export ROI',
      argument: `In ${scopeLabel}, "${topic}" directly intersects with ${
        dossier ? dossier.keySectors.join(', ') : 'Swarna Andhra @ 2047’s $2.4T target and 3 mega growth hubs'
      }. ${
        relatedProjects[0]
          ? `Anchoring around ${relatedProjects[0].title} (${relatedProjects[0].investmentLabel}) maximizes port-corridor multiplier effects.`
          : 'Co-investment via the P4 model and APIIC single-desk clearances reduces fiscal strain.'
      }`,
    },
    {
      agent: 'Sustainability & Water Agent',
      stance: 'Ecology & Clean Power',
      argument: `Any expansion around "${topic}" in ${
        district || 'AP coastal & Rayalaseema belts'
      } should integrate with AP’s 48.8 GW Green Energy Corridor, pumped-storage hydro, and Godavari–Krishna–Pennar water conservation—protecting mangroves (Coringa), Kolleru wetlands, and Eastern Ghats biodiversity.`,
    },
    {
      agent: 'Citizen Impact Agent',
      stance: 'Jobs & Constituency Equity',
      argument: `Across ${seatCount} Assembly constituencies${
        lsNames.length ? ` (${lsNames.join(', ')} Lok Sabha)` : ''
      }, public value depends on linking IIT/NIT/IIIT/ITI skilling to verified direct jobs, MSME vendor participation, and transparent stage-by-stage reporting.`,
    },
  ];

  const verdict =
    `Council Synthesis for "${topic}" (${scopeLabel}):\n` +
    `1. Prioritize port/corridor connectivity and P4 private-public co-investment.\n` +
    `2. Enforce renewable power sourcing and basin-level water efficiency.\n` +
    `3. Track projected vs. realized jobs per district on the APDI verification ledger.`;

  const groundedPayload = {
    topic,
    district: district || 'Statewide',
    engine: 'grounded-council-synthesizer',
    perspectives,
    verdict,
  };
  await setCachedJson(cacheKey, groundedPayload, 6 * 3600);
  await recordAiInvocation({
    route: 'ai-council',
    detail: topic,
    engine: groundedPayload.engine,
    status: 200,
    cached: false,
  });
  return NextResponse.json(groundedPayload, { headers: { ...gate.headers, 'X-Cache': 'MISS' } });
}
