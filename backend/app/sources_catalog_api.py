"""Public Data Sources, Registry Provenance & Architecture Catalog endpoints."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter

from .source_registry import SOURCES
from .source_registry_v36 import CANDIDATES

router = APIRouter(prefix="/api/v1/public/sources-catalog", tags=["sources"])

EXTERNAL_TELEMETRY_SOURCES: list[dict[str, Any]] = [
    {
        "key": "open-meteo-weather",
        "name": "Open-Meteo Forecast & Air Quality API",
        "url": "https://api.open-meteo.com/",
        "kind": "live-api",
        "scope": "28-district temperature, wind, humidity, rain probability, US AQI, PM2.5/PM10",
        "status": "active",
        "cadence": "10-min TTL cache + 24h hourly curve",
        "screens": ["/weather", "/horizon-3d", "/districts", "Topbar Weather Pill"],
    },
    {
        "key": "esri-world-imagery",
        "name": "Esri World Imagery Satellite Tiles",
        "url": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer",
        "kind": "gis-tiles",
        "scope": "Real Web Mercator satellite basemap aligned to 28-district GeoJSON boundaries",
        "status": "active",
        "cadence": "On-demand tile streaming",
        "screens": ["/ap-map", "/districts", "/"],
    },
    {
        "key": "google-news-rss-ap",
        "name": "Publisher Headlines via Google News RSS (AP Filter)",
        "url": "https://news.google.com/rss",
        "kind": "live-rss",
        "scope": "Source-linked Andhra Pradesh investments, MoUs, projects, schemes & summits",
        "status": "active",
        "cadence": "15-min revalidation",
        "screens": ["/news", "/investments", "/projects", "/events", "/briefing-history"],
    },
    {
        "key": "eci-ap-mandate-2024",
        "name": "Election Commission of India / CEO Andhra Pradesh",
        "url": "https://ceoandhra.nic.in/",
        "kind": "electoral-dataset",
        "scope": "All 25 Lok Sabha & 175 Assembly seats, SC/ST/GEN reservation & 2024 mandate totals",
        "status": "curated-verified",
        "cadence": "Statutory dataset",
        "screens": ["/constituencies", "/ap-map", "/compare", "/horizon-3d"],
    },
    {
        "key": "aptdc-official",
        "name": "Andhra Pradesh Tourism Development Corporation (APTDC)",
        "url": "https://tourism.ap.gov.in/home",
        "kind": "official-portal",
        "scope": "Destinations, Haritha stays, eco/spiritual circuits, festivals & trip concierge",
        "status": "active",
        "cadence": "Curated + official deep links",
        "screens": ["/tourism", "/encyclopedia", "/ai-agents"],
    },
    {
        "key": "wikimedia-commons",
        "name": "Wikimedia Commons AP Heritage Media",
        "url": "https://commons.wikimedia.org/",
        "kind": "media",
        "scope": "Regional photography + verified local WebP assets in /public/media",
        "status": "active",
        "cadence": "Cached & local fallback",
        "screens": ["/", "/tourism", "/encyclopedia"],
    },
    {
        "key": "apwrims-cwc-water",
        "name": "APWRIMS, CWC & Polavaram Project Authority (PPA)",
        "url": "https://apwrims.ap.gov.in/",
        "kind": "water-basins",
        "scope": "Statutory reservoir TMC, ayacut, hydro MW specs paired with Open-Meteo catchment rainfall",
        "status": "active",
        "cadence": "Statutory capacity + live catchment rain",
        "screens": ["/water-grid", "/economy"],
    },
]


@router.get("")
def get_sources_catalog() -> dict[str, Any]:
    """Return active government allowlist, candidate portals, and external telemetry APIs."""
    return {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "governancePolicy": (
            "Ingestion strictly validates HTTPS public hosts (SSRF-guarded), separates live publisher feeds, "
            "curated statutory records, and illustrative 2047 simulations with explicit UI badges."
        ),
        "activeAllowlist": SOURCES,
        "optInGovernmentPortals": CANDIDATES,
        "telemetryAndReferenceSources": EXTERNAL_TELEMETRY_SOURCES,
    }
