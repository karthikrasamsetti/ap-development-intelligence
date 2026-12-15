import { NextRequest, NextResponse } from 'next/server';
import { guardAiRequest, recordAiInvocation } from '@/lib/aiGate';
import { buildCacheKey, getCachedJson, setCachedJson } from '@/lib/cacheStore';
import { DISTRICT_DOSSIERS } from '@/lib/apKnowledge';

export const dynamic = 'force-dynamic';

function extractDeterministic(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);

  // Match districts
  const districts = DISTRICT_DOSSIERS.filter(
    (d) =>
      new RegExp(`\\b${d.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(clean) ||
      new RegExp(`\\b${d.hq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(clean)
  ).map((d) => d.name);

  // Match investment in crore / lakh crore / billion
  const invMatch = clean.match(/(?:₹|Rs\.?|INR)\s*([\d,.]+)\s*(lakh\s*crore|crore|cr)/i);
  const invSentence = sentences.find((s) => /(?:₹|Rs\.?|INR|investment|crore)/i.test(s)) || null;

  // Match jobs
  const jobsMatch = clean.match(/([\d,]+)\s*(?:direct\s+|indirect\s+|potential\s+|expected\s+)?jobs?/i);
  const jobsSentence = sentences.find((s) => /\bjobs?\b|\bemployment\b/i.test(s)) || null;

  // Match stage
  let stage = 'announced';
  if (/\boperational|commissioned|inaugurated\b/i.test(clean)) stage = 'operational';
  else if (/\bgrounded|under construction|foundation\b/i.test(clean)) stage = 'grounded';
  else if (/\bapproved|sanctioned|cleared\b/i.test(clean)) stage = 'approved';
  else if (/\bmou|memorandum of understanding\b/i.test(clean)) stage = 'mou_signed';
  const stageSentence =
    sentences.find((s) => /\b(operational|commissioned|inaugurated|grounded|construction|foundation|approved|mou)\b/i.test(s)) ||
    sentences[0] ||
    null;

  // Match sector
  let sector = 'General Development';
  if (/quantum|ai|data center|semiconductor|it\b/i.test(clean)) sector = 'AI, Quantum & Semiconductors';
  else if (/hydrogen|solar|wind|renewable|power|energy/i.test(clean)) sector = 'Clean Energy & Green Hydrogen';
  else if (/port|airport|rail|highway|metro|corridor/i.test(clean)) sector = 'Ports, Aviation & Transport';
  else if (/irrigation|polavaram|veligonda|water|dam/i.test(clean)) sector = 'Irrigation & Water';
  else if (/scheme|welfare|pension|farmer|student/i.test(clean)) sector = 'Welfare & Governance';

  return {
    engine: 'grounded-rule-extractor',
    districts,
    sector,
    stage,
    investmentMention: invMatch ? `${invMatch[1]} ${invMatch[2]}` : null,
    jobsMention: jobsMatch ? jobsMatch[1] : null,
    quotes: {
      primary: sentences[0] || clean.slice(0, 260),
      investmentEvidence: invSentence,
      jobsEvidence: jobsSentence,
      stageEvidence: stageSentence,
    },
    warnings: [
      !districts.length ? 'No explicit AP district name matched in text; verify location manually.' : null,
      !invMatch ? 'No explicit INR crore investment figure found.' : null,
      'Extracted draft requires human editorial verification before publishing.',
    ].filter(Boolean),
  };
}

export async function POST(req: NextRequest) {
  const gate = await guardAiRequest(req, 'ai-document');
  if (!gate.ok) return gate.response;

  let text = '';
  try {
    const body = await req.json();
    text = String(body.text || '').trim().slice(0, 12000);
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400, headers: gate.headers });
  }

  if (text.length < 40) {
    return NextResponse.json(
      { error: 'Paste at least 40 characters of GO, tender, or press release text.' },
      { status: 400, headers: gate.headers }
    );
  }

  const cacheKey = buildCacheKey('ai-document', { text, engine: gate.allowOpenAi ? 'auto' : 'grounded' });
  const cached = await getCachedJson<Record<string, unknown>>(cacheKey);
  if (cached) {
    await recordAiInvocation({
      route: 'ai-document',
      detail: text.slice(0, 70),
      engine: `${String(cached.engine || 'extractor')} (cached)`,
      status: 200,
      cached: true,
    });
    return NextResponse.json({ ...cached, cached: true }, { headers: { ...gate.headers, 'X-Cache': 'HIT' } });
  }

  const base = extractDeterministic(text);

  const openaiKey = gate.allowOpenAi ? process.env.OPENAI_API_KEY : undefined;
  if (openaiKey) {
    try {
      const llmRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.APDI_EXTRACTION_MODEL || 'gpt-4.1-mini',
          temperature: 0,
          max_tokens: 450,
          messages: [
            {
              role: 'system',
              content:
                'Extract a concise 2-sentence factual summary of this Andhra Pradesh document using ONLY verbatim facts from the text. Never extrapolate.',
            },
            { role: 'user', content: text.slice(0, 8000) },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (llmRes.ok) {
        const out = await llmRes.json();
        const summary = out?.choices?.[0]?.message?.content?.trim();
        if (summary) {
          const outPayload = { ...base, engine: 'openai-grounded-extractor', summary };
          await setCachedJson(cacheKey, outPayload, 6 * 3600);
          await recordAiInvocation({
            route: 'ai-document',
            detail: text.slice(0, 70),
            engine: 'openai-grounded-extractor',
            status: 200,
            cached: false,
            usedOpenAi: true,
          });
          return NextResponse.json(outPayload, { headers: { ...gate.headers, 'X-Cache': 'MISS' } });
        }
      }
    } catch {
      // fall through
    }
  }

  const fallbackPayload = {
    ...base,
    summary: base.quotes.primary,
  };
  await setCachedJson(cacheKey, fallbackPayload, 6 * 3600);
  await recordAiInvocation({
    route: 'ai-document',
    detail: text.slice(0, 70),
    engine: base.engine,
    status: 200,
    cached: false,
  });
  return NextResponse.json(fallbackPayload, { headers: { ...gate.headers, 'X-Cache': 'MISS' } });
}
