from datetime import date, datetime, timedelta, timezone

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db import get_db
from app.live_intelligence_api import router
from app.models import CandidateEvidence, DailyBriefing, Development, IngestionSnapshot, ReviewCandidate, Source
from app.pipeline_schedule import latest_slot, retry_allowed, schedule_status

BASE = "/api/v1/public/live-intelligence"


@pytest.fixture
def service():
    engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
    for model in (Source, Development, IngestionSnapshot, ReviewCandidate, CandidateEvidence, DailyBriefing):
        model.__table__.create(engine)
    app = FastAPI()
    app.include_router(router)

    def session():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = session
    with TestClient(app) as client:
        yield engine, client
    engine.dispose()


def add_candidate(db, title, quote, *, body=None, district=None, **fields):
    snapshot = IngestionSnapshot(source_key="ap", source_name="AP government", url="https://example.org/source",
                                 title="Project update", content_hash=str(db.query(IngestionSnapshot).count()),
                                 excerpt=quote, body_text=body if body is not None else quote)
    row = ReviewCandidate(snapshot=snapshot, title=title, summary="Candidate summary", district=district,
                          evidence_quote=quote, extraction_method="llm", **fields)
    db.add(row)
    db.flush()
    return row


def test_empty_api_and_validation(service, monkeypatch):
    _, client = service
    monkeypatch.setenv("APDI_PUBLIC_DRAFT_PREVIEWS", "1")
    data = client.get(BASE).json()
    assert data["candidates"] == data["verified"] == []
    assert data["candidate_count"] == data["verified_count"] == 0
    assert data["metrics"]["proposed_investment_inr_crore"] is None
    assert data["metrics"]["proposed_investment_by_district"] == {}
    assert data["metrics"]["verified_jobs_created"] is None
    assert data["metrics"]["verified_expenditure_inr_crore"] is None
    assert client.get(f"{BASE}?limit=101").status_code == 422
    assert client.get(f"{BASE}/briefing").json() == {"briefing": None}
    activity = client.get(f"{BASE}/activity").json()
    assert activity["history"] == []
    assert activity["snapshot_totals"]["last_successful_extraction"] is None
    assert activity["daily_schedule"]["time"] == "08:00"


def test_grouping_evidence_and_district_filter(service, monkeypatch):
    engine, client = service
    monkeypatch.setenv("APDI_PUBLIC_DRAFT_PREVIEWS", "1")
    with Session(engine) as db:
        add_candidate(db, "JSW Iron Ore Blocks", "JSW Iron Ore Blocks was announced in Prakasam.",
                      district="Prakasam", status="announced")
        add_candidate(db, "JSW Iron-Ore Blocks Development", "JSW Iron-Ore Blocks Development was announced in Prakasam.",
                      status="announced")
        quote = "The Renewable Energy Manufacturing Zone was announced in Prakasam with ₹150 crore investment."
        impact = "The zone is expected to improve access to training for residents of nearby villages."
        candidate = add_candidate(db, "Renewable Energy Manufacturing Zone", quote, status="announced",
                                  body=quote + " " + impact,
                                  investment_inr_crore=150,
                                  field_evidence='{"investment_evidence":"₹150 crore investment",'
                                  f'"community_impact_evidence":"{impact}",'
                                  '"milestone_evidence":"Construction began in June 2026."}')
        candidate_id = candidate.id
        db.add(CandidateEvidence(candidate_id=candidate_id, snapshot_id=candidate.snapshot_id,
                                 quote="This sentence was absent from the snapshot."))
        db.add(Development(id="verified-1", title="Verified project", district="Prakasam", category="infrastructure",
                           status="operational", summary="Verified summary", verification_status="verified",
                           expected_jobs=100, jobs_created=7,
                           source=Source(title="Source", url="https://example.org/verified")))
        db.commit()
    results = client.get(f"{BASE}?district=Prakasam").json()
    assert results["candidate_count"] == 2
    jsw = next(item for item in results["candidates"] if item["title"].startswith("JSW"))
    assert jsw["candidate_count"] == len(jsw["evidence"]) == 2
    assert jsw["verification"] == "unverified_ai_extraction"
    renewable = next(item for item in results["candidates"] if item["title"].startswith("Renewable"))
    assert renewable["district"] == "Prakasam" and len(renewable["evidence"]) == 1
    assert renewable["source_collected_at"] == renewable["evidence"][0]["collected_at"]
    assert renewable["field_evidence"]["reported community impact"] == impact
    assert "reported milestone" not in renewable["field_evidence"]
    assert "District inferred from the source excerpt." in renewable["warnings"]
    assert results["metrics"]["proposed_investment_inr_crore"] == 150
    assert results["metrics"]["proposed_investment_by_district"] == {"Prakasam": 150}
    assert results["metrics"]["verified_jobs_created"] == 7
    assert results["metrics"]["verified_jobs_by_district"] == {"Prakasam": 7}
    assert results["metrics"]["verified_infrastructure_by_district"] == {"Prakasam": 1}
    assert results["metrics"]["verified_schemes_by_district"] == {}
    assert results["metrics"]["verified_expenditure_inr_crore"] is None
    assert results["verified"][0]["verification"] == "verified"
    assert client.get(f"{BASE}?district=Guntur").json()["candidate_count"] == 0
    assert len(client.get(f"{BASE}?limit=1&offset=1").json()["candidates"]) == 1
    with Session(engine) as db:
        assert db.get(ReviewCandidate, candidate_id).district is None


