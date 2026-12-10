"""Run daily collector then prepare a reviewable draft. No publication."""
import argparse,json,sys
from datetime import datetime
from zoneinfo import ZoneInfo
from sqlalchemy import select
from .db import SessionLocal
from .models import DailyBriefing
from .daily_intelligence import run_daily
from .briefing_v24 import content_for_day

def main(argv=None):
    parser=argparse.ArgumentParser()
    parser.add_argument("--no-collect",action="store_true")
    args=parser.parse_args(argv)
    today=datetime.now(ZoneInfo("Asia/Kolkata")).date()
    result={"date":today.isoformat(),"collection":None,"briefing":"not_created"}
    with SessionLocal() as db:
        if not args.no_collect:
            result["collection"]=run_daily(db)
            if result["collection"].get("result")!="complete" or result["collection"].get("summary",{}).get("errors",0):
                print(json.dumps(result,default=str));return 1
        existing=db.scalar(select(DailyBriefing).where(DailyBriefing.report_date==today))
        if existing:
            result["briefing"]="already_exists_"+existing.status
        else:
            content=content_for_day(db,today)
            if not any(s.get("items") for s in content["sections"]):
                result["briefing"]="skipped_no_verified_evidence"
            else:
                db.add(DailyBriefing(report_date=today,status="draft",content_json=json.dumps(content)))
                db.commit()
                result["briefing"]="draft_created"
    print(json.dumps(result,default=str))
    return 0

if __name__=="__main__":sys.exit(main())
