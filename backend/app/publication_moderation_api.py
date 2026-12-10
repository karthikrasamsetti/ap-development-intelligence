"""Explicit human release / withdrawal of unverified public reports."""
from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from .db import get_db
from .models import ReviewCandidate
from .review_api import admin_auth
from .cross_source_api import record_audit

router = APIRouter(prefix='/api/v1/admin', tags=['publication-moderation'])
class ReleaseDecision(BaseModel):
    confirm_source_reviewed: bool
    confirm_title_and_claims_reviewed: bool
    reviewer_note: str = Field(min_length=15, max_length=2000)

@router.post('/candidates/{candidate_id}/release-unverified', dependencies=[Depends(admin_auth)])
def release_unverified(candidate_id:int, decision:ReleaseDecision, db:Session=Depends(get_db), x_admin_token:str|None=Header(default=None)):
    row=db.get(ReviewCandidate,candidate_id)
    if not row:raise HTTPException(404,'Candidate not found')
    if row.review_status!='draft' or row.published_development_id:raise HTTPException(409,'Only unpublished drafts can be released')
    if not (decision.confirm_source_reviewed and decision.confirm_title_and_claims_reviewed):raise HTTPException(422,'Explicit source and claim review required')
    snap=row.snapshot
    if not snap or not snap.url.startswith('https://'):raise HTTPException(422,'HTTPS original source required')
    if not row.title or len(row.title.strip())<8 or not row.summary or len(row.summary.strip())<20:raise HTTPException(422,'Clean title and summary required')
    if row.category=='other':raise HTTPException(422,'Specific category required')
    if row.title.strip()==snap.title.strip():raise HTTPException(422,'Replace scraped source-page title with a report-specific title')
    if not row.evidence_quote or len(row.evidence_quote.strip())<15 or row.evidence_quote.strip().casefold() not in snap.body_text.casefold():raise HTTPException(422,'Exact supporting quotation required')
    record_audit(db,row.id,'released_unverified',x_admin_token,before={'review_status':row.review_status},after={'review_status':'public_unverified','note':decision.reviewer_note})
    row.review_status='public_unverified';db.commit()
    return {'id':row.id,'result':'public_unverified','notice':'Report visible publicly as reviewed but unverified; figures withheld'}

@router.post('/candidates/{candidate_id}/withdraw-unverified', dependencies=[Depends(admin_auth)])
def withdraw_unverified(candidate_id:int, decision:ReleaseDecision, db:Session=Depends(get_db), x_admin_token:str|None=Header(default=None)):
    row=db.get(ReviewCandidate,candidate_id)
    if not row:raise HTTPException(404,'Candidate not found')
    if row.review_status!='public_unverified':raise HTTPException(409,'Only released unverified reports can be withdrawn')
    record_audit(db,row.id,'withdrawn_unverified',x_admin_token,before={'review_status':row.review_status},after={'review_status':'draft','note':decision.reviewer_note})
    row.review_status='draft';db.commit()
    return {'id':row.id,'result':'withdrawn'}
