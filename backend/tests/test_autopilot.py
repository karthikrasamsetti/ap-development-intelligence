from app.autopilot_rules import detect_category, detect_district, detect_stage
from app.source_registry import SOURCES


def test_source_registry_contains_goir_and_apedb():
    keys = {s["key"] for s in SOURCES}
    assert "apcrda-home" in keys
    assert "ap-goir" in keys
    assert "apedb-home" in keys


def test_autopilot_extractors():
    assert detect_district("APCRDA Secretariat iconic tower slab update in Amaravati") == "Guntur"
    assert detect_district("Google AI Hub land allotment in Visakhapatnam") == "Visakhapatnam"
    assert detect_category("Google AI quantum hub partnership", "apedb-home") == "technology"
    assert detect_category("AP cabinet approved GO for welfare scheme", "ap-goir") == "scheme"
    assert detect_stage("Polavaram project foundation and construction underway") == "grounded"
    assert detect_stage("Bhogapuram airport runway inaugurated and operational") == "operational"
