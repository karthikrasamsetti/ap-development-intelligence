"""Admin-only AI draft; stored separately from deterministic briefing and never auto-published."""
import json
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import get_db
from .models import DailyBriefing
from .briefing_v24 import require_admin
from .grounded_ai_v31 import make_narrative

router=APIRouter(tags=["ai-editorial"])

@router.post("/api/v1/admin/briefings/{report_date}/ai-draft",dependencies=[Depends(require_admin)])
def ai_draft(report_date:date,db:Session=Depends(get_db)):
    row=db.scalar(select(DailyBriefing).where(DailyBriefing.report_date==report_date))
    if row is None: raise HTTPException(404,"Generate an evidence-backed briefing first")
    if row.status!="draft": raise HTTPException(409,"Cannot modify published report")
    content=json.loads(row.content_json)
    try: narrative=make_narrative(content)
    except (RuntimeError,ValueError) as exc:raise HTTPException(422,str(exc))
    except Exception:raise HTTPException(502,"AI provider unavailable")
    content["ai_editorial_draft"]=narrative
    row.content_json=json.dumps(content,ensure_ascii=False)
    db.commit()
    return {"report_date":report_date.isoformat(),"status":"draft","ai_editorial_draft":narrative}
