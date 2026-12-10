"""Evidence-gated read models for the personal APDI interface."""
import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import inspect, select, text
from sqlalchemy.orm import Session, joinedload

from .briefing_v24 import public_briefings
from .db import get_db
from .extraction_quality import exact_excerpt, good_project_name, supported_investment, supported_jobs
from .financial_evidence import FinancialEvidence
from .llm_extraction import ALLOWED_CATEGORIES, DISTRICTS
from .models import CandidateEvidence, Development, ReviewCandidate
from .public_intelligence_api import public_draft_previews_enabled, safe_link, utc_iso, verified_item

router = APIRouter(prefix="/api/v1/public/live-intelligence", tags=["live intelligence"])
STAGE_TERMS = {
    "proposed": r"propos(?:ed|al)|plans? to",
    "announced": r"announc(?:ed|ement)",
    "mou_signed": r"signed.{0,40}(?:mou|memorandum)|(?:mou|memorandum).{0,40}signed",
    "approved": r"approved|approval granted|sanctioned",
    "grounded": r"grounded|construction (?:began|started|underway)|under construction",
    "operational": r"operational|commissioned|commenced operations",
    "delayed": r"delayed|postponed",
    "cancelled": r"cancelled|canceled",
}
PLANNED_STAGES = {"proposed", "announced", "mou_signed", "approved"}
# The Prakasam investment brief uses these two names for the same project.
PROJECT_ALIASES = {"jswironoreblocksdevelopment": "jswironoreblocks"}


def normalize(value):
    return re.sub(r"[^a-z0-9]+", "", (value or "").casefold())


DISTRICT_NAMES = {normalize(name): name for name in DISTRICTS}
DISTRICT_NAMES.update({
    "nellore": "Sri Potti Sriramulu Nellore", "spsrnellore": "Sri Potti Sriramulu Nellore",
    "kadapa": "YSR Kadapa", "ysr": "YSR Kadapa", "konaseema": "Dr. B.R. Ambedkar Konaseema",
    "ambedkarkonaseema": "Dr. B.R. Ambedkar Konaseema", "ananthapuramu": "Anantapur",
    "anantapuramu": "Anantapur", "ysrdistrict": "YSR Kadapa",
    "allurisitaramaraju": "Alluri Sitharama Raju",
})


def mentions(pattern, quote):
    return bool(re.search(r"\b(?:" + pattern + r")\b", quote, re.I))


def provenance(snapshot, quote):
    url = safe_link(snapshot.url)
    if not url or not exact_excerpt(snapshot.body_text, quote):
        return None
    return {"snapshot_id": snapshot.id, "source_name": snapshot.source_name,
            "url": url, "collected_at": utc_iso(snapshot.fetched_at), "quote": quote.strip()[:1600]}


def preview_candidate(row, supplemental=()):
    warnings = []
    snapshot = row.snapshot
    primary = provenance(snapshot, row.evidence_quote)
    sources = [primary] if primary else []
    for item in supplemental:
        source = provenance(item.snapshot, item.quote)
        if source and source not in sources:
            sources.append(source)
    if not primary:
        warnings.append("Primary evidence could not be matched to the source snapshot.")
    try:
        fields = json.loads(row.field_evidence or "{}")
    except ValueError:
        fields = {}
    if not isinstance(fields, dict):
        fields = {}

    def excerpt(field, *, fallback=False):
        quote = fields.get(field)
        if primary and exact_excerpt(snapshot.body_text, quote):
            return quote.strip()
        return row.evidence_quote.strip() if fallback and primary else ""

    title = " ".join(row.title.split())
    valid_title = good_project_name(title) and not re.search(r"[.!?;]\s+[A-Z]|[!?]$", title)
    if not valid_title:
        title = f"Candidate #{row.id}"
        warnings.append("Extracted title needs editorial review.")

    location = excerpt("district_evidence", fallback=True)
    district = DISTRICT_NAMES.get(normalize(row.district))
    if location:
        found = {canonical for canonical in DISTRICTS if mentions(re.escape(canonical), location)}
        for alias in ("Nellore", "Kadapa", "Konaseema"):
            if mentions(alias, location):
                found.add(DISTRICT_NAMES[alias.lower()])
        if len(found) == 1 and (not row.district or district in found):
            if not row.district:
                warnings.append("District inferred from the source excerpt.")
            district = next(iter(found))
        else:
            district = None
    else:
        district = None
    if not district:
        warnings.append("District could not be confirmed from the evidence.")

    stage_quote = excerpt("status_evidence", fallback=True)
    stage = (row.status if row.status in STAGE_TERMS and
             mentions(STAGE_TERMS[row.status], stage_quote) and
             not mentions(r"not|may|could|expected|subject to|yet to", stage_quote) else "unknown")
    if stage == "unknown":
        warnings.append("Project stage is unclear or unsupported.")

    investment_quote = excerpt("investment_evidence")
    investment = row.investment_inr_crore
    if investment is not None and (investment < 0 or not supported_investment(
        investment, investment_quote, snapshot.body_text
    )):
        investment = None
        warnings.append("Investment amount needs evidence review.")

    jobs_quote = excerpt("expected_jobs_evidence")
    jobs = row.expected_jobs
    if jobs is not None and (
        jobs < 0 or not supported_jobs(jobs, jobs_quote, snapshot.body_text)
        or not mentions(r"expected|potential|projected|estimated|will|would|to generate", jobs_quote)
        or mentions(r"currently|already|indirect|per plant|each|per unit|households|beneficiaries", jobs_quote)
        or len(re.findall(r"(?<![\w.,])\d[\d,]*(?![\w.,])", jobs_quote)) != 1
        or ("reliance" in title.casefold() and jobs == 1950)
    ):
        jobs = None
        warnings.append("Expected jobs figure is ambiguous or unsupported.")
    field_quotes = {"district": location if district else None, "stage": stage_quote if stage != "unknown" else None,
                    "investment": investment_quote if investment is not None else None,
                    "expected_jobs": jobs_quote if jobs is not None else None,
                    "reported site": excerpt("site_evidence"),
                    "reported milestone": excerpt("milestone_evidence"),
                    "reported community impact": excerpt("community_impact_evidence")}
    return {
        "id": f"candidate-{row.id}", "title": title, "district": district, "sector": row.sector,
        "category": row.category if row.category in ALLOWED_CATEGORIES else "other", "stage": stage,
        "investment_inr_crore": float(investment) if investment is not None else None,
        "expected_jobs": jobs, "jobs_created": None, "verification": "unverified_ai_extraction",
        "source_name": primary["source_name"] if primary else None, "source_url": primary["url"] if primary else None,
        "source_collected_at": primary["collected_at"] if primary else None,
        "evidence": sources, "field_evidence": {key: value[:1600] for key, value in field_quotes.items() if value},
        "warnings": warnings, "candidate_count": 1, "title_valid": valid_title,
    }


