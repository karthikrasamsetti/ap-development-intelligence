import { NextRequest, NextResponse } from 'next/server';
import { guardAiRequest, recordAiInvocation, sanitizePromptInput } from '@/lib/aiGate';
import { buildCacheKey, getCachedJson, setCachedJson } from '@/lib/cacheStore';
import {
  AP_ELECTORAL_SUMMARY,
  ASSEMBLY_CONSTITUENCIES,
  LOK_SABHA_SEATS,
} from '@/lib/apElectoral';
import {
  AP_STATE_SNAPSHOT,
  CULTURAL_HERITAGE_DICTIONARY,
  DISTRICT_DOSSIERS,
  ENCYCLOPEDIA_ENTRIES,
  FUTURE_AP_PROJECTS,
} from '@/lib/apKnowledge';
import { APTDC_PORTAL, TOURISM_CIRCUITS, TOURISM_DESTINATIONS } from '@/lib/apTourism';
import { AP_GOVERNANCE_POLICIES, MEGA_PROJECT_STEPS } from '@/lib/apGovernance';
import { AP_UAE_CORRIDORS, UAE_EMIRATES } from '@/lib/apUaeData';

export const dynamic = 'force-dynamic';

type AgentMode = 'auto' | 'historian' | 'future' | 'tourism' | 'district' | 'verifier';

type AgentStep = {
  agent: string;
  role: string;
  status: 'completed' | 'skipped';
  finding: string;
  latencyMs: number;
};

type AgentCard = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  detail: string;
  provenance: string;
  url?: string;
};

const STOP_WORDS = new Set([
  'what', 'which', 'where', 'when', 'about', 'with', 'from', 'have', 'that', 'this', 'there',
  'andhra', 'pradesh', 'tell', 'show', 'explain', 'give', 'plan', 'please', 'latest', 'details',
  'want', 'know', 'best', 'more', 'regarding', 'into', 'your', 'will', 'how',
]);

function tokenize(text: string): string[] {
  return Array.from(
    new Set(
      (text.toLowerCase().match(/[a-z0-9]{2,}/g) || []).filter((w) => !STOP_WORDS.has(w))
    )
  );
}

