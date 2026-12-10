"""Daily APDI scheduler for the Docker worker."""
import logging
from datetime import datetime, time, timedelta, timezone
from time import sleep
from zoneinfo import ZoneInfo

ZONE = ZoneInfo("Asia/Kolkata")
START = time(8)
RETRY_INTERVAL = timedelta(minutes=15)
MAX_ATTEMPTS = 3


def latest_slot(now):
    local = now.astimezone(ZONE)
    slot = datetime.combine(local.date(), START, ZONE)
    return slot if local >= slot else slot - timedelta(days=1)


def retry_allowed(attempts, now):
    if not attempts:
        return True
    return (len(attempts) < MAX_ATTEMPTS
            and attempts[0]["status"] not in {"complete", "configuration_required", "running"}
            and now - attempts[0]["started_at"] >= RETRY_INTERVAL)


def schedule_status(latest, now=None):
    if latest:
        if latest["status"] == "running":
            now = now or datetime.now(timezone.utc)
            if now - latest["started_at"] > timedelta(hours=3):
                return "run_stale"
        return latest["status"]
    now = now or datetime.now(timezone.utc)
    return "due" if now - latest_slot(now) < timedelta(minutes=5) else "no_run_for_latest_slot"


def main():
    from sqlalchemy.orm import Session
    from .db import engine
    from .intelligence_agents_v53 import run

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    logging.info("APDI pipeline scheduled daily at 08:00 Asia/Kolkata")
    while True:
        try:
            with engine.connect() as connection, Session(bind=connection) as db:
                result = run(db, scheduled_for=latest_slot(datetime.now(timezone.utc)), retry_errors=True, limit=24)
            if result["status"] not in {"not_due", "already_running"}:
                logging.info("Pipeline finished with status %s", result["status"])
        except Exception as exc:
            logging.error("Pipeline execution failed (%s)", type(exc).__name__)
        sleep(30)


if __name__ == "__main__":
    main()