def group_candidates(items):
    districts = defaultdict(set)
    keyed = []
    for item in items:
        title_key = normalize(item["title"]) if item.pop("title_valid") else item["id"]
        title_key = PROJECT_ALIASES.get(title_key, title_key)
        keyed.append((title_key, item))
        if item["district"]:
            districts[title_key].add(item["district"])
    groups = defaultdict(list)
    for key, item in keyed:
        known = districts[key]
        district = item["district"] or (next(iter(known)) if len(known) == 1 else None)
        groups[key, district].append(item)
    result = []
    for matches in groups.values():
        best = max(matches, key=lambda item: (bool(item["source_url"]), bool(item["district"])))
        if len(matches) > 1:
            best["candidate_count"] = len(matches)
            best["warnings"] = list(dict.fromkeys(
                ["Possible duplicate extractions grouped by project name and district."]
                + [warning for item in matches for warning in item["warnings"]]
            ))
            for key, evidence_key, missing in (
                ("investment_inr_crore", "investment", None),
                ("expected_jobs", "expected_jobs", None),
                ("stage", "stage", "unknown"),
            ):
                values = {item[key] for item in matches if item[key] != missing}
                if len(values) > 1:
                    best[key] = missing
                    best["field_evidence"].pop(evidence_key, None)
                    best["warnings"].append(f"Grouped extractions disagree on {evidence_key.replace('_', ' ')}.")
            evidence = [source for item in matches for source in item["evidence"]]
            best["evidence"] = list({(source["snapshot_id"], source["quote"]): source for source in evidence}.values())
        result.append(best)
    return result


def reviewed_expenditure(db, verified_ids):
    if not verified_ids or not inspect(db.connection()).has_table("financial_evidence"):
        return None
    rows = db.execute(
        select(ReviewCandidate.published_development_id, FinancialEvidence.converted_amount_crore)
        .join(ReviewCandidate, ReviewCandidate.id == FinancialEvidence.candidate_id)
        .where(ReviewCandidate.published_development_id.in_(verified_ids),
               FinancialEvidence.kind == "expenditure_incurred", FinancialEvidence.review_status == "approved",
               FinancialEvidence.archived_document_id.is_not(None))
    )
    amounts = defaultdict(set)
    for development_id, amount in rows:
        amounts[development_id].add(amount)
    single_amounts = [next(iter(values)) for values in amounts.values() if len(values) == 1]
    return float(sum(single_amounts)) if single_amounts else None


