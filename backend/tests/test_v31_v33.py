from types import SimpleNamespace
from app.grounded_ai_v31 import source_refs,make_narrative
from app.verified_qa_v33_api import tokens,rank
import pytest

def test_empty_evidence_cannot_be_generated():
    with pytest.raises(ValueError):make_narrative({"sections":[]})
def test_refs_only_https():
    c={"sections":[{"items":[{"id":"1","title":"A","source":{"url":"http://bad.test"}},
                            {"id":"2","title":"B","source":{"url":"https://official.example/a"}}]}]}
    assert [x["id"] for x in source_refs(c)]==["2"]
def test_tokens_remove_common_terms():
    assert "pradesh" not in tokens("Andhra Pradesh investment")
def test_rank_requires_matching_terms():
    r=SimpleNamespace(id="1",title="Port expansion",summary="New cargo",
                      district="Visakhapatnam",category="infrastructure",status="announced",
                      source=SimpleNamespace(title="Official",url="https://example.org",published_on=None))
    assert len(rank("port", [r]))==1
    assert rank("agriculture", [r])==[]
