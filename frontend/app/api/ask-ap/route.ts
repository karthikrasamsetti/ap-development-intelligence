import { NextRequest, NextResponse } from 'next/server';
import { guardAiRequest, recordAiInvocation, sanitizePromptInput } from '@/lib/aiGate';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const gate = await guardAiRequest(req, 'ask-ap');
  if (!gate.ok) return gate.response;

  let q = '';
  try {
    const b = await req.json();
    q = sanitizePromptInput(b.question || '', 350);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400, headers: gate.headers });
  }
  if (q.length < 3) {
    return NextResponse.json({ error: 'Enter a question of at least 3 characters.' }, { status: 400, headers: gate.headers });
  }

  try {
    const origin = new URL(req.url).origin;
    const r = await fetch(`${origin}/api/ap-pulse`, { cache: 'no-store', signal: AbortSignal.timeout(18000) });
    if (!r.ok) throw Error('Source feed unavailable');
    const data = await r.json();
    const terms = [...new Set(q.toLowerCase().match(/[a-z]{3,}/g) || [])].filter(
      (x) => !['what', 'which', 'about', 'latest', 'please', 'tell', 'show', 'from', 'with', 'andhra', 'pradesh', 'today', 'news', 'the', 'for', 'are', 'has'].includes(x)
    );
    const rows = [...(data.news || []), ...(data.archive || [])];
    const scored = rows
      .map((x: { title: string; summary: string; category: string }) => ({
        x,
        score: terms.reduce(
          (a, t) =>
            a +
            (x.title.toLowerCase().includes(t) ? 4 : 0) +
            (x.summary.toLowerCase().includes(t) ? 1 : 0) +
            (x.category.includes(t) ? 2 : 0),
          0
        ),
      }))
      .sort((a, b) => b.score - a.score);
    const matches = scored.filter((y) => y.score > 0).slice(0, 8).map((y) => y.x);
    const results = matches.length ? matches : terms.length ? [] : rows.slice(0, 6);
    await recordAiInvocation({
      route: 'ask-ap',
      detail: q,
      engine: 'source-retrieval',
      status: 200,
      cached: false,
    });
    return NextResponse.json(
      {
        answer: results.length
          ? `I found ${results.length} source-linked items relevant to your question. These are publisher reports or collected documents, not independently verified conclusions. Review the original sources below.`
          : 'No directly matching source was found in the current collection. Try a district, project, sector or company name.',
        items: results,
        mode: 'source_retrieval',
        notice: 'Evidence search, not generative AI. No claim is synthesized without source support.',
      },
      { headers: gate.headers }
    );
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Search unavailable' },
      { status: 503, headers: gate.headers }
    );
  }
}
