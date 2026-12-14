"""Candidate source additions. Validate URLs and permissions before activating."""
from urllib.parse import urlparse
from .source_registry import SOURCES
# Only existing validated sources are active by default. Extra portals are opt-in.
CANDIDATES = [
 {"key":"ap-industries","name":"AP Industries Department","url":"https://industries.ap.gov.in/","kind":"government","scope":"industrial policy","district":None},
 {"key":"pib-home","name":"Press Information Bureau","url":"https://pib.gov.in/","kind":"government","scope":"government releases","district":None},
 {"key":"ap-gov","name":"Andhra Pradesh Government","url":"https://ap.gov.in/","kind":"government","scope":"state announcements","district":None},
 {"key":"ap-tourism","name":"Andhra Pradesh Tourism Development Corporation (APTDC)","url":"https://tourism.ap.gov.in/home","kind":"government","scope":"tourism circuits and heritage","district":None},
]
def proposed_sources():
    existing={s["key"] for s in SOURCES}
    return [s for s in CANDIDATES if s["key"] not in existing]
def activate_sources(keys):
    """Explicit operator opt-in only; existing monitoring safeguards still apply."""
    chosen=set(keys)
    unknown=chosen-{s["key"] for s in CANDIDATES}
    if unknown:raise ValueError("Unknown candidate sources: "+str(sorted(unknown)))
    for source in proposed_sources():
        if source["key"] in chosen:
            parsed=urlparse(source["url"])
            if parsed.scheme!="https" or not parsed.hostname:raise ValueError("HTTPS required")
            SOURCES.append(dict(source))
    return [s["key"] for s in SOURCES]
