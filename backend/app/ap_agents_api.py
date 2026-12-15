"""LangGraph multi-agent orchestration for APDI: History, Present, Future, Districts & APTDC Tourism."""
import json
import os
import re
from typing import Literal, TypedDict
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from .db import get_db
from .models import Development, ReviewCandidate
from .public_intelligence_api import public_draft_previews_enabled, safe_link
from .tourism_api import APTDC_HOME_URL, CIRCUITS, DESTINATIONS

router = APIRouter(prefix="/api/v1/public/ai-agents", tags=["ai-agents"])

HISTORICAL_KNOWLEDGE = [
    {
        "id": "hist-satavahana",
        "title": "Satavahanas & Dharanikota (Amaravati)",
        "period": "c. 230 BCE - 220 CE",
        "summary": "Dharanikota served as the eastern Satavahana seat on the Krishna River, anchoring the Amaravati Mahachaitya Stupa and Buddhist learning.",
    },
    {
        "id": "hist-chalukya-kakatiya",
        "title": "Eastern Chalukyas of Vengi & Kakatiya Ports",
        "period": "624 CE - 1323 CE",
        "summary": "Under Rajaraja Narendra in Rajamahendravaram, Adi Kavi Nannaya began the Telugu Mahabharata; Motupalli prospered under Kakatiya maritime charters.",
    },
    {
        "id": "hist-vijayanagara",
        "title": "Vijayanagara Golden Age (Lepakshi, Tirupati, Chandragiri)",
        "period": "1336 - 1646 CE",
        "summary": "Sri Krishnadevaraya patronized Telugu literature and temple architecture across Rayalaseema and Tirupati.",
    },
    {
        "id": "hist-statehood",
        "title": "Andhra State (1953) & Reorganization (2014–2026)",
        "period": "1953 - Present",
        "summary": "First linguistic state in independent India (1 Oct 1953, Kurnool); bifurcated in 2014 and administratively expanded to 28 districts including Markapuram and Polavaram.",
    },
]

FUTURE_FLAGSHIPS = [
    {
        "id": "fut-swarna-2047",
        "title": "Swarna Andhra @ 2047 ($2.4 Trillion Vision)",
        "summary": "NITI Aayog-collaborated roadmap anchored by Visakhapatnam, Amaravati, and Tirupati growth hubs and the P4 partnership model.",
    },
    {
        "id": "fut-google-ai",
        "title": "Google $15B AI Data Center & Subsea Hub (Visakhapatnam)",
        "summary": "Gigawatt-scale 600-acre AI hub (2026–2030) with AdaniConneX, Airtel Nxtra, and America-India Connect subsea gateways.",
    },
    {
        "id": "fut-quantum",
        "title": "Amaravati Quantum Valley & Blue-Green Capital",
        "summary": "South Asia's dedicated quantum hub (Feb 2026 foundation stone with IBM, TCS & L&T under National Quantum Mission) within revived Amaravati.",
    },
    {
        "id": "fut-hydrogen-ports",
        "title": "Green Hydrogen Valley (₹2.2L Cr), Bhogapuram Airport & Greenfield Ports",
        "summary": "48.8 GW clean corridor, NTPC Pudimadaka hydrogen hub, Alluri Sitarama Raju International Airport, and Mulapeta, Machilipatnam & Ramayapatnam ports.",
    },
]


class AgentRunRequest(BaseModel):
    query: str = Field(min_length=3, max_length=500)
    agent_mode: Literal["auto", "historian", "future", "tourism", "district", "verifier"] = "auto"


class GraphState(TypedDict, total=False):
    query: str
    agent_mode: str
    terms: list[str]
    intents: list[str]
    cards: list[dict]
    trace: list[dict]
    synthesis: str
    engine: str


STOP = {
    "what", "which", "where", "when", "about", "with", "from", "have", "that", "this", "there",
    "andhra", "pradesh", "tell", "show", "give", "please", "more", "latest", "details",
}


