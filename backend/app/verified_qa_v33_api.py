"""Public extractive Q&A over published verified developments. No open-ended hallucination."""
import re
from fastapi import APIRouter,Depends,HTTPException
from pydantic import BaseModel,Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import get_db
from .models import Development
from .briefing_v24 import source_evidence
router=APIRouter(tags=["verified-qa"])
STOP={"what","which","where","when","about","with","from","have","that","this","there","andhra","pradesh","development","projects","project","show","tell"}
class Question(BaseModel):
    question:str=Field(min_length=5,max_length=400)
    limit:int=Field(default=5,ge=1,le=10)

def tokens(s):
    return set(re.findall(r"[a-z0-9]{3,}",s.lower()))-STOP

def rank(question, rows):
    q=tokens(question)
    result=[]
    for row in rows:
        src=source_evidence(row)
        if not src:continue
        hay=tokens(" ".join([row.title or "",row.summary or "",row.district or "",row.category or "",row.status or ""]))
        score=len(q & hay)
        if score:result.append((score,row,src))
    return sorted(result,key=lambda x:(-x[0],str(x[1].id)))

@router.post("/api/v1/public/ask-verified")
def ask_verified(payload:Question,db:Session=Depends(get_db)):
    rows=db.scalars(select(Development).where(
        Development.is_demo.is_(False),Development.verification_status=="verified"
    ).order_by(Development.created_at.desc()).limit(500)).all()
    matches=rank(payload.question,rows)[:payload.limit]
    items=[{"id":r.id,"title":r.title,"summary":r.summary,"district":r.district,
            "stage":r.status,"category":r.category,"source":src} for _,r,src in matches]
    return {"question":payload.question,"answer":(
        "Found "+str(len(items))+" matching verified, source-linked record(s). "
        "These excerpts are not proof of current implementation status." if items else
        "No matching verified, source-linked records are available. I cannot substantiate an answer."
    ),"items":items,"mode":"verified-extractive","notice":"Results are keyword-ranked, not a comprehensive or generative answer."}