def test_withholds_ambiguous_fields_and_unpublished_briefings(service, monkeypatch):
    engine, client = service
    monkeypatch.setenv("APDI_PUBLIC_DRAFT_PREVIEWS", "1")
    with Session(engine) as db:
        quote = "Reliance CBG in Prakasam is expected to create 1950 jobs."
        add_candidate(db, "Reliance CBG", quote, district="Prakasam", status="operational", expected_jobs=1950,
                      field_evidence='{"expected_jobs_evidence":"expected to create 1950 jobs"}')
        add_candidate(db, "This project title is a long paragraph with a number of unrelated details and extra words",
                      "The displayed excerpt does not exist in the source.", body="Unrelated snapshot text.",
                      district="Guntur", status="approved", investment_inr_crore=200)
        db.add_all([
            DailyBriefing(report_date=date(2026, 11, 18), status="published", content_json='{"sections":[]}'),
            DailyBriefing(report_date=date(2026, 11, 19), status="draft", content_json='{"draft":true}'),
        ])
        db.commit()
    data = client.get(BASE).json()
    reliance = next(item for item in data["candidates"] if item["title"] == "Reliance CBG")
    assert reliance["expected_jobs"] is None and reliance["stage"] == "unknown"
    invalid = next(item for item in data["candidates"] if item["title"].startswith("Candidate #"))
    assert invalid["evidence"] == [] and invalid["district"] is None and invalid["investment_inr_crore"] is None
    assert client.get(f"{BASE}/briefing").json()["briefing"]["report_date"] == "2026-11-18"
    monkeypatch.delenv("APDI_PUBLIC_DRAFT_PREVIEWS")
    data = client.get(BASE).json()
    assert not data["draft_previews_enabled"] and not data["candidates"]


def test_slot_status_and_retry():
    now = datetime(2026, 11, 19, 2, 30, tzinfo=timezone.utc)
    assert latest_slot(now).isoformat() == "2026-11-19T08:00:00+05:30"
    assert latest_slot(now - timedelta(seconds=1)).day == 18
    partial = {"status": "partial_failure", "started_at": now}
    assert schedule_status(partial, now) == "partial_failure"
    assert schedule_status(None, now) == "due"
    assert schedule_status(None, now + timedelta(hours=1)) == "no_run_for_latest_slot"
    assert not retry_allowed([partial], now)
    assert retry_allowed([partial], now + timedelta(minutes=15))
    assert not retry_allowed([partial] * 3, now + timedelta(minutes=30))
    assert not retry_allowed([dict(partial, status="complete")], now + timedelta(minutes=30))
