from datetime import date
from types import SimpleNamespace
from app.briefing_v24 import build_sections, require_admin
from fastapi import HTTPException
import pytest

def test_unsourced_records_excluded():
    rows = [SimpleNamespace(id="1", title="Unlinked", summary="Example",
        district="Guntur", category="investment", status="announced",
        source=None, created_at=None)]
    assert build_sections(rows) == []

def test_source_date_preserved_separately():
    src = SimpleNamespace(title="Official", url="https://example.org/a", published_on=date(2026,11,17))
    row = SimpleNamespace(id="1", title="Verified", summary="Example",
        district="Guntur", category="investment", status="mou_signed",
        source=src, created_at=None)
    result=build_sections([row])
    assert result[0]["items"][0]["source"]["published_on"] == "2026-11-17"

def test_admin_rejects_missing_token(monkeypatch):
    monkeypatch.setenv("APDI_ADMIN_TOKEN", "secret")
    with pytest.raises(HTTPException) as err: require_admin(None)
    assert err.value.status_code == 403
