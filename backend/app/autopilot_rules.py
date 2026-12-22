"""Pure-Python deterministic classification rules for APDI Zero-Touch Auto-Pilot."""
from __future__ import annotations
import re

AP_DISTRICT_MATCHERS = [
    ("Sri Potti Sriramulu Nellore", ("nellore", "ramayapatnam", "spsr nellore")),
    ("Dr. B.R. Ambedkar Konaseema", ("konaseema", "amalapuram")),
    ("Alluri Sitharama Raju", ("araku", "paderu", "alluri", "borra")),
    ("Visakhapatnam", ("visakhapatnam", "vizag", "bheemili", "rushikonda", "bhogapuram")),
    ("Guntur", ("amaravati", "guntur", "apcrda", "thullur", "mangalagiri")),
    ("NTR", ("vijayawada", "ntr district", "prakasam barrage", "ibrahimpatnam")),
    ("Tirupati", ("tirupati", "tirumala", "sri city", "srikalahasti", "naidupeta")),
    ("Polavaram", ("polavaram",)),
    ("East Godavari", ("rajahmundry", "rajamahendravaram", "east godavari", "dowleswaram")),
    ("West Godavari", ("bhimavaram", "west godavari", "narasapur")),
    ("Eluru", ("eluru", "kolleru")),
    ("Kakinada", ("kakinada", "pithapuram")),
    ("Anakapalli", ("anakapalli", "pudimadaka", "atchutapuram")),
    ("Vizianagaram", ("vizianagaram", "bobbili")),
    ("Srikakulam", ("srikakulam", "mulapeta", "vamsadhara")),
    ("Parvathipuram Manyam", ("parvathipuram", "manyam")),
    ("Kurnool", ("kurnool", "orvakal", "srisailam")),
    ("Nandyal", ("nandyal", "banaganapalle")),
    ("Anantapur", ("anantapur", "ananthapuramu")),
    ("Sri Sathya Sai", ("sri sathya sai", "puttaparthi", "penukonda", "kia", "hindupur", "lepakshi")),
    ("YSR Kadapa", ("kadapa", "kopparthy", "pulivendula", "gandikota")),
    ("Annamayya", ("rayachoti", "annamayya", "madanapalle", "rajampet")),
    ("Chittoor", ("chittoor", "kuppam")),
    ("Prakasam", ("prakasam", "ongole")),
    ("Markapuram", ("markapuram", "veligonda")),
    ("Bapatla", ("bapatla", "chirala", "suryalanka")),
    ("Palnadu", ("palnadu", "narasaraopet", "macharla")),
    ("Krishna", ("machilipatnam", "krishna district", "gudivada")),
]


def detect_district(text: str, default: str | None = None) -> str | None:
    low = (text or "").lower()
    for canonical, aliases in AP_DISTRICT_MATCHERS:
        if any(re.search(r"\b" + re.escape(alias) + r"\b", low) for alias in aliases):
            return canonical
    return default


def detect_category(text: str, source_key: str) -> str:
    low = f"{source_key} {text}".lower()
    if any(k in low for k in ("quantum", "ai ", "digital", "it ", "software", "chip", "semiconductor")):
        return "technology"
    if any(k in low for k in ("mou", "investment", "crore", "factory", "plant", "apiic", "apedb", "industrial")):
        return "investment"
    if any(k in low for k in ("scheme", "pension", "welfare", "subsidy", "benefit")):
        return "scheme"
    if any(k in low for k in ("go ", "gazette", "policy", "goir", "regulation", "order")):
        return "policy"
    if any(k in low for k in ("amaravati", "port", "airport", "dam", "barrage", "canal", "highway", "rail", "apcrda", "water")):
        return "infrastructure"
    return "other"


def detect_stage(text: str) -> str:
    low = (text or "").lower()
    if any(k in low for k in ("inaugurat", "operational", "commissioned", "opened", "launched")):
        return "operational"
    if any(k in low for k in ("under construction", "grounded", "foundation", "work in progress", "execution")):
        return "grounded"
    if any(k in low for k in ("approved", "sanctioned", "cleared", "cabinet")):
        return "approved"
    if any(k in low for k in ("mou", "signed", "agreement", "partnership")):
        return "mou_signed"
    return "announced"
