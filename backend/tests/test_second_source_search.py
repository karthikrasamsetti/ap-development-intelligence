import json

from sqlalchemy import select

from app.models import IngestionSnapshot, ReviewAuditEvent, ReviewCandidate
from app.second_source_search import eligible_url, research_updates
from test_daily_verification import SLOT, QUOTE, TITLE, db, first, candidate, verify_and_brief


def test_approved_host_and_publisher_identity():
    assert eligible_url("https://www.thehindu.com/article?utm_campaign=test", "publisher-hindu") is None
    assert eligible_url("https://www.thehindu.com.other.test/article", "publisher-hans") is None
    assert eligible_url("http://www.thehindu.com/article", "publisher-hans") is None
    assert eligible_url("https://user@www.thehindu.com/article", "publisher-hans") is None
    assert eligible_url("https://www.pib.gov.in/PressRelease.aspx?PRID=12&utm_source=test", "publisher-hindu") == (
        "publisher-pib", "https://www.pib.gov.in/PressRelease.aspx?PRID=12",
    )


def test_research_feeds_original_into_existing_verifier(db):
    first(db)
    calls = []
    report_url = "https://thesouthfirst.com/andhrapradesh/rail-report/"
    review_url = "https://sansad.in/related.pdf"
    body = QUOTE + " Exporters and local freight operators welcomed the decision at a meeting near the harbour." * 3
    metadata = {"@type": "NewsArticle", "headline": "Rail network update",
                "datePublished": "2026-12-10T07:10:00+05:30", "author":{"name":"Second Reporter"},
                "articleBody":body}
    html = f'<script type="application/ld+json">{json.dumps(metadata)}</script>'.encode()

    def search(*args):
        calls.append(args)
        return [report_url + "?utm_source=test", review_url, "https://example.invalid/claim"]

    def fetcher(url):
        assert url in {report_url, review_url}
        return ("text/html",html) if url == report_url else ("application/pdf", b"test")

    result = research_updates(db,SLOT,SLOT,search=search,fetcher=fetcher)
    assert result["searched"] == result["snapshots"] == 1
    assert calls[0][:2] == (TITLE,"Prakasam")
    assert research_updates(db,SLOT,SLOT,search=search,fetcher=fetcher)["searched"] == 0
    assert "related.pdf" in db.scalar(select(ReviewAuditEvent)).after_json
    assert verify_and_brief(db,SLOT,SLOT)["verified"] == 0
    snapshot = db.get(IngestionSnapshot,result["snapshot_ids"][0])
    # The actual LLM extraction is separate from search. Simulate its source-anchored result.
    db.add(ReviewCandidate(snapshot=snapshot,title=TITLE,district="Prakasam",status="approved",
        category="infrastructure",summary="A source-specific draft summary.",evidence_quote=QUOTE,
        field_evidence=json.dumps({"status_evidence":QUOTE,"district_evidence":QUOTE}),
        extraction_method="llm"))
    assert verify_and_brief(db,SLOT,SLOT)["verified"] == 1