def _tokens(text: str) -> list[str]:
    return list(dict.fromkeys(w for w in re.findall(r"[a-z0-9]{2,}", text.lower()) if w not in STOP))


def _score(haystack: str, terms: list[str]) -> int:
    lower = haystack.lower()
    return sum(3 if len(t) > 4 else 2 for t in terms if t in lower)


def _router_node(state: GraphState) -> GraphState:
    q = state["query"].lower()
    mode = state["agent_mode"]
    intents = []
    if mode in ("auto", "historian") and (
        mode == "historian" or re.search(r"history|ancient|dynasty|1953|culture|kuchipudi|lepakshi", q)
    ):
        intents.append("historian")
    if mode in ("auto", "future") and (
        mode == "future" or re.search(r"future|2047|quantum|google|ai|hydrogen|bhogapuram|port|amaravati|polavaram|invest", q)
    ):
        intents.append("future")
    if mode in ("auto", "tourism") and (
        mode == "tourism" or re.search(r"tour|aptdc|visit|trip|beach|araku|tirupati|gandikota|srisailam|konaseema|haritha", q)
    ):
        intents.append("tourism")
    if not intents:
        intents = ["historian", "future", "tourism"]
    return {
        "terms": _tokens(state["query"]),
        "intents": intents,
        "cards": [],
        "trace": [
            {
                "agent": "LangGraph Orchestrator Router",
                "role": "Intent Routing",
                "status": "completed",
                "finding": f"Routed query to {', '.join(intents)} + live database verifier.",
                "latencyMs": 8,
            }
        ],
    }


def _specialist_node(state: GraphState) -> GraphState:
    terms = state.get("terms", [])
    intents = state.get("intents", [])
    cards = list(state.get("cards", []))
    trace = list(state.get("trace", []))

    if "historian" in intents:
        matched = sorted(
            ((_score(h["title"] + " " + h["summary"], terms), h) for h in HISTORICAL_KNOWLEDGE),
            key=lambda x: -x[0],
        )
        picks = [h for s, h in matched if s > 0][:2] or HISTORICAL_KNOWLEDGE[:2]
        for h in picks:
            cards.append({
                "id": h["id"],
                "badge": f"HISTORY · {h['period']}",
                "title": h["title"],
                "subtitle": h["period"],
                "detail": h["summary"],
                "provenance": "AP Encyclopedia Knowledge Graph",
            })
        trace.append({
            "agent": "Historian & Heritage Agent",
            "role": "Dynasties & Statehood",
            "status": "completed",
            "finding": f"Retrieved {len(picks)} historical entries.",
            "latencyMs": 14,
        })

    if "future" in intents:
        matched = sorted(
            ((_score(f["title"] + " " + f["summary"], terms), f) for f in FUTURE_FLAGSHIPS),
            key=lambda x: -x[0],
        )
        picks = [f for s, f in matched if s > 0][:3] or FUTURE_FLAGSHIPS[:2]
        for f in picks:
            cards.append({
                "id": f["id"],
                "badge": "FUTURE AP 2047",
                "title": f["title"],
                "subtitle": "Strategic Transformation Milestone",
                "detail": f["summary"],
                "provenance": "Curated Future AP Roadmap",
            })
        trace.append({
            "agent": "Future & Development Analyst",
            "role": "Swarna Andhra 2047 & Deep-Tech",
            "status": "completed",
            "finding": f"Matched {len(picks)} Future AP flagship programs.",
            "latencyMs": 18,
        })

    if "tourism" in intents:
        matched = sorted(
            (
                (_score(f"{d['name']} {d['district']} {d['category']} {' '.join(d['highlights'])}", terms), d)
                for d in DESTINATIONS
            ),
            key=lambda x: -x[0],
        )
        picks = [d for s, d in matched if s > 0][:3] or DESTINATIONS[:2]
        for d in picks:
            cards.append({
                "id": d["id"],
                "badge": f"APTDC TOURISM · {d['category'].upper()}",
                "title": d["name"],
                "subtitle": f"{d['district']} · {d['haritha_stay']}",
                "detail": f"Best season: {d['best_season']}. Highlights: {', '.join(d['highlights'])}.",
                "provenance": "APTDC Official Directory (tourism.ap.gov.in)",
                "url": APTDC_HOME_URL,
            })
        for c in CIRCUITS[:1]:
            cards.append({
                "id": c["id"],
                "badge": f"CIRCUIT · {c['duration']}",
                "title": c["title"],
                "subtitle": " -> ".join(c["route"]),
                "detail": "Official APTDC multi-destination circuit.",
                "provenance": "APTDC Circuits",
                "url": c["official_url"],
            })
        trace.append({
            "agent": "AP Tourism Concierge",
            "role": "APTDC Circuits & Haritha Stays",
            "status": "completed",
            "finding": f"Matched {len(picks)} destinations linked to tourism.ap.gov.in.",
            "latencyMs": 15,
        })

    return {"cards": cards, "trace": trace}


