"""Read-only, evidence-gated dashboard and collection observability."""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from .db import get_db
from .models import Development, IngestionSnapshot, DiscoveryProposal, SourceMonitorRun, DailyBriefing
from .public_intelligence_api import safe_link

router = APIRouter(prefix='/api/v1/public', tags=['overview'])

@router.get('/apdi-overview')
def overview(db: Session = Depends(get_db)):
    verified = db.scalars(select(Development).where(Development.is_demo.is_(False), Development.verification_status == 'verified').order_by(Development.created_at.desc()).limit(5000)).all()
    verified = [r for r in verified if r.source and safe_link(r.source.url)]
    stages = {k: sum(r.status == k for r in verified) for k in ('announced','mou_signed','approved','grounded','operational','delayed','cancelled')}
    categories = {k: sum(r.category == k for r in verified) for k in ('investment','infrastructure','scheme','policy','technology','other')}
    districts = {}
    for r in verified:
        if r.district: districts[r.district] = districts.get(r.district, 0) + 1
    runs = db.scalars(select(SourceMonitorRun).order_by(SourceMonitorRun.started_at.desc()).limit(30)).all()
    last = runs[0] if runs else None
    briefing = db.scalar(select(DailyBriefing).where(DailyBriefing.status == 'published').order_by(DailyBriefing.report_date.desc()).limit(1))
    return {
      'as_of': datetime.now(timezone.utc).isoformat(),
      'metrics': {'verified_records':len(verified), 'verified_jobs_created':sum(r.jobs_created or 0 for r in verified),
                  'tracked_investment_inr_crore':round(sum(float(r.investment_inr_crore or 0) for r in verified),2),
                  'source_snapshots':db.scalar(select(func.count()).select_from(IngestionSnapshot)) or 0,
                  'discovery_leads':db.scalar(select(func.count()).select_from(DiscoveryProposal)) or 0},
      'stages':stages,'categories':categories,'districts':districts,
      'recent': [{'id':r.id,'title':r.title,'district':r.district,'category':r.category,'status':r.status,
                  'summary':r.summary[:350],'source_url':safe_link(r.source.url),'source_title':r.source.title,
                  'investment_inr_crore':float(r.investment_inr_crore) if r.investment_inr_crore is not None else None,
                  'created_at':r.created_at.isoformat() if r.created_at else None} for r in verified[:12]],
      'collection':{'last_run_at':last.started_at.isoformat() if last else None,
                    'last_result':last.result if last else None,
                    'recent_runs':[{'source_key':r.source_key,'result':r.result,'started_at':r.started_at.isoformat() if r.started_at else None} for r in runs[:12]]},
      'briefing':{'date':briefing.report_date.isoformat(),'id':briefing.id} if briefing else None,
      'limited':len(verified)>=5000,
      'notice':'Only source-linked, non-demo verified developments contribute to financial and impact totals. Collection runs are not LLM agents; new claims require review.'
    }
