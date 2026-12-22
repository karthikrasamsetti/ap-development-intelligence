"""Andhra Pradesh live weather, AQI, coastal wind & agro-climate advisory FastAPI endpoints."""
from __future__ import annotations

import asyncio
import json
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Query

router = APIRouter(prefix="/api/v1/public/weather", tags=["weather"])

# All 28 AP district HQs synced with frontend/lib/apGeoPins.ts
DISTRICT_COORDS: dict[str, dict[str, Any]] = {
    "Alluri Sitharama Raju": {"lat": 18.083, "lon": 82.662, "zone": "Eastern Ghats", "coastal": False},
    "Anakapalli": {"lat": 17.691, "lon": 83.003, "zone": "Uttarandhra Coast", "coastal": True},
    "Anantapur": {"lat": 14.682, "lon": 77.601, "zone": "Rayalaseema", "coastal": False},
    "Annamayya": {"lat": 13.550, "lon": 78.503, "zone": "Rayalaseema", "coastal": False},
    "Bapatla": {"lat": 15.904, "lon": 80.467, "zone": "Coastal Andhra", "coastal": True},
    "Chittoor": {"lat": 13.217, "lon": 79.100, "zone": "Rayalaseema", "coastal": False},
    "Dr. B.R. Ambedkar Konaseema": {"lat": 16.578, "lon": 82.006, "zone": "Godavari Delta", "coastal": True},
    "East Godavari": {"lat": 17.000, "lon": 81.804, "zone": "Godavari Delta", "coastal": False},
    "Eluru": {"lat": 16.710, "lon": 81.095, "zone": "Coastal Andhra", "coastal": False},
    "Guntur": {"lat": 16.306, "lon": 80.436, "zone": "Capital Region", "coastal": False},
    "Kakinada": {"lat": 16.989, "lon": 82.247, "zone": "Godavari Delta", "coastal": True},
    "Krishna": {"lat": 16.187, "lon": 81.138, "zone": "Coastal Andhra", "coastal": True},
    "Kurnool": {"lat": 15.828, "lon": 78.037, "zone": "Rayalaseema", "coastal": False},
    "Markapuram": {"lat": 15.735, "lon": 79.270, "zone": "Prakasam West", "coastal": False},
    "NTR": {"lat": 16.506, "lon": 80.648, "zone": "Capital Region", "coastal": False},
    "Nandyal": {"lat": 15.477, "lon": 78.483, "zone": "Rayalaseema", "coastal": False},
    "Palnadu": {"lat": 16.235, "lon": 80.054, "zone": "Capital Region", "coastal": False},
    "Parvathipuram Manyam": {"lat": 18.783, "lon": 83.425, "zone": "Uttarandhra", "coastal": False},
    "Polavaram": {"lat": 17.440, "lon": 81.777, "zone": "Godavari Basin", "coastal": False},
    "Prakasam": {"lat": 15.505, "lon": 80.049, "zone": "Coastal Andhra", "coastal": True},
    "Sri Potti Sriramulu Nellore": {"lat": 14.442, "lon": 79.986, "zone": "South Coast", "coastal": True},
    "Sri Sathya Sai": {"lat": 14.165, "lon": 77.811, "zone": "Rayalaseema", "coastal": False},
    "Srikakulam": {"lat": 18.294, "lon": 83.893, "zone": "Uttarandhra Coast", "coastal": True},
    "Tirupati": {"lat": 13.628, "lon": 79.419, "zone": "South Coast", "coastal": True},
    "Visakhapatnam": {"lat": 17.686, "lon": 83.218, "zone": "Uttarandhra Coast", "coastal": True},
    "Vizianagaram": {"lat": 18.106, "lon": 83.395, "zone": "Uttarandhra", "coastal": True},
    "West Godavari": {"lat": 16.544, "lon": 81.521, "zone": "Godavari Delta", "coastal": False},
    "YSR Kadapa": {"lat": 14.467, "lon": 78.824, "zone": "Rayalaseema", "coastal": False},
}

WEATHER_CODES: dict[int, str] = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Coastal / Valley Mist",
    48: "Mist",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    61: "Light Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    80: "Tropical Showers",
    81: "Heavy Showers",
    95: "Thunderstorm",
}

CACHE_TTL_SECONDS = 600
_CACHE: dict[str, tuple[float, Any]] = {}


def _aqi_label(aqi: float | None) -> str:
    if aqi is None:
        return "Unavailable"
    if aqi <= 50:
        return "Good"
    if aqi <= 100:
        return "Moderate"
    if aqi <= 150:
        return "Sensitive"
    return "Unhealthy"