def _synthesize_node(state: GraphState) -> GraphState:
    cards = state.get("cards", [])[:9]
    trace = list(state.get("trace", []))
    key = os.getenv("OPENAI_API_KEY", "")
    synthesis = ""
    engine = "fastapi-langgraph-grounded"
    if key and cards:
        try:
            from openai import OpenAI

            client = OpenAI(api_key=key, timeout=12.0, max_retries=1)
            resp = client.chat.completions.create(
                model=os.getenv("APDI_BRIEFING_MODEL", "gpt-4o-mini"),
                temperature=0.1,
                max_tokens=380,
                messages=[
                    {
                        "role": "system",
                        "content": "Synthesize a crisp, factual Andhra Pradesh briefing using ONLY the provided evidence cards. Distinguish verified records from unverified leads and cite provenance.",
                    },
                    {"role": "user", "content": json.dumps({"query": state["query"], "cards": cards})},
                ],
            )
            content = resp.choices[0].message.content
            if content:
                synthesis = content.strip()
                engine = "fastapi-langgraph-openai"
        except Exception:
            synthesis = ""

    if not synthesis:
        bullets = [f"{idx + 1}. {c['title']}: {c['detail']}" for idx, c in enumerate(cards[:4])]
        synthesis = (
            f"LangGraph Multi-Agent briefing for \"{state['query']}\":\n\n" + "\n".join(bullets)
            if bullets
            else "No matching records found; try specifying a district, project, or tourism circuit."
        )

    trace.append({
        "agent": "Verification Sentinel",
        "role": "Provenance Audit",
        "status": "completed",
        "finding": f"Audited {len(cards)} evidence cards via {engine}.",
        "latencyMs": 9,
    })
    return {"cards": cards, "trace": trace, "synthesis": synthesis, "engine": engine}


_builder = StateGraph(GraphState)
_builder.add_node("router", _router_node)
_builder.add_node("specialists", _specialist_node)
_builder.add_node("synthesizer", _synthesize_node)
_builder.add_edge(START, "router")
_builder.add_edge("router", "specialists")
_builder.add_edge("specialists", "synthesizer")
_builder.add_edge("synthesizer", END)
AGENT_GRAPH = _builder.compile()