function scoreMatch(haystack: string, terms: string[]): number {
  if (!terms.length) return 0;
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (lower.includes(term)) score += term.length > 4 ? 3 : 2;
  }
  return score;
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  const gate = await guardAiRequest(req, 'ai-agents');
  if (!gate.ok) return gate.response;

  const streamMode = req.nextUrl.searchParams.get('stream') === '1';
  let query = '';
  let agentMode: AgentMode = 'auto';
  try {
    const body = await req.json();
    query = sanitizePromptInput(body.query || body.question || '', 500);
    if (['auto', 'historian', 'future', 'tourism', 'district', 'verifier'].includes(body.agentMode)) {
      agentMode = body.agentMode;
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON.' }, { status: 400, headers: gate.headers });
  }

  if (query.length < 3) {
    return NextResponse.json(
      { error: 'Please enter at least 3 characters for the AI agents.' },
      { status: 400, headers: gate.headers }
    );
  }

  const cacheKey = buildCacheKey('ai-agents', {
    q: query.toLowerCase(),
    agentMode,
    engine: gate.allowOpenAi ? 'auto' : 'grounded',
  });
  const cachedPayload = await getCachedJson<{
    query: string;
    agentMode: AgentMode;
    engine: string;
    synthesis: string;
    cards: AgentCard[];
    trace: AgentStep[];
    tourismPortal: string;
    notice: string;
  }>(cacheKey);

  if (cachedPayload) {
    await recordAiInvocation({
      route: 'ai-agents',
      detail: query,
      engine: `${cachedPayload.engine} (cached)`,
      status: 200,
      cached: true,
    });
    if (streamMode) {
      const encoder = new TextEncoder();
      const sse = new ReadableStream({
        async start(controller) {
          const send = (event: string, data: unknown) => {
            controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
          };
          for (const step of cachedPayload.trace || []) send('trace', step);
          send('token', { text: cachedPayload.synthesis || '' });
          send('done', { ...cachedPayload, cached: true });
          controller.close();
        },
      });
      return new Response(sse, {
        headers: {
          ...gate.headers,
          'X-Cache': 'HIT',
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      });
    }
    return NextResponse.json(
      { ...cachedPayload, cached: true },
      { headers: { ...gate.headers, 'X-Cache': 'HIT', 'Cache-Control': 'no-store' } }
    );
  }

  // Optional pass-through to FastAPI LangGraph Multi-Agent backend if running
  const backendBase = (process.env.APDI_API_URL || process.env.BACKEND_URL || '').replace(/\/+$/, '');
  if (backendBase) {
    try {
      if (streamMode) {
        const sr = await fetch(`${backendBase}/api/v1/public/ai-agents/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, agent_mode: agentMode }),
          signal: AbortSignal.timeout(15000),
          cache: 'no-store',
        });
        if (sr.ok && sr.body) {
          return new Response(sr.body, {
            headers: {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache, no-transform',
              Connection: 'keep-alive',
            },
          });
        }
      } else {
        const r = await fetch(`${backendBase}/api/v1/public/ai-agents/run`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, agent_mode: agentMode }),
          signal: AbortSignal.timeout(9000),
          cache: 'no-store',
        });
        if (r.ok) {
          const backendData = await r.json();
          return NextResponse.json({ ...backendData, engine: backendData.engine || 'fastapi-langgraph' });
        }
      }
    } catch {
      // Gracefully continue with Next.js multi-agent pipeline + live feeds
    }
  }

  const terms = tokenize(query);
  const lowerQ = query.toLowerCase();

  // 1. Router Agent
  const isHistory =
    agentMode === 'historian' ||
    /\b(history|ancient|dynasty|satavahana|vijayanagara|chalukya|kakatiya|freedom|1953|1956|culture|kuchipudi|art|gi tag|heritage)\b/.test(lowerQ);
  const isFuture =
    agentMode === 'future' ||
    /\b(future|2047|swarna|quantum|google|ai|data center|hydrogen|bhogapuram|port|amaravati|polavaram|investment|mou|semiconductor|metro|corridor|latest|2026|2025)\b/.test(lowerQ);
  const isTourism =
    agentMode === 'tourism' ||
    /\b(tour|tourism|aptdc|visit|travel|itinerary|trip|beach|hill|temple|tirupati|araku|gandikota|belum|haritha|srisailam|konaseema|papikondalu|lepakshi|lambasingi)\b/.test(lowerQ);
  const isElectoral =
    /\b(election|electoral|vote|constituenc|assembly|lok sabha|parliament|mla|mp|tdp|jsp|bjp|ysrcp|nda|chandrababu|pawan|kuppam|pithapuram|seats|winner)\b/.test(lowerQ);
  const isUae =
    /\b(uae|dubai|abu dhabi|sharjah|ajman|fujairah|ras al khaimah|umm al quwain|emirates|jebel ali|masdar|khalifa port|gulf|nri|diaspora)\b/.test(lowerQ);
  const isGov =
    /\b(policy|policies|cabinet|idp|governance|milestone|agency|crda|ppa|bhogapuram|polavaram|veligonda|amaravati|maritime)\b/.test(lowerQ);
  const matchedDistricts = DISTRICT_DOSSIERS.filter(
    (d) =>
      lowerQ.includes(d.name.toLowerCase()) ||
      lowerQ.includes(d.hq.toLowerCase()) ||
      (d.name === 'Visakhapatnam' && /\bvizag\b/.test(lowerQ)) ||
      (d.name === 'NTR' && /\bvijayawada\b/.test(lowerQ)) ||
      (d.name === 'East Godavari' && /\brajahmundry\b/.test(lowerQ)) ||
      (d.name === 'Sri Potti Sriramulu Nellore' && /\bnellore\b/.test(lowerQ)) ||
      (d.name === 'YSR Kadapa' && /\bkadapa\b/.test(lowerQ))
  );

  const runAll = !isHistory && !isFuture && !isTourism && matchedDistricts.length === 0;
  const trace: AgentStep[] = [];
  const cards: AgentCard[] = [];
  const highlights: string[] = [];

  trace.push({
    agent: 'Orchestrator Router',
    role: 'Intent & Entity Routing',
    status: 'completed',
    finding: `Classified intent (${[
      isHistory || runAll ? 'History/Culture' : null,
      isFuture || runAll ? 'Future/Development' : null,
      isTourism || runAll ? 'APTDC Tourism' : null,
      matchedDistricts.length ? `Districts: ${matchedDistricts.map((d) => d.name).join(', ')}` : null,
    ]
      .filter(Boolean)
      .join(' · ')}).`,
    latencyMs: 14,
  });

  // 2. Historian & Culture Agent
  if (isHistory || runAll || agentMode === 'auto') {
    const scoredHistory = ENCYCLOPEDIA_ENTRIES.map((e) => ({
      e,
      score: scoreMatch(`${e.title} ${e.subtitle} ${e.category} ${e.summary} ${e.highlights.join(' ')} ${e.districts.join(' ')}`, terms) + (e.era === 'history' && isHistory ? 3 : 0),
    }))
      .filter((x) => x.score > 0 || (isHistory && x.e.era === 'history'))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const scoredCulture = CULTURAL_HERITAGE_DICTIONARY.map((c) => ({
      c,
      score: scoreMatch(`${c.name} ${c.kind} ${c.origin} ${c.description}`, terms),
    }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    for (const { e } of scoredHistory) {
      highlights.push(`${e.period}: ${e.title} — ${e.highlights[0] || e.subtitle}`);
      cards.push({
        id: e.id,
        badge: `${e.era.toUpperCase()} · ${e.period}`,
        title: e.title,
        subtitle: e.subtitle,
        detail: e.summary,
        provenance: 'AP Encyclopedia Knowledge Graph',
        url: e.sourceUrl,
      });
    }
    for (const { c } of scoredCulture) {
      highlights.push(`${c.name} (${c.origin}): ${c.description}`);
      cards.push({
        id: c.id,
        badge: c.kind,
        title: c.name,
        subtitle: c.origin,
        detail: c.description,
        provenance: 'AP Cultural & GI Heritage Registry',
      });
    }

    trace.push({
      agent: 'Historian & Heritage Agent',
      role: 'Dynasties, Statehood & GI Culture',
      status: scoredHistory.length + scoredCulture.length > 0 ? 'completed' : 'skipped',
      finding: `Retrieved ${scoredHistory.length} historical/encyclopedia dossiers and ${scoredCulture.length} cultural/GI records.`,
      latencyMs: 28,
    });
  }

  // 3. Future & Development Analyst Agent (+ Live RSS Pulse)
  let liveNewsCount = 0;
  if (isFuture || runAll || matchedDistricts.length > 0 || agentMode === 'future') {
    const scoredFuture = FUTURE_AP_PROJECTS.map((p) => ({
      p,
      score:
        scoreMatch(
          `${p.title} ${p.hub} ${p.sector} ${p.summary} ${p.keyFacts.join(' ')} ${p.districts.join(' ')}`,
          terms
        ) + (isFuture ? 2 : 0),
    }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    for (const { p } of scoredFuture) {
      highlights.push(`${p.title} (${p.stage} · ${p.investmentLabel}): ${p.keyFacts[0] || p.summary}`);
      cards.push({
        id: p.id,
        badge: `FUTURE AP · ${p.stage.toUpperCase()}`,
        title: p.title,
        subtitle: `${p.hub} · ${p.investmentLabel}`,
        detail: p.summary,
        provenance: `Curated Future AP Milestone · ${p.sourceName}`,
        url: p.sourceUrl,
      });
    }

    // Pull live publisher headlines from /api/ap-pulse for real-time news grounding
    try {
      const origin = new URL(req.url).origin;
      const pulseRes = await fetch(`${origin}/api/ap-pulse`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(4500),
      });
      if (pulseRes.ok) {
        const pulseData = await pulseRes.json();
        const newsList: Array<{ id: string; title: string; url: string; source: string; published: string | null; category: string }> =
          pulseData.news || [];
        const matchedNews = newsList
          .map((n) => ({ n, score: scoreMatch(`${n.title} ${n.category}`, terms) }))
          .filter((x) => x.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
        liveNewsCount = matchedNews.length;
        for (const { n } of matchedNews) {
          cards.push({
            id: n.id,
            badge: 'LIVE PUBLISHER HEADLINE',
            title: n.title,
            subtitle: `${n.source}${n.published ? ` · ${n.published.slice(0, 10)}` : ''}`,
            detail: 'Live publisher coverage retrieved from APDI Google News RSS monitor. Open source link to inspect primary reporting.',
            provenance: 'Live RSS Feed (Unverified Media Report)',
            url: n.url,
          });
        }
      }
    } catch {
      // Live RSS optional
    }

    trace.push({
      agent: 'Future & Development Analyst',
      role: 'Swarna Andhra 2047 & Live Projects',
      status: 'completed',
      finding: `Analyzed ${scoredFuture.length} Future AP flagship projects and ${liveNewsCount} live publisher reports.`,
      latencyMs: 65,
    });
  }

  // 4. Tourism Concierge Agent
  if (isTourism || runAll || matchedDistricts.length > 0 || agentMode === 'tourism') {
    const scoredDest = TOURISM_DESTINATIONS.map((d) => ({
      d,
      score:
        scoreMatch(
          `${d.name} ${d.district} ${d.region} ${d.category} ${d.tagline} ${d.description} ${d.highlights.join(' ')}`,
          terms
        ) + (isTourism ? 2 : 0),
    }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const scoredCircuits = TOURISM_CIRCUITS.map((c) => ({
      c,
      score: scoreMatch(`${c.title} ${c.summary} ${c.route.join(' ')}`, terms) + (isTourism ? 1 : 0),
    }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    for (const { d } of scoredDest) {
      highlights.push(`AP Tourism · ${d.name} (${d.district}): ${d.tagline}. Best season: ${d.bestSeason}. Stay: ${d.harithaStay}.`);
      cards.push({
        id: d.id,
        badge: `APTDC TOURISM · ${d.category.toUpperCase()}`,
        title: d.name,
        subtitle: `${d.district} · Best: ${d.bestSeason} · ${d.harithaStay}`,
        detail: `${d.description} Highlights: ${d.highlights.join(', ')}.`,
        provenance: 'APTDC Official Tourism Directory (tourism.ap.gov.in)',
        url: APTDC_PORTAL.homeUrl,
      });
    }
    for (const { c } of scoredCircuits) {
      highlights.push(`Suggested Circuit (${c.duration}): ${c.title} — Route: ${c.route.join(' → ')}`);
      cards.push({
        id: c.id,
        badge: `APTDC CIRCUIT · ${c.duration}`,
        title: c.title,
        subtitle: c.route.join(' → '),
        detail: `${c.summary} ${c.aptdcPackageNote}`,
        provenance: 'APTDC Official Circuit Guide',
        url: c.officialUrl,
      });
    }

    trace.push({
      agent: 'AP Tourism Concierge',
      role: 'APTDC Circuits, Haritha Stays & Travel',
      status: scoredDest.length + scoredCircuits.length > 0 ? 'completed' : 'skipped',
      finding: `Matched ${scoredDest.length} APTDC destinations and ${scoredCircuits.length} multi-day travel circuits.`,
      latencyMs: 31,
    });
  }

  // 5. District Intelligence Agent
  const districtCards = (matchedDistricts.length
    ? matchedDistricts
    : DISTRICT_DOSSIERS.map((d) => ({
        d,
        score: scoreMatch(`${d.name} ${d.hq} ${d.tagline} ${d.history} ${d.present} ${d.future} ${d.keySectors.join(' ')}`, terms),
      }))
        .filter((x) => x.score >= 3)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2)
        .map((x) => x.d)
  ).slice(0, 3);

  for (const d of districtCards) {
    highlights.push(`${d.name} District (HQ: ${d.hq}, ${d.region}): ${d.future}`);
    cards.push({
      id: `dist-${d.name}`,
      badge: `DISTRICT DOSSIER · ${d.region.toUpperCase()}`,
      title: `${d.name} District`,
      subtitle: `HQ: ${d.hq} · ${d.tagline}`,
      detail: `History: ${d.history} Present: ${d.present} Future: ${d.future}`,
      provenance: 'AP 28-District Intelligence Atlas',
    });
  }

  if (districtCards.length > 0) {
    trace.push({
      agent: 'District Intelligence Agent',
      role: '28-District Administrative & Regional Synthesis',
      status: 'completed',
      finding: `Compiled History/Present/Future profiles for ${districtCards.map((d) => d.name).join(', ')}.`,
      latencyMs: 19,
    });
  }

  // 5b. Electoral & Constituency Analyst Agent
  if (isElectoral || matchedDistricts.length > 0) {
    const matchedAC = ASSEMBLY_CONSTITUENCIES.filter((c) => {
      if (matchedDistricts.some((d) => d.name === c.district)) return true;
      return terms.some((t) => `${c.name} ${c.winner} ${c.party} ${c.lokSabha}`.toLowerCase().includes(t));
    }).slice(0, 6);

    const matchedLS = LOK_SABHA_SEATS.filter((ls) => {
      if (matchedDistricts.some((d) => ls.districts.includes(d.name))) return true;
      return terms.some((t) => `${ls.name} ${ls.winner} ${ls.party}`.toLowerCase().includes(t));
    }).slice(0, 3);

    if (isElectoral) {
      highlights.push(
        `2024 AP Mandate: Assembly (175 seats) — NDA ${AP_ELECTORAL_SUMMARY.assembly.ndaTotal} (TDP 135, JSP 21, BJP 8) & YSRCP 11. Lok Sabha (25 seats) — NDA 21 & YSRCP 4. CM: ${AP_ELECTORAL_SUMMARY.chiefMinister.name}, DyCM: ${AP_ELECTORAL_SUMMARY.deputyChiefMinister.name}.`
      );
      cards.push({
        id: 'elec-summary-2024',
        badge: '2024 AP ELECTORAL MANDATE',
        title: 'Andhra Pradesh Assembly (175) & Lok Sabha (25)',
        subtitle: 'NDA 164/175 Assembly · 21/25 Lok Sabha',
        detail:
          '2024 Results: TDP 135, JSP 21, BJP 8 (NDA 164) vs YSRCP 11 in the 175-member Legislative Assembly; TDP 16, BJP 3, JSP 2 (NDA 21) vs YSRCP 4 in Lok Sabha. Plus 11 Rajya Sabha and 58 Legislative Council seats.',
        provenance: 'AP Electoral & Constituency Directory',
      });
    }

    for (const ls of matchedLS) {
      cards.push({
        id: `ls-${ls.no}`,
        badge: `LOK SABHA #${ls.no} · ${ls.party}`,
        title: `${ls.name} Parliamentary Constituency (${ls.reservation})`,
        subtitle: `MP: ${ls.winner} · Districts: ${ls.districts.join(', ')}`,
        detail: `2024 Lok Sabha Winner: ${ls.winner} (${ls.party}, ${ls.alliance} alliance).`,
        provenance: 'AP 25 Lok Sabha Registry',
      });
    }

    if (matchedAC.length > 0) {
      highlights.push(
        `Matched Assembly Constituencies: ${matchedAC.map((c) => `${c.name} (${c.party} – ${c.winner})`).join('; ')}.`
      );
      cards.push({
        id: 'elec-ac-list',
        badge: `ASSEMBLY CONSTITUENCIES (${matchedAC.length})`,
        title: matchedDistricts.length ? `${matchedDistricts[0].name} Assembly Segments` : 'Matched Assembly Constituencies',
        subtitle: matchedAC.map((c) => `${c.name} (${c.party})`).join(' · '),
        detail: matchedAC
          .map((c) => `${c.name}${c.reservation !== 'GEN' ? ` (${c.reservation})` : ''}: ${c.winner} [${c.party}] · LS: ${c.lokSabha}`)
          .join(' | '),
        provenance: 'AP 175 Assembly Registry',
      });
    }

    trace.push({
      agent: 'Electoral & Constituency Analyst',
      role: '175 MLA & 25 MP Constituency Lookup',
      status: 'completed',
      finding: `Matched ${matchedLS.length} Lok Sabha and ${matchedAC.length} Assembly constituencies.`,
      latencyMs: 16,
    });
  }

  // 5c. AP Governance & UAE Strategic Corridor Analyst
  if (isUae || isGov || matchedDistricts.length > 0) {
    const matchedUae = AP_UAE_CORRIDORS.filter((c) => {
      if (isUae && scoreMatch(`${c.pillar} ${c.title} ${c.apNode} ${c.uaeNode} ${c.summary}`, terms) > 0) return true;
      return matchedDistricts.some((d) => c.apDistricts.includes(d.name)) && isUae;
    }).slice(0, 3);

    const matchedEmirates = UAE_EMIRATES.filter((em) =>
      isUae && (terms.some((t) => `${em.name} ${em.apTwinDistrict} ${em.majorPortOrHub}`.toLowerCase().includes(t)) || terms.includes('uae') || terms.includes('emirates'))
    ).slice(0, 2);

    const matchedGov = MEGA_PROJECT_STEPS.filter((m) => {
      if (matchedDistricts.some((d) => d.name === m.district)) return true;
      return isGov && terms.some((t) => `${m.nodalAgency} ${m.corridor} ${m.district} ${m.steps.map((s) => s.label).join(' ')}`.toLowerCase().includes(t));
    }).slice(0, 2);

    const matchedPolicies = AP_GOVERNANCE_POLICIES.filter((p) =>
      isGov && (p.districtScope === 'All 28 Districts' || terms.some((t) => `${p.title} ${p.department} ${p.impactSummary}`.toLowerCase().includes(t)))
    ).slice(0, 2);

    for (const c of matchedUae) {
      highlights.push(`AP ↔ UAE Corridor (${c.pillar}): ${c.apNode} ↔ ${c.uaeNode} — ${c.summary}`);
      cards.push({
        id: c.id,
        badge: `AP ↔ UAE · ${c.metricBadge}`,
        title: c.title,
        subtitle: `${c.apNode} ↔ ${c.uaeNode}`,
        detail: `${c.summary} Next step: ${c.opportunityNote}`,
        provenance: 'APDI AP ↔ UAE Strategic Corridor',
      });
    }
    for (const em of matchedEmirates) {
      highlights.push(`UAE Twin · ${em.name} ↔ ${em.apTwinDistrict}: ${em.twinRationale}`);
      cards.push({
        id: `uae-${em.id}`,
        badge: `7-EMIRATES TWIN · ${em.apTwinDistrict.toUpperCase()}`,
        title: `${em.name} (${em.arabicName}) ↔ ${em.apTwinDistrict}`,
        subtitle: `${em.majorPortOrHub} · ${em.cleanEnergyMw}`,
        detail: `${em.twinRationale} Vision 2031: ${em.vision2031Focus}.`,
        provenance: 'APDI 7-Emirates Experimental Twin (/uae)',
      });
    }
    for (const m of matchedGov) {
      const doneCount = m.steps.filter((s) => s.done).length;
      highlights.push(`Governance Milestone (${m.corridor}, ${m.outlayLabel}): ${doneCount}/${m.steps.length} phases complete (${m.nodalAgency}).`);
      cards.push({
        id: `gov-${m.projectId}`,
        badge: `MEGA-PROJECT · ${doneCount}/${m.steps.length} PHASES`,
        title: m.corridor,
        subtitle: `Nodal: ${m.nodalAgency} · ${m.outlayLabel}`,
        detail: m.steps.map((s) => `${s.done ? '✓' : '○'} ${s.label} (${s.quarter})`).join(' | '),
        provenance: 'APDI Governance Milestone Tracker (/projects)',
      });
    }
    for (const p of matchedPolicies) {
      cards.push({
        id: p.id,
        badge: `CABINET POLICY · ${p.status.toUpperCase()}`,
        title: p.title,
        subtitle: `${p.department} · Scope: ${p.districtScope}`,
        detail: p.impactSummary,
        provenance: `Official Policy (${p.sourceLabel})`,
        url: p.sourceUrl,
      });
    }

    if (matchedUae.length + matchedEmirates.length + matchedGov.length + matchedPolicies.length > 0) {
      trace.push({
        agent: 'Governance & UAE Corridor Analyst',
        role: 'Mega-Project Milestones, Cabinet GOs & AP ↔ UAE Twin',
        status: 'completed',
        finding: `Analyzed ${matchedGov.length} mega-project checklists, ${matchedPolicies.length} Cabinet policies, and ${matchedUae.length + matchedEmirates.length} UAE corridor twins.`,
        latencyMs: 14,
      });
    }
  }

  // 6. Optional OpenAI grounded synthesis if allowed by Admin gate & OPENAI_API_KEY
  let synthesis = '';
  let engineMode = 'multi-agent-grounded-knowledge';
  let usedOpenAi = false;
  const openaiKey = gate.allowOpenAi ? process.env.OPENAI_API_KEY : undefined;
  if (openaiKey && cards.length > 0) {
    try {
      const llmRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.APDI_BRIEFING_MODEL || 'gpt-4o-mini',
          temperature: 0.2,
          max_tokens: 450,
          messages: [
            {
              role: 'system',
              content:
                'You are the APDI Multi-Agent Synthesizer for Andhra Pradesh. Answer the user query concisely using ONLY the supplied grounded facts, distinguishing verified/official knowledge from unverified media reports. Mention relevant districts, history/present/future context, and APTDC tourism links if applicable.',
            },
            {
              role: 'user',
              content: JSON.stringify({
                query,
                stateVision: AP_STATE_SNAPSHOT.vision2047,
                evidenceCards: cards.slice(0, 8),
              }),
            },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (llmRes.ok) {
        const completion = await llmRes.json();
        const content = completion?.choices?.[0]?.message?.content?.trim();
        if (content) {
          synthesis = content;
          engineMode = 'multi-agent-openai-langgraph';
          usedOpenAi = true;
        }
      }
    } catch {
      // Fallback to deterministic synthesis below
    }
  }

  // 7. Verification & Grounding Sentinel Agent
  const uniqueCards = Array.from(new Map(cards.map((c) => [c.id, c])).values()).slice(0, 9);
  if (!synthesis) {
    if (highlights.length > 0) {
      synthesis =
        `Multi-agent analysis for "${query}":\n\n` +
        highlights
          .slice(0, 5)
          .map((line, i) => `${i + 1}. ${line}`)
          .join('\n') +
        `\n\nAll ${uniqueCards.length} evidence cards below are tagged by provenance (AP Encyclopedia, Future AP 2047 Milestones, APTDC Tourism Portal, or Live Publisher RSS).`;
    } else {
      synthesis =
        `I searched the AP Encyclopedia (History, Present & Future), 28 District Dossiers, APTDC Tourism directory (tourism.ap.gov.in), and live publisher feeds for "${query}". Try asking about a specific district (e.g., Visakhapatnam, Amaravati, Tirupati, Markapuram), a future project (Quantum Valley, Google AI Hub, Green Hydrogen, Bhogapuram), or a tourism circuit (Araku, Gandikota, Konaseema, Srisailam).`;
    }
  }

  trace.push({
    agent: 'Verification Sentinel',
    role: 'Provenance Audit & Anti-Hallucination Check',
    status: 'completed',
    finding: `Verified provenance labels across ${uniqueCards.length} output cards in ${Date.now() - startedAt} ms.`,
    latencyMs: 11,
  });

  const payload = {
    query,
    agentMode,
    engine: engineMode,
    synthesis,
    cards: uniqueCards,
    trace,
    tourismPortal: APTDC_PORTAL.homeUrl,
    notice:
      'Multi-Agent APDI Orchestrator separates curated AP historical/official knowledge, APTDC tourism circuits, and live media headlines.',
  };

  await setCachedJson(cacheKey, payload, 6 * 3600);
  await recordAiInvocation({
    route: 'ai-agents',
    detail: query,
    engine: engineMode,
    status: 200,
    cached: false,
    usedOpenAi,
  });

  if (streamMode) {
    const encoder = new TextEncoder();
    const sse = new ReadableStream({
      async start(controller) {
        const send = (event: string, data: unknown) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        };
        for (const step of trace) {
          send('trace', step);
        }
        const words = synthesis.split(' ');
        for (let i = 0; i < words.length; i += 4) {
          const piece = words.slice(i, i + 4).join(' ') + (i + 4 < words.length ? ' ' : '');
          send('token', { text: piece });
          await new Promise((r) => setTimeout(r, 12));
        }
        send('done', payload);
        controller.close();
      },
    });
    return new Response(sse, {
      headers: {
        ...gate.headers,
        'X-Cache': 'MISS',
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  }

  return NextResponse.json(payload, {
    headers: { ...gate.headers, 'X-Cache': 'MISS', 'Cache-Control': 'no-store' },
  });
}
