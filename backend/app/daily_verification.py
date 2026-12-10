"""Promote narrowly defined milestones only when two original articles agree."""
from collections import defaultdict
from datetime import datetime, timezone
from difflib import SequenceMatcher
import json
import re

from sqlalchemy import select
from sqlalchemy.orm import joinedload

from .briefing_v24 import build_sections
from .cross_source_api import record_audit
from .llm_extraction import DISTRICTS, normalized_name
from .models import CandidateEvidence, DailyBriefing, Development, IngestionSnapshot, ReviewCandidate, Source
from .publisher_updates import WINDOW
from .second_source_search import VERIFY_SOURCE_KEYS
from .review_api import Decision, publish_candidate
from .review_checks import field_warnings, similar_names

# shortcut: only explicit, dated milestone sentences qualify. More complex language goes to review.
MILESTONES = {
    "announced": ("was announced", "was announced"),
    "approved": ("was approved|received approval", "was approved"),
    "cancelled": ("was cancelled|was canceled", "was cancelled"),
    "grounded": ("broke ground|started construction|had its foundation stone laid", "reached a groundbreaking milestone"),
    "operational": ("was commissioned|began operations", "entered operation"),
}
MONTH = r"January|February|March|April|May|June|July|August|September|October|November|December"
FULL_DATE = rf"(?:\d{{1,2}} (?:{MONTH}) \d{{4}}|(?:{MONTH}) \d{{1,2}}, \d{{4}})"
WIRE = re.compile(r"\b(?:PTI|ANI|IANS|Reuters|Associated Press|press release|press statement|news agency)\b", re.I)
REVIEW_ACTOR = "APDI scheduled two-source review"


def supported_milestone(candidate, first_day, last_day):
    stage = MILESTONES.get(candidate.status)
    if not stage or candidate.category == "other" or candidate.district not in DISTRICTS:
        return None
    if candidate.title.strip().casefold() == candidate.snapshot.title.strip().casefold():
        return None
    if any(getattr(candidate, field) is not None for field in
           ("investment_inr_crore", "expected_jobs", "jobs_created")):
        return None
    if field_warnings(candidate, candidate.snapshot.body_text):
        return None
    quote = candidate.evidence_quote.strip().removesuffix(".")
    identity = re.escape(candidate.title)
    district = re.escape(candidate.district)
    event = rf"(?:the )?{identity} in {district} (?:{stage[0]})"
    match = re.fullmatch(rf"{event} on ({FULL_DATE})|On ({FULL_DATE}), {event}", quote, flags=re.I)
    if not match:
        return None
    value = (match[1] or match[2]).title()
    try:
        day = datetime.strptime(value, "%B %d, %Y" if "," in value else "%d %B %Y").date()
    except ValueError:
        return None
    return day if first_day <= day <= last_day else None


def independent(a, b):
    if a.source_key == b.source_key or a.url == b.url:
        return False
    byline_a, _, body_a = a.body_text.partition("\n")
    byline_b, _, body_b = b.body_text.partition("\n")
    if any(not value.startswith("Byline: ") or not value[8:].strip() for value in (byline_a, byline_b)):
        return False
    if byline_a.casefold() == byline_b.casefold() or any(WIRE.search(value) for value in
            (byline_a, byline_b, body_a[:1200], body_b[:1200])):
        return False
    return SequenceMatcher(None, body_a.lower().split(), body_b.lower().split(), autojunk=False).ratio() < 0.60


def verify_and_brief(db, slot, observed_at, *, release=True):
    day = slot.date()
    existing = db.scalar(select(DailyBriefing).where(DailyBriefing.report_date == day))
    if existing:
        return {"verified": 0, "briefing": "already_exists_" + existing.status}

    if not release:
        return {"verified": 0, "briefing": "waiting_for_retry"}

    first_day = (slot - WINDOW).date()
    candidates = db.execute(
        select(ReviewCandidate, Source).join(ReviewCandidate.snapshot).join(
            Source, Source.url == IngestionSnapshot.url,
        ).options(joinedload(ReviewCandidate.snapshot)).where(
            ReviewCandidate.review_status == "draft", ReviewCandidate.extraction_method == "llm",
            IngestionSnapshot.source_key.in_(VERIFY_SOURCE_KEYS),
            Source.published_on.between(first_day, observed_at.date()),
        ).order_by(ReviewCandidate.id).with_for_update(of=ReviewCandidate),
    ).all()
    groups = defaultdict(list)
    for candidate, source in candidates:
        groups[normalized_name(candidate.title)].append((candidate, source))

    verified_titles = list(db.scalars(select(Development.title).where(
        Development.verification_status == "verified", Development.is_demo.is_(False),
    )))
    certified = []
    corroboration = {}
    for group in groups.values():
        if len(group) < 2 or any(similar_names(group[0][0].title, title) for title in verified_titles):
            continue
        signatures = {(c.district, c.category, c.status, supported_milestone(c, first_day, min(s.published_on, day)))
                      for c, s in group}
        if len(signatures) != 1:
            continue
        district, _, status, event_date = signatures.pop()
        if event_date is None:
            continue
        candidate, primary = group[0]
        second = next(((c, s) for c, s in group[1:] if independent(candidate.snapshot, c.snapshot)), None)
        if second is None:
            continue
        # Preserve unresolved or user-linked evidence for the manual workflow.
        if db.scalar(select(CandidateEvidence.id).where(CandidateEvidence.candidate_id.in_(
            [c.id for c, _ in group],
        )).limit(1)) is not None:
            continue
        for item, source in ((candidate, primary), second):
            db.add(CandidateEvidence(candidate_id=candidate.id, snapshot_id=item.snapshot_id,
                                     quote=item.evidence_quote, source_date=source.published_on,
                                     observed_status=status))
        previous_fields = {"summary": candidate.summary, "sector": candidate.sector}
        candidate.summary = (f"{candidate.title} {MILESTONES[status][1]} in {district} "
                             f"on {event_date.strftime('%d %B %Y').lstrip('0')}.")
        candidate.sector = None
        record_audit(db, candidate.id, "scheduled_corroboration", REVIEW_ACTOR,
                     before=previous_fields,
                     after={"candidate_ids": [c.id for c, _ in group],
                            "source_urls": [primary.url, second[1].url],
                            "event_date": event_date.isoformat()})
        result = publish_candidate(candidate.id, Decision(confirm_evidence_checked=True),
                                   db, REVIEW_ACTOR, commit=False)
        development = db.get(Development, result["development_id"])
        certified.append(development)
        corroboration[development.id] = [{
            "title": second[0].snapshot.source_name, "url": second[1].url,
            "published_on": second[1].published_on.isoformat(),
        }]
        verified_titles.append(development.title)
        for duplicate, _ in group[1:]:
            duplicate.review_status = "rejected"
            record_audit(db, duplicate.id, "duplicate_corroborated", REVIEW_ACTOR,
                         after={"canonical_candidate_id": candidate.id})
    if not certified:
        return {"verified": 0, "briefing": "skipped_no_fresh_verified"}
    content = {"report_date": day.isoformat(), "sections": build_sections(certified),
               "methodology": "Newly verified Andhra Pradesh milestones from two separately sourced original reports."}
    for section in content["sections"]:
        for item in section["items"]:
            item["corroborating_sources"] = corroboration[item["id"]]
    db.add(DailyBriefing(report_date=day, status="published",
                        content_json=json.dumps(content), published_at=datetime.now(timezone.utc)))
    db.commit()
    return {"verified": len(certified), "briefing": "published_fresh_verified"}
