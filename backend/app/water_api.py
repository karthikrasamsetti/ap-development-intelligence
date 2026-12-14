"""Andhra Pradesh Reservoirs, Basins & Live Catchment Rainfall Context endpoints."""
from __future__ import annotations

import asyncio
import json
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter

router = APIRouter(prefix="/api/v1/public/water-grid", tags=["water-grid"])

CACHE_TTL_SECONDS = 600
_WATER_CACHE: dict[str, tuple[float, Any]] = {}

RESERVOIR_REGISTRY: list[dict[str, Any]] = [
    {
        "id": "polavaram",
        "name": "Polavaram National Multipurpose Project",
        "basin": "Godavari",
        "district": "Polavaram",
        "lat": 17.283,
        "lon": 81.644,
        "capacityTmc": 194.6,
        "referenceFillPct": 68,
        "ayacutLakhAcres": 7.2,
        "hydroMw": 960,
        "role": "Flagship national project diverting surplus Godavari water to Krishna Delta, Vizag industrial water & upland East/West Godavari.",
        "beneficiaryDistricts": ["Polavaram", "Eluru", "East Godavari", "Visakhapatnam", "Anakapalli", "Krishna", "NTR"],
        "sources": [
            {"label": "Polavaram Project Authority (PPA)", "url": "https://ppa.gov.in/"},
            {"label": "APWRIMS Water Portal", "url": "https://apwrims.ap.gov.in/"},
        ],
    },
    {
        "id": "dowleswaram",
        "name": "Sir Arthur Cotton Barrage (Dowleswaram)",
        "basin": "Godavari",
        "district": "East Godavari",
        "lat": 16.941,
        "lon": 81.771,
        "capacityTmc": 2.9,
        "referenceFillPct": 86,
        "ayacutLakhAcres": 10.1,
        "hydroMw": 0,
        "role": "Historic 1852 barrage anchoring Eastern, Central (Konaseema) & Western Godavari rice-bowl canal networks.",
        "beneficiaryDistricts": ["East Godavari", "Dr. B.R. Ambedkar Konaseema", "West Godavari", "Kakinada", "Eluru"],
        "sources": [
            {"label": "APWRIMS Barrage Telemetry", "url": "https://apwrims.ap.gov.in/"},
            {"label": "AP Irrigation Department", "url": "https://irrigationap.cgg.gov.in/"},
        ],
    },
    {
        "id": "prakasam",
        "name": "Prakasam Barrage (Vijayawada)",
        "basin": "Krishna",
        "district": "NTR",
        "lat": 16.506,
        "lon": 80.606,
        "capacityTmc": 3.1,
        "referenceFillPct": 84,
        "ayacutLakhAcres": 13.0,
        "hydroMw": 0,
        "role": "Krishna Delta lifeline linking Amaravati Capital riverfront with Guntur, Krishna, Bapatla & Prakasam canals.",
        "beneficiaryDistricts": ["NTR", "Guntur", "Krishna", "Bapatla", "Prakasam"],
        "sources": [
            {"label": "APWRIMS Krishna Delta", "url": "https://apwrims.ap.gov.in/"},
            {"label": "AP Irrigation Portal", "url": "https://irrigationap.cgg.gov.in/"},
        ],
    },
    {
        "id": "srisailam",
        "name": "Srisailam Reservoir & Hydro Project",
        "basin": "Krishna",
        "district": "Nandyal",
        "lat": 16.087,
        "lon": 78.897,
        "capacityTmc": 215.8,
        "referenceFillPct": 74,
        "ayacutLakhAcres": 5.5,
        "hydroMw": 1670,
        "role": "Primary upstream storage feeding Pothireddypadu Head Regulator, Rayalaseema canals & Srisailam Right Bank power.",
        "beneficiaryDistricts": ["Nandyal", "Kurnool", "YSR Kadapa", "Anantapur", "Sri Sathya Sai", "Tirupati"],
        "sources": [
            {"label": "Central Water Commission (CWC)", "url": "https://cwc.gov.in/"},
            {"label": "APWRIMS Reservoirs", "url": "https://apwrims.ap.gov.in/"},
        ],
    },
    {
        "id": "nagarjuna-sagar",
        "name": "Nagarjuna Sagar (Right Bank / Jawahar Canal)",
        "basin": "Krishna",
        "district": "Palnadu",
        "lat": 16.576,
        "lon": 79.312,
        "capacityTmc": 312.0,
        "referenceFillPct": 72,
        "ayacutLakhAcres": 11.2,
        "hydroMw": 816,
        "role": "Massive masonry dam irrigating Palnadu, Guntur, Bapatla & Prakasam uplands via the Jawahar Right Canal.",
        "beneficiaryDistricts": ["Palnadu", "Guntur", "Bapatla", "Prakasam", "Markapuram"],
        "sources": [
            {"label": "Central Water Commission (CWC)", "url": "https://cwc.gov.in/"},
            {"label": "APWRIMS Portal", "url": "https://apwrims.ap.gov.in/"},
        ],
    },
    {
        "id": "veligonda",
        "name": "Poola Subbaiah Veligonda Project",
        "basin": "Krishna",
        "district": "Markapuram",
        "lat": 15.768,
        "lon": 79.136,
        "capacityTmc": 43.5,
        "referenceFillPct": 58,
        "ayacutLakhAcres": 4.5,
        "hydroMw": 0,
        "role": "Twin 18.8 km Nallamala tunnel diversion bringing Krishna floodwater to drought-prone Markapuram, Prakasam & Nellore.",
        "beneficiaryDistricts": ["Markapuram", "Prakasam", "Sri Potti Sriramulu Nellore", "YSR Kadapa"],
        "sources": [
            {"label": "AP Irrigation Department", "url": "https://irrigationap.cgg.gov.in/"},
            {"label": "APWRIMS Portal", "url": "https://apwrims.ap.gov.in/"},
        ],
    },
    {
        "id": "somasila",
        "name": "Somasila & Kandaleru (Pennar Basin)",
        "basin": "Pennar & North Coast",
        "district": "Sri Potti Sriramulu Nellore",
        "lat": 14.487,
        "lon": 79.306,
        "capacityTmc": 78.0,
        "referenceFillPct": 79,
        "ayacutLakhAcres": 5.8,
        "hydroMw": 20,
        "role": "Stores Pennar flows for Nellore rice belt, Kavali/Kanupur canals & Kandaleru industrial/drinking water.",
        "beneficiaryDistricts": ["Sri Potti Sriramulu Nellore", "Tirupati", "YSR Kadapa"],
        "sources": [
            {"label": "APWRIMS Pennar Basin", "url": "https://apwrims.ap.gov.in/"},
            {"label": "Central Water Commission (CWC)", "url": "https://cwc.gov.in/"},
        ],
    },
    {
        "id": "hnss",
        "name": "Handri-Neeva Sujala Sravanthi (HNSS) & Pattiseema",
        "basin": "Pennar & North Coast",
        "district": "Kurnool",
        "lat": 15.654,
        "lon": 77.968,
        "capacityTmc": 40.0,
        "referenceFillPct": 65,
        "ayacutLakhAcres": 6.0,
        "hydroMw": 0,
        "role": "565 km lift-irrigation spine pumping floodwaters across Kurnool, Anantapur, Sri Sathya Sai, Chittoor & Annamayya.",
        "beneficiaryDistricts": ["Kurnool", "Anantapur", "Sri Sathya Sai", "Annamayya", "Chittoor"],
        "sources": [
            {"label": "AP Irrigation HNSS", "url": "https://irrigationap.cgg.gov.in/"},
            {"label": "APWRIMS Portal", "url": "https://apwrims.ap.gov.in/"},
        ],
    },
    {
        "id": "vamsadhara",
        "name": "Gotta Barrage & Vamsadhara Stage-II",
        "basin": "Pennar & North Coast",
        "district": "Srikakulam",
        "lat": 18.702,
        "lon": 83.956,
        "capacityTmc": 19.0,
        "referenceFillPct": 81,
        "ayacutLakhAcres": 2.5,
        "hydroMw": 0,
        "role": "North Andhra agricultural lifeline irrigating Srikakulam coastal plains and connecting to Hiramandalam storage.",
        "beneficiaryDistricts": ["Srikakulam", "Vizianagaram", "Parvathipuram Manyam"],
        "sources": [
            {"label": "APWRIMS North Coast", "url": "https://apwrims.ap.gov.in/"},
            {"label": "AP Irrigation Department", "url": "https://irrigationap.cgg.gov.in/"},
        ],
    },
]