def compute_climate_advisory(
    *,
    temp_c: float | None,
    wind_kmh: float | None,
    rain_prob: float | None,
    aqi: float | None,
    coastal: bool,
    zone: str,
) -> dict[str, str]:
    """Compute an AP-specific Cyclone, Heatwave, Reservoir & Agro advisory."""
    if wind_kmh is not None and wind_kmh >= 38 and coastal:
        return {
            "level": "Alert",
            "tag": "Bay of Bengal Wind Watch",
            "summary": f"Strong coastal gusts ({wind_kmh:.0f} km/h). Monitor port marine advisories and fisherfolk safety along {zone}.",
        }
    if rain_prob is not None and rain_prob >= 70:
        return {
            "level": "Watch",
            "tag": "Monsoon & Inflow Watch",
            "summary": f"High rain probability ({rain_prob:.0f}%). Positive inflow outlook for Godavari/Krishna reservoirs; track urban drainage.",
        }
    if temp_c is not None and temp_c >= 39:
        return {
            "level": "Alert",
            "tag": "Heatwave Advisory",
            "summary": f"Peak heat ({temp_c:.1f}°C). Schedule outdoor civic/agri work before 11 AM and expand cool-roof shelters.",
        }
    if aqi is not None and aqi > 120:
        return {
            "level": "Moderate",
            "tag": "Air Quality Care",
            "summary": f"Elevated particulates (AQI {aqi:.0f}). Sensitive groups should limit strenuous highway or industrial-corridor exposure.",
        }
    return {
        "level": "Normal",
        "tag": "Optimal Field Ops",
        "summary": f"Favorable operational weather in {zone} for port logistics, industrial construction, and APTDC tourism circuits.",
    }


def _fetch_json(url: str, timeout: float = 5.0) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": "APDI-ClimateEngine/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _resolve_district(name: str) -> str:
    lowered = name.strip().lower()
    for key in DISTRICT_COORDS:
        if key.lower() == lowered:
            return key
    return "Kakinada"


def _record_weather_snapshot(payload: dict[str, Any]) -> None:
    """Best-effort PostgreSQL snapshot write; silently skips when DB table isn't migrated."""
    try:
        from .db import SessionLocal
        from .models import WeatherSnapshot

        with SessionLocal() as session:
            session.add(
                WeatherSnapshot(
                    district=str(payload["district"]),
                    temperature_c=payload.get("temperatureC"),
                    humidity_pct=payload.get("humidityPct"),
                    wind_kmh=payload.get("windKmh"),
                    us_aqi=int(payload["usAqi"]) if payload.get("usAqi") is not None else None,
                    condition=str(payload.get("condition") or "Clear"),
                    advisory_tag=str((payload.get("advisory") or {}).get("tag") or "Normal"),
                )
            )
            session.commit()
    except Exception:
        pass