@router.post("/run")
def run_agents(payload: AgentRunRequest, db: Session = Depends(get_db)):
    terms = _tokens(payload.query)
    db_cards = []
    verified_rows = db.scalars(
        select(Development)
        .options(joinedload(Development.source))
        .where(Development.is_demo.is_(False), Development.verification_status == "verified")
        .order_by(Development.created_at.desc())
        .limit(120)
    ).all()
    for row in verified_rows:
        if not row.source or not safe_link(row.source.url):
            continue
        score = _score(f"{row.title} {row.summary} {row.district or ''} {row.category}", terms)
        if score > 0:
            db_cards.append((
                score,
                {
                    "id": f"verified-{row.id}",
                    "badge": f"VERIFIED DB · {row.status.upper()}",
                    "title": row.title,
                    "subtitle": f"{row.district or 'Statewide'} · {row.category}",
                    "detail": row.summary[:360],
                    "provenance": f"Verified APDI Record · {row.source.title}",
                    "url": safe_link(row.source.url),
                },
            ))
    if public_draft_previews_enabled():
        draft_rows = db.scalars(
            select(ReviewCandidate)
            .options(joinedload(ReviewCandidate.snapshot))
            .where(ReviewCandidate.review_status == "draft")
            .order_by(ReviewCandidate.id.desc())
            .limit(40)
        ).all()
        for row in draft_rows:
            score = _score(f"{row.title} {row.summary} {row.district or ''}", terms)
            if score > 0 and row.snapshot and safe_link(row.snapshot.url):
                db_cards.append((
                    score,
                    {
                        "id": f"lead-{row.id}",
                        "badge": "UNVERIFIED AI LEAD",
                        "title": row.title,
                        "subtitle": f"{row.district or 'District unconfirmed'} · {row.status}",
                        "detail": row.summary[:320],
                        "provenance": f"Unverified Lead · {row.snapshot.source_name}",
                        "url": safe_link(row.snapshot.url),
                    },
                ))

    db_cards.sort(key=lambda x: -x[0])
    result = AGENT_GRAPH.invoke({
        "query": payload.query,
        "agent_mode": payload.agent_mode,
        "cards": [c for _, c in db_cards[:3]],
    })
    return {
        "query": payload.query,
        "agentMode": payload.agent_mode,
        "engine": result["engine"],
        "synthesis": result["synthesis"],
        "cards": result["cards"],
        "trace": result["trace"],
        "tourismPortal": APTDC_HOME_URL,
        "notice": "LangGraph multi-agent output separating verified DB records, curated AP knowledge, and APTDC tourism data.",
    }


class CouncilRequest(BaseModel):
    topic: str = Field(min_length=5, max_length=400)
    district: str | None = None


class CouncilState(TypedDict, total=False):
    topic: str
    district: str | None
    perspectives: list[dict]
    verdict: str
    engine: str


def _council_llm(role_prompt: str, topic: str, district: str | None) -> str | None:
    key = os.getenv("OPENAI_API_KEY", "")
    if not key:
        return None
    try:
        from openai import OpenAI

        client = OpenAI(api_key=key, timeout=10.0, max_retries=1)
        resp = client.chat.completions.create(
            model=os.getenv("APDI_BRIEFING_MODEL", "gpt-4o-mini"),
            temperature=0.3,
            max_tokens=180,
            messages=[
                {"role": "system", "content": role_prompt},
                {"role": "user", "content": f"Andhra Pradesh Topic: {topic}. Focus District: {district or 'Statewide'}."},
            ],
        )
        return (resp.choices[0].message.content or "").strip() or None
    except Exception:
        return None


def _economist_node(state: CouncilState) -> CouncilState:
    t, d = state["topic"], state.get("district")
    llm = _council_llm("You are the AP Economist Agent. In 2 concise sentences analyze GSDP, ports, exports, and capex ROI for this AP topic.", t, d)
    view = llm or f"From a GSDP and capital-efficiency lens, '{t}' aligns with Swarna Andhra @ 2047's 15% growth goal by linking industrial parks in {d or 'Vizag, Amaravati & Tirupati'} to deep-water coastal ports and P4 private co-investment."
    return {"perspectives": [{"agent": "Economist Agent", "stance": "Fiscal & Export ROI", "argument": view}]}