def _fetch_json(url: str, timeout: float = 5.5) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": "APDI-WaterGrid/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


@router.get("")
async def get_water_grid_with_catchment() -> dict[str, Any]:
    """Return statutory reservoir capacities paired with live Open-Meteo catchment rain/weather."""
    now = time.time()
    cached = _WATER_CACHE.get("grid")
    if cached and now - cached[0] < CACHE_TTL_SECONDS:
        return {**cached[1], "cached": True}

    lats = ",".join(str(r["lat"]) for r in RESERVOIR_REGISTRY)
    lons = ",".join(str(r["lon"]) for r in RESERVOIR_REGISTRY)
    qs = urllib.parse.urlencode(
        {
            "latitude": lats,
            "longitude": lons,
            "current": "temperature_2m,precipitation",
            "daily": "precipitation_sum,precipitation_probability_max",
            "timezone": "Asia/Kolkata",
            "forecast_days": 3,
        }
    )

    weather_rows: list[dict[str, Any]] = []
    live_catchment = False
    try:
        resp = await asyncio.to_thread(_fetch_json, f"https://api.open-meteo.com/v1/forecast?{qs}")
        if isinstance(resp, list):
            weather_rows = resp
            live_catchment = True
    except Exception:
        weather_rows = []

    items: list[dict[str, Any]] = []
    for idx, res in enumerate(RESERVOIR_REGISTRY):
        w = weather_rows[idx] if idx < len(weather_rows) else {}
        cur = w.get("current") or {}
        daily = w.get("daily") or {}
        precip_sums = daily.get("precipitation_sum") or []
        rain_3day_mm = round(sum(x for x in precip_sums if isinstance(x, (int, float))), 1) if precip_sums else None
        rain_prob_today = (daily.get("precipitation_probability_max") or [None])[0]

        items.append(
            {
                **res,
                "liveCatchment": {
                    "temperatureC": cur.get("temperature_2m"),
                    "precipNowMm": cur.get("precipitation"),
                    "rainProbPct": rain_prob_today,
                    "rain3DayMm": rain_3day_mm,
                },
            }
        )

    payload = {
        "count": len(items),
        "liveCatchment": live_catchment,
        "dataNotice": (
            "Gross capacity, ayacut, and hydro MW come from statutory CWC / APWRIMS / PPA specifications; "
            "catchment rainfall is live from Open-Meteo; real-time TMC dam levels require APWRIMS / CWC portal check."
        ),
        "cached": False,
        "items": items,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
    }
    if live_catchment:
        _WATER_CACHE["grid"] = (now, payload)
    return payload
