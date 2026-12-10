"""Public, human-moderated reports; raw draft extractions are NEVER public."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import get_db
from .models import Development, ReviewCandidate, IngestionSnapshot, DailyBriefing
from .public_intelligence_api import verified_item, utc_iso, safe_link

router = APIRouter(prefix='/api/v1/public', tags=['unified-feed'])

@router.get('/unified-feed')
def unified_feed(limit: int = Query(100, ge=1, le=200), db: Session = Depends(get_db)):
    verified = db.scalars(select(Development).where(Development.is_demo.is_(False), Development.verification_status == 'verified').order_by(Development.created_at.desc()).limit(limit)).all()
    # Only explicitly reviewed and released candidates. This status can only be set via admin moderation.
    reviewed = db.scalars(select(ReviewCandidate).where(ReviewCandidate.review_status == 'public_unverified', ReviewCandidate.published_development_id.is_(None)).order_by(ReviewCandidate.created_at.desc()).limit(limit)).all()
    snaps = {s.id:s for s in db.scalars(select(IngestionSnapshot).where(IngestionSnapshot.id.in_([r.snapshot_id for r in reviewed]))).all()} if reviewed else {}
    items = [verified_item(row) for row in verified if row.source and safe_link(row.source.url)]
    for row in reviewed:
        snap = snaps.get(row.snapshot_id)
        if not snap or not safe_link(snap.url):
            continue
        items.append({'id':f'reviewed-{row.id}', 'title':row.title, 'summary':row.summary,
          'category':row.category, 'district':row.district, 'sector':row.sector, 'stage':row.status,
          'investment_inr_crore':None, 'expected_jobs':None, 'jobs_created':None,
          'source_name':snap.source_name, 'source_url':safe_link(snap.url),
          'source_published_on':None, 'source_collected_at':utc_iso(snap.fetched_at),
          'record_created_at':utc_iso(row.created_at), 'verification':'reviewed_unverified',
          'notice':'Human-reviewed for public display, but project claims are not independently verified. Financial and job figures are withheld.'})
    briefings = db.scalars(select(DailyBriefing).where(DailyBriefing.status == 'published').order_by(DailyBriefing.report_date.desc()).limit(20)).all()
    items.sort(key=lambda x:x.get('record_created_at') or '', reverse=True)
    return {'items':items[:limit], 'counts':{'verified':len([x for x in items if x['verification']=='verified']), 'reviewed_unverified':len([x for x in items if x['verification']=='reviewed_unverified'])},
      'published_briefings':[{'id':x.id,'date':x.report_date.isoformat()} for x in briefings],
      'limited':len(verified)>=limit or len(reviewed)>=limit or len(items)>limit,
      'notice':'Only source-linked verified records and human-released unverified reports. Raw AI drafts, rejected records and demo content are excluded. Dates of collection are not publication dates.'}
