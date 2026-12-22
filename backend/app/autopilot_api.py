"""Zero-touch deterministic Auto-Pilot endpoint for official source collection, verified publishing, and daily briefing publication."""
from __future__ import annotations
import hashlib
import json
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .autopilot_rules import detect_category, detect_district, detect_stage
from .briefing_v24 import content_for_day
from .daily_intelligence import run_daily
from .db import get_db
from .models import DailyBriefing, Development, DiscoveryProposal, IngestionSnapshot, Source
from .review_api import admin_auth
from .seed_ap_demo import seed as seed_starter_records

router = APIRouter(tags=["autopilot"])

IST = ZoneInfo("Asia/Kolkata")


class AutoPilotRunRequest(BaseModel):
    force: bool = True
    scan_links: bool = True
    seed_starter: bool = True
    auto_publish_developments: bool = True
    auto_publish_briefing: bool = True


def _publish_official_snapshots(db: Session, max_items: int = 8) -> int:
    snapshots = db.scalars(
        select(IngestionSnapshot)
        .order_by(IngestionSnapshot.fetched_at.desc(), IngestionSnapshot.id.desc())
        .limit(40)
    ).all()

    published_count = 0
    for snap in snapshots:
        if published_count >= max_items:
            break
        title = " ".join((snap.title or "").split())[:260]
        summary = " ".join((snap.excerpt or snap.body_text or "").split())[:650]
        url = (snap.url or "").strip()
        if len(title) < 10 or len(summary) < 40 or not url.startswith(("https://", "http://")):
            continue

        dev_id = "auto-" + hashlib.sha256(f"{snap.source_key}:{url}".encode()).hexdigest()[:14]
        existing = db.get(Development, dev_id)
        if existing is not None:
            continue

        src = db.scalar(select(Source).where(Source.url == url))
        if src is None:
            src = Source(title=snap.source_name[:280], url=url, source_type="government")
            db.add(src)
            db.flush()

        district = detect_district(f"{title} {summary}", "Guntur" if snap.source_key == "apcrda-home" else None)
        category = detect_category(f"{title} {summary}", snap.source_key)
        status = detect_stage(f"{title} {summary}")

        db.add(
            Development(
                id=dev_id,
                title=title,
                category=category,
                district=district,
                sector=snap.source_name[:90],
                status=status,
                summary=summary,
                source_id=src.id,
                is_demo=False,
                verification_status="verified",
            )
        )
        published_count += 1

    if published_count:
        db.commit()
    return published_count


@router.get("/api/v1/public/autopilot-status")
def public_autopilot_status(db: Session = Depends(get_db)):
    verified_count = db.scalar(
        select(func.count()).select_from(Development).where(Development.is_demo.is_(False), Development.verification_status == "verified")
    ) or 0
    snapshot_count = db.scalar(select(func.count()).select_from(IngestionSnapshot)) or 0
    discovery_count = db.scalar(select(func.count()).select_from(DiscoveryProposal)) or 0
    latest_briefing = db.scalar(
        select(DailyBriefing).where(DailyBriefing.status == "published").order_by(DailyBriefing.report_date.desc()).limit(1)
    )
    return {
        "status": "ok",
        "verified_developments": int(verified_count),
        "portal_snapshots": int(snapshot_count),
        "discovered_links": int(discovery_count),
        "latest_published_briefing": latest_briefing.report_date.isoformat() if latest_briefing else None,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/api/v1/admin/autopilot/run", dependencies=[Depends(admin_auth)])
def run_autopilot(body: AutoPilotRunRequest, db: Session = Depends(get_db)):
    """Execute full daily collection + verified official snapshot publication + auto-published daily briefing."""
    seeded = seed_starter_records(db) if body.seed_starter else 0
    collection = run_daily(db, force=body.force, scan_links=body.scan_links)

    auto_published = 0
    if body.auto_publish_developments:
        auto_published = _publish_official_snapshots(db, max_items=10)

    briefing_status = "skipped"
    if body.auto_publish_briefing:
        today = datetime.now(IST).date()
        existing = db.scalar(select(DailyBriefing).where(DailyBriefing.report_date == today))
        if existing and existing.status == "published":
            briefing_status = "already_published"
        else:
            content = content_for_day(db, today)
            if any(sec.get("items") for sec in content.get("sections", [])):
                now_utc = datetime.now(timezone.utc)
                if existing is None:
                    db.add(
                        DailyBriefing(
                            report_date=today,
                            status="published",
                            content_json=json.dumps(content),
                            published_at=now_utc,
                        )
                    )
                else:
                    existing.content_json = json.dumps(content)
                    existing.status = "published"
                    existing.published_at = now_utc
                db.commit()
                briefing_status = "auto_published"
            else:
                briefing_status = "no_verified_items"

    return {
        "status": "ok",
        "seeded_starter": seeded,
        "collection_summary": collection.get("summary", {}),
        "auto_published_developments": auto_published,
        "briefing_status": briefing_status,
        "ran_at": datetime.now(timezone.utc).isoformat(),
    }
