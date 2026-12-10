from datetime import datetime, timedelta
import json

import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.daily_verification import verify_and_brief
from app.models import (CandidateEvidence, DailyBriefing, Development, IngestionSnapshot,
                        ReviewAuditEvent, ReviewCandidate, Source)
from app.pipeline_schedule import ZONE
from app.publisher_updates import article_from_html

SLOT = datetime(2026, 12, 10, 8, tzinfo=ZONE)
TITLE = "Ongole Freight Terminal"
QUOTE = f"The {TITLE} in Prakasam was approved on 9 December 2026."


def candidate(db, key, author, body, quote=QUOTE, **changes):
    suffix = str(len(db.scalars(select(IngestionSnapshot.id)).all()))
    url = "https://example.org/" + key + "/" + suffix
    db.add(Source(title="Publisher report", url=url, published_on=SLOT.date()))
    snapshot = IngestionSnapshot(source_key=key, source_name=key, url=url,
                                 title="Transport bulletin", excerpt=body, content_hash=suffix,
                                 body_text=f"Byline: {author}\n{quote} {body}")
    data = dict(title=TITLE, district="Prakasam", status="approved", category="infrastructure",
                summary="Model-generated details that should not be copied.", evidence_quote=quote,
                field_evidence=json.dumps({"status_evidence": quote, "district_evidence": quote}),
                extraction_method="llm")
    db.add(ReviewCandidate(snapshot=snapshot, **(data | changes)))
    db.flush()


@pytest.fixture
def db():
    engine = create_engine("sqlite://")
    for model in (Source, IngestionSnapshot, Development, ReviewCandidate,
                  CandidateEvidence, ReviewAuditEvent, DailyBriefing):
        model.__table__.create(engine)
    with Session(engine) as session:
        yield session
    engine.dispose()


def first(db):
    candidate(db, "publisher-hindu", "First Reporter",
              "A regional council discussed railway interchanges for freight operators before voting.")


def second(db, **changes):
    candidate(db, changes.pop("key", "publisher-tnie"), changes.pop("author", "Second Reporter"),
              changes.pop("body", "The facility will connect grain exporters to a major logistics corridor from the harbour."),
              **changes)


def test_independent_exact_reports_publish_once_with_both_links(db):
    first(db)
    second(db)
    assert verify_and_brief(db, SLOT, SLOT, release=False)["briefing"] == "waiting_for_retry"
    assert verify_and_brief(db, SLOT, SLOT) == {"verified": 1, "briefing": "published_fresh_verified"}
    edition = db.scalar(select(DailyBriefing))
    item = json.loads(edition.content_json)["sections"][0]["items"][0]
    assert item["summary"] == f"{TITLE} was approved in Prakasam on 9 December 2026."
    assert len(item["corroborating_sources"]) == 1
    assert item["source"]["url"] != item["corroborating_sources"][0]["url"]
    assert len(db.scalars(select(CandidateEvidence)).all()) == 2
    assert verify_and_brief(db, SLOT, SLOT)["briefing"] == "already_exists_published"
    assert verify_and_brief(db, SLOT + timedelta(days=1), SLOT + timedelta(days=1))["verified"] == 0


@pytest.mark.parametrize("changes", [
    {"key": "publisher-hindu"}, {"author": "First Reporter"}, {"author": "ANI"},
    {"body": "A regional council discussed railway interchanges for freight operators before voting."},
    {"quote": QUOTE.replace("approved", "not approved")}, {"status": "grounded"},
    {"quote": QUOTE.replace("9 December", "10 December")}, {"district": "Guntur"},
    {"expected_jobs": 750}, {"quote": QUOTE.replace("9 December", "1 December")},
])
def test_unclear_or_nonindependent_updates_stay_in_review(db, changes):
    first(db)
    second(db, **changes)
    assert verify_and_brief(db, SLOT, SLOT)["verified"] == 0
    assert db.scalar(select(DailyBriefing)) is None
    assert all(c.review_status == "draft" for c in db.scalars(select(ReviewCandidate)))


def test_reads_only_fresh_dated_full_articles():
    data = {"@type": "NewsArticle", "headline": TITLE, "datePublished": "2026-12-10T07:39:00+05:30",
            "author": [{"name": "Staff Reporter"}], "articleBody": QUOTE + " " + "Context. " * 18}
    html = f'<script type="application/ld+json">{json.dumps(data)}</script>'.encode()
    assert article_from_html(html, SLOT - timedelta(days=3), SLOT)[0] == TITLE
    assert article_from_html(html.replace(b"2026-12-10", b"2026-12-01"), SLOT - timedelta(days=3), SLOT) is None