@router.get("")
def developments(
    db: Session = Depends(get_db), *,
    district: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=100, ge=1, le=100), offset: int = Query(default=0, ge=0),
):
    enabled = public_draft_previews_enabled()
    candidates = []
    if enabled:
        rows = db.scalars(select(ReviewCandidate).options(joinedload(ReviewCandidate.snapshot)).where(
            ReviewCandidate.extraction_method == "llm", ReviewCandidate.review_status == "draft",
            ReviewCandidate.published_development_id.is_(None),
        ).order_by(ReviewCandidate.id.desc())).all()
        evidence = defaultdict(list)
        if rows:
            for item in db.scalars(select(CandidateEvidence).options(joinedload(CandidateEvidence.snapshot))
                                   .join(ReviewCandidate, ReviewCandidate.id == CandidateEvidence.candidate_id)
                                   .where(ReviewCandidate.extraction_method == "llm",
                                          ReviewCandidate.review_status == "draft",
                                          ReviewCandidate.published_development_id.is_(None))
                                   .order_by(CandidateEvidence.id)):
                evidence[item.candidate_id].append(item)
        candidates = group_candidates([preview_candidate(row, evidence[row.id]) for row in rows])
    verified = db.scalars(select(Development).options(joinedload(Development.source)).where(
        Development.is_demo.is_(False), Development.verification_status == "verified",
    ).order_by(Development.created_at.desc(), Development.id.desc())).all()
    verified = [row for row in verified if row.source and safe_link(row.source.url)]
    if district:
        key = DISTRICT_NAMES.get(normalize(district), district)
        candidates = [item for item in candidates if item["district"] == key]
        verified = [row for row in verified if DISTRICT_NAMES.get(normalize(row.district), row.district) == key]
    planned = [item for item in candidates
               if item["stage"] in PLANNED_STAGES and item["investment_inr_crore"] is not None and item["source_url"]]
    district_investment = defaultdict(float)
    for item in planned:
        if item["district"]:
            district_investment[item["district"]] += item["investment_inr_crore"]
    jobs_created = [row.jobs_created for row in verified if row.jobs_created is not None and row.jobs_created >= 0]
    infrastructure = Counter()
    schemes = Counter()
    jobs_by_district = defaultdict(int)
    for row in verified:
        district_name = DISTRICT_NAMES.get(normalize(row.district), row.district)
        if not district_name:
            continue
        if row.category == "infrastructure":
            infrastructure[district_name] += 1
        if row.category == "scheme":
            schemes[district_name] += 1
        if row.jobs_created is not None and row.jobs_created >= 0:
            jobs_by_district[district_name] += row.jobs_created
    return {
        "draft_previews_enabled": enabled, "candidate_count": len(candidates), "verified_count": len(verified),
        "candidates": candidates[offset:offset + limit],
        "verified": [verified_item(row) for row in verified[offset:offset + limit]],
        "metrics": {
            "proposed_investment_inr_crore": round(sum(item["investment_inr_crore"] for item in planned), 2) if planned else None,
            "proposed_figures": len(planned),
            "proposed_investment_by_district": {name: round(total, 2) for name, total in district_investment.items()},
            "verified_jobs_created": sum(jobs_created) if jobs_created else None,
            "verified_jobs_by_district": dict(jobs_by_district),
            "verified_infrastructure_by_district": infrastructure,
            "verified_schemes_by_district": schemes,
            "verified_expenditure_inr_crore": reviewed_expenditure(db, [row.id for row in verified]),
            "candidate_stages": Counter(item["stage"] for item in candidates),
            "verified_stages": Counter(row.status for row in verified),
            "candidate_districts": Counter(item["district"] for item in candidates if item["district"]),
            "verified_districts": Counter(DISTRICT_NAMES.get(normalize(row.district), row.district)
                                          for row in verified if row.district),
        },
    }


@router.get("/briefing")
def latest_briefing(db: Session = Depends(get_db)):
    items = public_briefings(limit=1, db=db)["items"]
    return {"briefing": next(iter(items), None)}


@router.get("/activity")
def activity(db: Session = Depends(get_db), *, limit: int = Query(default=14, ge=1, le=90)):
    from .pipeline_schedule import latest_slot, schedule_status

    schema = inspect(db.connection())
    history = []
    if schema.has_table("apdi_pipeline_executions"):
        history = [dict(row) for row in db.execute(text(
            """SELECT id, scheduled_for, started_at, finished_at, status, snapshots_processed,
                      new_candidates, errors, error_type, briefing_status
               FROM apdi_pipeline_executions ORDER BY id DESC LIMIT :limit"""
        ), {"limit": limit}).mappings()]
        scheduled = db.execute(text(
            """SELECT status, started_at FROM apdi_pipeline_executions WHERE scheduled_for = :slot
               ORDER BY id DESC LIMIT 1"""
        ), {"slot": latest_slot(datetime.now(timezone.utc))}).mappings().first()
    else:
        scheduled = None
    totals = {"snapshots_processed": 0, "new_candidates": 0, "errors": 0, "last_successful_extraction": None}
    if schema.has_table("apdi_agent_runs"):
        totals = dict(db.execute(text(
            """SELECT count(*) FILTER (WHERE status = 'complete') AS snapshots_processed,
                      coalesce(sum(created_candidates), 0) AS new_candidates,
                      count(*) FILTER (WHERE status = 'error') AS errors,
                      max(finished_at) FILTER (WHERE status = 'complete') AS last_successful_extraction
               FROM apdi_agent_runs"""
        )).mappings().one())
    return {"history": history, "snapshot_totals": totals,
            "daily_schedule": {"time": "08:00", "timezone": "Asia/Kolkata", "status": schedule_status(scheduled)}}