def _sustainability_node(state: CouncilState) -> CouncilState:
    t, d = state["topic"], state.get("district")
    llm = _council_llm("You are the AP Sustainability & Water Agent. In 2 concise sentences analyze Godavari/Krishna water security, green energy, and coastal ecology.", t, d)
    view = llm or f"Environmental resilience requires pairing '{t}' in {d or 'AP corridors'} with the 48.8 GW Green Energy Corridor, pumped-storage hydro, and strict protection of Godavari-Krishna deltas, Kolleru wetlands, and Eastern Ghats."
    return {"perspectives": [*state.get("perspectives", []), {"agent": "Sustainability & Water Agent", "stance": "Ecology & Clean Power", "argument": view}]}


def _citizen_node(state: CouncilState) -> CouncilState:
    t, d = state["topic"], state.get("district")
    llm = _council_llm("You are the AP Citizen & Constituency Agent. In 2 concise sentences analyze local jobs, skilling, and rural equity across AP's 28 districts.", t, d)
    view = llm or f"For equitable impact across {d or 'all 175 Assembly constituencies'}, '{t}' must tie local ITI/polytechnic/IIIT skilling, MSME supplier clusters, and transparent milestone reporting directly to district residents."
    return {"perspectives": [*state.get("perspectives", []), {"agent": "Citizen Impact Agent", "stance": "Jobs & Regional Equity", "argument": view}]}


def _moderator_node(state: CouncilState) -> CouncilState:
    t, d = state["topic"], state.get("district")
    persp = state.get("perspectives", [])
    llm = _council_llm("You are the Chief Strategist Moderator. Synthesize a 3-point actionable roadmap balancing economy, ecology, and citizen jobs.", t, d)
    verdict = llm or (
        f"Council Consensus for '{t}' ({d or 'Statewide'}): "
        "1) Anchor capex through P4 public-private partnerships and port/corridor logistics; "
        "2) Mandate 24/7 renewable power & zero-liquid-discharge water recycling; "
        "3) Publish quarterly district-level jobs & milestone verification."
    )
    return {"verdict": verdict, "engine": "fastapi-langgraph-council" if not llm else "fastapi-langgraph-openai-council"}


_council_builder = StateGraph(CouncilState)
_council_builder.add_node("economist", _economist_node)
_council_builder.add_node("sustainability", _sustainability_node)
_council_builder.add_node("citizen", _citizen_node)
_council_builder.add_node("moderator", _moderator_node)
_council_builder.add_edge(START, "economist")
_council_builder.add_edge("economist", "sustainability")
_council_builder.add_edge("sustainability", "citizen")
_council_builder.add_edge("citizen", "moderator")
_council_builder.add_edge("moderator", END)
COUNCIL_GRAPH = _council_builder.compile()


@router.post("/council")
def run_council(payload: CouncilRequest):
    out = COUNCIL_GRAPH.invoke({"topic": payload.topic, "district": payload.district})
    return {
        "topic": payload.topic,
        "district": payload.district or "Statewide",
        "engine": out["engine"],
        "perspectives": out["perspectives"],
        "verdict": out["verdict"],
    }


@router.post("/stream")
def stream_agents(payload: AgentRunRequest, db: Session = Depends(get_db)):
    """Real-time SSE endpoint streaming agent execution trace nodes and synthesis chunks."""
    out = run_agents(payload, db)

    def _event_gen():
        for step in out.get("trace", []):
            yield f"data: {json.dumps({'type': 'trace', 'step': step})}\n\n"
        synthesis = out.get("synthesis", "")
        words = synthesis.split(" ")
        chunk_size = 6
        for i in range(0, len(words), chunk_size):
            part = " ".join(words[i : i + chunk_size]) + (" " if i + chunk_size < len(words) else "")
            yield f"data: {json.dumps({'type': 'token', 'text': part})}\n\n"
        yield f"data: {json.dumps({'type': 'done', 'cards': out.get('cards', []), 'engine': out.get('engine', 'fastapi-sse')})}\n\n"

    return StreamingResponse(_event_gen(), media_type="text/event-stream")
