from .daily_news_api import router as daily_news_router
from .unified_feed_api import router as unified_feed_router
from .publication_moderation_api import router as publication_moderation_router
import os
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Literal
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session
from .db import get_db
from .models import Development as DevelopmentRow

app = FastAPI(title='AP Development Intelligence API', version='0.2.0')
_raw_origins = os.getenv('APDI_CORS_ORIGINS', 'http://localhost:3000,http://127.0.0.1:3000')
_cors_origins = [o.strip() for o in _raw_origins.split(',') if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=_cors_origins, allow_credentials=True, allow_methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allow_headers=['*'])

class Source(BaseModel):
    title: str
    url: str
    published_on: date | None = None
    source_type: Literal['government', 'company', 'news', 'other'] = 'other'
    model_config = ConfigDict(from_attributes=True)

class Development(BaseModel):
    id: str
    title: str
    category: Literal['investment', 'infrastructure', 'scheme', 'policy', 'technology', 'other']
    district: str | None
    sector: str | None = None
    status: Literal['announced', 'mou_signed', 'approved', 'grounded', 'operational', 'delayed', 'cancelled']
    investment_inr_crore: float | None = None
    expected_jobs: int | None = None
    jobs_created: int | None = None
    summary: str
    source: Source | None = None
    is_demo: bool = True
    model_config = ConfigDict(from_attributes=True)

@app.get('/health')
def health():
    return {'status': 'ok', 'service': 'ap-development-intelligence-api'}

@app.get('/health/db')
def database_health(db: Session = Depends(get_db)):
    db.execute(text('SELECT 1'))
    return {'status': 'ok', 'database': 'connected'}

@app.get('/api/v1/developments', response_model=list[Development])
def list_developments(category: str | None = None, district: str | None = None, db: Session = Depends(get_db)):
    stmt = select(DevelopmentRow).order_by(DevelopmentRow.created_at.desc(), DevelopmentRow.id)
    if category:
        stmt = stmt.where(DevelopmentRow.category == category)
    if district:
        stmt = stmt.where(func.lower(DevelopmentRow.district) == district.lower())
    rows = db.scalars(stmt).all()
    real = [row for row in rows if not row.is_demo]
    return real if real else rows

@app.get('/api/v1/dashboard')
def dashboard(db: Session = Depends(get_db)):
    items = db.scalars(select(DevelopmentRow).order_by(DevelopmentRow.created_at.desc(), DevelopmentRow.id)).all()
    live = [item for item in items if not item.is_demo and item.verification_status == 'verified']
    demo_only = bool(items) and not live and any(x.is_demo for x in items)
    visible = live if live else ([x for x in items if not x.is_demo] or items)
    return {
        'as_of': datetime.now(timezone.utc).isoformat(),
        'data_mode': 'demo' if demo_only else 'database',
        'notice': 'Demo records are illustrative, not verified Andhra Pradesh statistics.' if demo_only else 'Only verified records count toward public impact metrics.',
        'metrics': {
            'tracked_records': len(live),
            'mou_signed': sum(x.status == 'mou_signed' for x in live),
            'grounded': sum(x.status == 'grounded' for x in live),
            'operational': sum(x.status == 'operational' for x in live),
            'verified_jobs_created': sum(x.jobs_created or 0 for x in live),
        },
        'recent_developments': [Development.model_validate(x).model_dump(mode='json') for x in visible[:20]],
    }

from .phase3_api import router as phase3_router
from .pdf_batch_v8_api import router as pdf_batch_v8_router
app.include_router(pdf_batch_v8_router)
app.include_router(phase3_router)

from .review_api import router as review_router
app.include_router(review_router)

from .extraction_api import router as extraction_router
app.include_router(extraction_router)

from .llm_api import router as llm_router
app.include_router(llm_router)

from .cross_source_api import router as cross_source_router
app.include_router(cross_source_router)

from .monitor_api import router as monitor_router
app.include_router(monitor_router)

from .discovery_api import router as discovery_router
app.include_router(discovery_router)

from .financial_evidence_api import router as financial_evidence_router
app.include_router(financial_evidence_router)
from .pdf_review_v5_api import router as pdf_review_v5_router
app.include_router(pdf_review_v5_router)

from .pdf_review_v6_api import router as pdf_review_v6_router
app.include_router(pdf_review_v6_router)

from .source_archive_api import router as source_archive_router
app.include_router(source_archive_router)

from .public_updates_api import router as public_updates_router
app.include_router(public_updates_router)

from .public_intelligence_api import router as public_intelligence_router
app.include_router(public_intelligence_router)

from .briefing_v24 import router as briefing_v24_router
app.include_router(briefing_v24_router)

from .ai_briefing_v31_api import router as ai_briefing_v31_router
app.include_router(ai_briefing_v31_router)
from .verified_qa_v33_api import router as verified_qa_v33_router
app.include_router(verified_qa_v33_router)

from .security_v34 import install_security
from .rate_limit import install_rate_limit
install_security(app)
install_rate_limit(app)

app.include_router(unified_feed_router)
app.include_router(publication_moderation_router)

app.include_router(daily_news_router)

from .apdi_overview_api import router as apdi_overview_router
app.include_router(apdi_overview_router)

from .live_intelligence_api import router as live_intelligence_router
app.include_router(live_intelligence_router)

from .tourism_api import router as tourism_router
app.include_router(tourism_router)

from .ap_agents_api import router as ap_agents_router
app.include_router(ap_agents_router)

from .weather_api import router as weather_router
app.include_router(weather_router)

from .sources_catalog_api import router as sources_catalog_router
app.include_router(sources_catalog_router)

from .water_api import router as water_router
app.include_router(water_router)

from .autopilot_api import router as autopilot_router
app.include_router(autopilot_router)
