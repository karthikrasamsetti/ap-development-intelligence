"""Evidence-first editorial briefing drafts; no LLM calls or auto-publication."""
import hashlib
import json
import os
import secrets
from datetime import date, datetime, timezone
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import get_db
from .models import Development, DailyBriefing

router = APIRouter(tags=["daily-briefing"])

def require_admin(x_admin_token: str | None = Header(default=None)):
    expected = os.getenv("APDI_ADMIN_TOKEN", "")
    if not expected or not x_admin_token or not secrets.compare_digest(expected, x_admin_token):
        raise HTTPException(403, "Valid admin token required")

def source_evidence(row):
    s = row.source
    if not s or not isinstance(s.url, str) or not s.url.startswith(("https://", "http://")):
        return None
    return {"title": s.title, "url": s.url,
            "published_on": s.published_on.isoformat() if s.published_on else None}

def build_sections(rows):
    sections = {}
    for r in rows:
        source = source_evidence(r)
        if source is None:
            continue  # Never put unsourced records into the public briefing
        key = r.category or "other"
        sections.setdefault(key, []).append({
            "id": r.id, "title": r.title, "summary": r.summary,
            "district": r.district, "stage": r.status,
            "source": source,
            "recorded_at": r.created_at.isoformat() if r.created_at else None,
        })
    return [{"category": k, "items": v} for k, v in sorted(sections.items())]

def content_for_day(db, day):
    # A dated editorial snapshot of *currently verified* records, not a claim
    # that these events occurred or were published on the report date.
    rows = db.scalars(select(Development).where(
        Development.is_demo.is_(False),
        Development.verification_status == "verified"
    ).order_by(Development.created_at.desc(), Development.id.desc()).limit(100)).all()
    return {"report_date": day.isoformat(), "sections": build_sections(rows),
            "methodology": "Snapshot of verified, source-linked database records as of report creation. Report date is not the source publication date or project announcement date."}

def present(row):
    return {"id": row.id, "report_date": row.report_date.isoformat(),
            "status": row.status, "content": json.loads(row.content_json),
            "created_at": row.created_at.isoformat(),
            "published_at": row.published_at.isoformat() if row.published_at else None}

@router.get("/api/v1/public/briefings")
def public_briefings(limit: int = Query(14, ge=1, le=90), db: Session = Depends(get_db)):
    rows = db.scalars(select(DailyBriefing).where(DailyBriefing.status == "published")
                      .order_by(DailyBriefing.report_date.desc()).limit(limit)).all()
    return {"items": [present(r) for r in rows], "count": len(rows)}

@router.get("/api/v1/public/briefings/{report_date}")
def public_briefing(report_date: date, db: Session = Depends(get_db)):
    row = db.scalar(select(DailyBriefing).where(
        DailyBriefing.report_date == report_date, DailyBriefing.status == "published"))
    if row is None: raise HTTPException(404, "No published briefing for this date")
    return present(row)

@router.get("/api/v1/admin/briefings", dependencies=[Depends(require_admin)])
def admin_briefings(db: Session = Depends(get_db)):
    rows = db.scalars(select(DailyBriefing).order_by(DailyBriefing.report_date.desc()).limit(90)).all()
    return {"items": [present(r) for r in rows]}

@router.post("/api/v1/admin/briefings/{report_date}/generate", dependencies=[Depends(require_admin)])
def generate(report_date: date, db: Session = Depends(get_db)):
    row = db.scalar(select(DailyBriefing).where(DailyBriefing.report_date == report_date))
    if row and row.status == "published":
        raise HTTPException(409, "Published briefing cannot be regenerated")
    content = content_for_day(db, report_date)
    if not any(s["items"] for s in content["sections"]):
        raise HTTPException(422, "No verified, source-linked developments to brief")
    if row is None:
        row = DailyBriefing(report_date=report_date, status="draft", content_json=json.dumps(content))
        db.add(row)
    else:
        row.content_json = json.dumps(content)
        row.status = "draft"
    db.commit()
    db.refresh(row)
    return present(row)

class PublishDecision(BaseModel):
    confirm_evidence_checked: bool = Field(default=False)

@router.post("/api/v1/admin/briefings/{report_date}/publish", dependencies=[Depends(require_admin)])
def publish(report_date: date, decision: PublishDecision, db: Session = Depends(get_db)):
    if not decision.confirm_evidence_checked:
        raise HTTPException(422, "Evidence review confirmation required")
    row = db.scalar(select(DailyBriefing).where(DailyBriefing.report_date == report_date))
    if row is None: raise HTTPException(404, "Generate briefing first")
    if row.status != "draft": raise HTTPException(409, "Only draft briefings can be published")
    row.status = "published"
    row.published_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return present(row)