@router.get("")
async def get_district_weather(district: str = Query("Kakinada")) -> dict[str, Any]:
    resolved = _resolve_district(district)
    now = time.time()
    cache_key = f"single:{resolved}"
    cached = _CACHE.get(cache_key)
    if cached and now - cached[0] < CACHE_TTL_SECONDS:
        return {**cached[1], "cached": True}

    meta = DISTRICT_COORDS[resolved]
    forecast_qs = urllib.parse.urlencode(
        {
            "latitude": meta["lat"],
            "longitude": meta["lon"],
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
            "timezone": "Asia/Kolkata",
            "forecast_days": 5,
        }
    )
    aqi_qs = urllib.parse.urlencode(
        {
            "latitude": meta["lat"],
            "longitude": meta["lon"],
            "current": "us_aqi,pm2_5,pm10",
        }
    )

    try:
        weather_data, aqi_data = await asyncio.gather(
            asyncio.to_thread(_fetch_json, f"https://api.open-meteo.com/v1/forecast?{forecast_qs}"),
            asyncio.to_thread(_fetch_json, f"https://air-quality-api.open-meteo.com/v1/air-quality?{aqi_qs}"),
            return_exceptions=True,
        )
        if isinstance(weather_data, Exception):
            raise weather_data

        cur = weather_data.get("current") or {}
        daily = weather_data.get("daily") or {}
        aqi_cur = {} if isinstance(aqi_data, Exception) else (aqi_data.get("current") or {})

        code = int(cur.get("weather_code") or 0)
        temp_c = cur.get("temperature_2m")
        wind_kmh = cur.get("wind_speed_10m")
        rain_probs = daily.get("precipitation_probability_max") or [0]
        rain_today = rain_probs[0] if rain_probs else None
        us_aqi = aqi_cur.get("us_aqi")

        advisory = compute_climate_advisory(
            temp_c=temp_c,
            wind_kmh=wind_kmh,
            rain_prob=rain_today,
            aqi=us_aqi,
            coastal=bool(meta["coastal"]),
            zone=str(meta["zone"]),
        )

        payload = {
            "district": resolved,
            "zone": meta["zone"],
            "coastal": meta["coastal"],
            "coords": {"lat": meta["lat"], "lon": meta["lon"]},
            "live": True,
            "source": "fastapi-open-meteo",
            "cached": False,
            "temperatureC": temp_c,
            "humidityPct": cur.get("relative_humidity_2m"),
            "windKmh": wind_kmh,
            "condition": WEATHER_CODES.get(code, "Clear / Tropical"),
            "usAqi": us_aqi,
            "aqiLabel": _aqi_label(us_aqi),
            "pm25": aqi_cur.get("pm2_5"),
            "pm10": aqi_cur.get("pm10"),
            "daily": daily or None,
            "advisory": advisory,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
        _CACHE[cache_key] = (now, payload)
        await asyncio.to_thread(_record_weather_snapshot, payload)
        return payload
    except Exception:
        return {
            "district": resolved,
            "zone": meta["zone"],
            "coastal": meta["coastal"],
            "coords": {"lat": meta["lat"], "lon": meta["lon"]},
            "live": False,
            "source": "fastapi-fallback",
            "cached": False,
            "temperatureC": None,
            "humidityPct": None,
            "windKmh": None,
            "condition": "Telemetry Offline (Open-Meteo)",
            "usAqi": None,
            "aqiLabel": "Unavailable",
            "pm25": None,
            "pm10": None,
            "daily": None,
            "advisory": compute_climate_advisory(
                temp_c=None,
                wind_kmh=None,
                rain_prob=None,
                aqi=None,
                coastal=bool(meta["coastal"]),
                zone=str(meta["zone"]),
            ),
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }


@router.get("/grid")
async def get_statewide_weather_grid() -> dict[str, Any]:
    """Fetch telemetry for all 28 Andhra Pradesh districts in a single Open-Meteo batch call."""
    now = time.time()
    cached = _CACHE.get("grid:28")
    if cached and now - cached[0] < CACHE_TTL_SECONDS:
        return {**cached[1], "cached": True}

    names = list(DISTRICT_COORDS.keys())
    lats = ",".join(str(DISTRICT_COORDS[n]["lat"]) for n in names)
    lons = ",".join(str(DISTRICT_COORDS[n]["lon"]) for n in names)

    forecast_qs = urllib.parse.urlencode(
        {
            "latitude": lats,
            "longitude": lons,
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
            "daily": "precipitation_probability_max",
            "timezone": "Asia/Kolkata",
            "forecast_days": 1,
        }
    )
    aqi_qs = urllib.parse.urlencode(
        {
            "latitude": lats,
            "longitude": lons,
            "current": "us_aqi,pm2_5",
        }
    )

    try:
        weather_list, aqi_list = await asyncio.gather(
            asyncio.to_thread(_fetch_json, f"https://api.open-meteo.com/v1/forecast?{forecast_qs}", 7.0),
            asyncio.to_thread(_fetch_json, f"https://air-quality-api.open-meteo.com/v1/air-quality?{aqi_qs}", 7.0),
            return_exceptions=True,
        )
        if isinstance(weather_list, Exception) or not isinstance(weather_list, list):
            raise RuntimeError("Batch forecast failed")
        aqi_rows = aqi_list if isinstance(aqi_list, list) else []

        items: list[dict[str, Any]] = []
        for idx, name in enumerate(names):
            meta = DISTRICT_COORDS[name]
            w_row = weather_list[idx] if idx < len(weather_list) else {}
            a_row = aqi_rows[idx] if idx < len(aqi_rows) else {}
            cur = w_row.get("current") or {}
            daily = w_row.get("daily") or {}
            aqi_cur = a_row.get("current") or {}

            code = int(cur.get("weather_code") or 0)
            temp_c = cur.get("temperature_2m")
            wind_kmh = cur.get("wind_speed_10m")
            rain_prob = (daily.get("precipitation_probability_max") or [None])[0]
            us_aqi = aqi_cur.get("us_aqi")

            items.append(
                {
                    "district": name,
                    "zone": meta["zone"],
                    "coastal": meta["coastal"],
                    "lat": meta["lat"],
                    "lon": meta["lon"],
                    "temperatureC": temp_c,
                    "humidityPct": cur.get("relative_humidity_2m"),
                    "windKmh": wind_kmh,
                    "rainProbPct": rain_prob,
                    "condition": WEATHER_CODES.get(code, "Clear / Tropical"),
                    "usAqi": us_aqi,
                    "aqiLabel": _aqi_label(us_aqi),
                    "pm25": aqi_cur.get("pm2_5"),
                    "advisory": compute_climate_advisory(
                        temp_c=temp_c,
                        wind_kmh=wind_kmh,
                        rain_prob=rain_prob,
                        aqi=us_aqi,
                        coastal=bool(meta["coastal"]),
                        zone=str(meta["zone"]),
                    ),
                }
            )

        payload = {
            "count": len(items),
            "live": True,
            "source": "fastapi-open-meteo-batch",
            "cached": False,
            "items": items,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
        _CACHE["grid:28"] = (now, payload)
        return payload
    except Exception:
        return {
            "count": len(names),
            "live": False,
            "source": "fastapi-offline",
            "cached": False,
            "items": [
                {
                    "district": n,
                    "zone": DISTRICT_COORDS[n]["zone"],
                    "coastal": DISTRICT_COORDS[n]["coastal"],
                    "lat": DISTRICT_COORDS[n]["lat"],
                    "lon": DISTRICT_COORDS[n]["lon"],
                    "temperatureC": None,
                    "humidityPct": None,
                    "windKmh": None,
                    "rainProbPct": None,
                    "condition": "Telemetry Offline",
                    "usAqi": None,
                    "aqiLabel": "Unavailable",
                    "pm25": None,
                    "advisory": compute_climate_advisory(
                        temp_c=None,
                        wind_kmh=None,
                        rain_prob=None,
                        aqi=None,
                        coastal=bool(DISTRICT_COORDS[n]["coastal"]),
                        zone=str(DISTRICT_COORDS[n]["zone"]),
                    ),
                }
                for n in names
            ],
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }


@router.get("/history")
async def get_weather_history(district: str = Query("Kakinada")) -> dict[str, Any]:
    """Return DB weather snapshots if available, or 24h Open-Meteo hourly telemetry curve."""
    resolved = _resolve_district(district)
    meta = DISTRICT_COORDS[resolved]

    db_points: list[dict[str, Any]] = []
    try:
        from sqlalchemy import desc, select
        from .db import SessionLocal
        from .models import WeatherSnapshot

        def _query_db() -> list[dict[str, Any]]:
            with SessionLocal() as session:
                rows = session.scalars(
                    select(WeatherSnapshot)
                    .where(WeatherSnapshot.district == resolved)
                    .order_by(desc(WeatherSnapshot.recorded_at))
                    .limit(24)
                ).all()
                return [
                    {
                        "time": r.recorded_at.isoformat(),
                        "temperatureC": r.temperature_c,
                        "windKmh": r.wind_kmh,
                        "usAqi": r.us_aqi,
                    }
                    for r in reversed(rows)
                ]

        db_points = await asyncio.to_thread(_query_db)
    except Exception:
        db_points = []

    if len(db_points) >= 4:
        return {
            "district": resolved,
            "source": "postgresql-snapshots",
            "points": db_points,
        }

    qs = urllib.parse.urlencode(
        {
            "latitude": meta["lat"],
            "longitude": meta["lon"],
            "hourly": "temperature_2m,wind_speed_10m",
            "past_hours": 12,
            "forecast_hours": 12,
            "timezone": "Asia/Kolkata",
        }
    )
    try:
        data = await asyncio.to_thread(_fetch_json, f"https://api.open-meteo.com/v1/forecast?{qs}", 5.0)
        hourly = data.get("hourly") or {}
        times = hourly.get("time") or []
        temps = hourly.get("temperature_2m") or []
        winds = hourly.get("wind_speed_10m") or []
        points = [
            {
                "time": times[i],
                "temperatureC": temps[i] if i < len(temps) else None,
                "windKmh": winds[i] if i < len(winds) else None,
                "usAqi": None,
            }
            for i in range(min(24, len(times)))
        ]
        return {"district": resolved, "source": "open-meteo-hourly", "points": points}
    except Exception:
        return {"district": resolved, "source": "offline", "points": []}
