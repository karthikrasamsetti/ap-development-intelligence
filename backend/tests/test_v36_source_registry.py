from app.source_registry_v36 import proposed_sources,activate_sources
from app.source_registry import SOURCES
import pytest
def test_opt_in_only():
    before=len(SOURCES)
    assert proposed_sources()
    assert len(SOURCES)==before
def test_unknown_rejected():
    with pytest.raises(ValueError):activate_sources(["invalid-key"])
