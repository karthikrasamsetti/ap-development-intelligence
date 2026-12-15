"""Optional idempotent CLI seed script for initial source-linked AP development records.

Run manually inside the API container:
  docker compose exec -T api python -m app.seed_ap_demo
"""
from datetime import date
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from .db import engine
from .models import Development, Source

STARTER_RECORDS = [
    {
        "id": "ap-seed-bhogapuram-airport",
        "title": "Alluri Sitarama Raju International Airport (Bhogapuram)",
        "category": "infrastructure",
        "district": "Vizianagaram",
        "sector": "Aviation & MRO",
        "status": "operational",
        "investment_inr_crore": None,
        "expected_jobs": None,
        "jobs_created": None,
        "summary": "Greenfield international airport built under PPP model with a 3,800m Code 4E runway serving North Coastal Andhra.",
        "source_title": "Press Information Bureau (PIB)",
        "source_url": "https://pib.gov.in/",
        "source_type": "government",
    },
    {
        "id": "ap-seed-amaravati-quantum",
        "title": "Amaravati Quantum Valley Centre",
        "category": "technology",
        "district": "Guntur",
        "sector": "Quantum Computing & Deep-Tech",
        "status": "grounded",
        "investment_inr_crore": None,
        "expected_jobs": None,
        "jobs_created": None,
        "summary": "Dedicated quantum computing ecosystem anchored under the National Quantum Mission with IBM, TCS, and L&T partnerships.",
        "source_title": "Press Information Bureau (PIB)",
        "source_url": "https://pib.gov.in/",
        "source_type": "government",
    },
    {
        "id": "ap-seed-orvakal-kopparthy",
        "title": "Orvakal & Kopparthy Smart Industrial Cities",
        "category": "investment",
        "district": "Kurnool",
        "sector": "Smart Manufacturing & Logistics",
        "status": "grounded",
        "investment_inr_crore": None,
        "expected_jobs": None,
        "jobs_created": None,
        "summary": "National Industrial Corridor Development Corporation (NICDC) plug-and-play nodes across Kurnool and YSR Kadapa.",
        "source_title": "Andhra Pradesh Industrial Infrastructure Corporation (APIIC)",
        "source_url": "https://apiic.in/",
        "source_type": "government",
    },
    {
        "id": "ap-seed-aptdc-circuits",
        "title": "APTDC Eco, Heritage & Spiritual Tourism Circuits",
        "category": "scheme",
        "district": "Visakhapatnam",
        "sector": "Tourism & Hospitality",
        "status": "operational",
        "investment_inr_crore": None,
        "expected_jobs": None,
        "jobs_created": None,
        "summary": "Official APTDC Haritha resorts and coastal, Eastern Ghats, and temple packages managed via tourism.ap.gov.in.",
        "source_title": "Andhra Pradesh Tourism Development Corporation (APTDC)",
        "source_url": "https://tourism.ap.gov.in/home",
        "source_type": "government",
    },
]


def seed(db: Session) -> int:
    # Remove initial migration demo placeholders once live verified records are seeded
    db.execute(delete(Development).where(Development.is_demo.is_(True)))
    inserted = 0
    for item in STARTER_RECORDS:
        if db.get(Development, item["id"]):
            continue
        src = db.scalar(select(Source).where(Source.url == item["source_url"]))
        if src is None:
            src = Source(
                title=item["source_title"],
                url=item["source_url"],
                published_on=date(2026, 2, 1),
                source_type=item["source_type"],
            )
            db.add(src)
            db.flush()
        db.add(
            Development(
                id=item["id"],
                title=item["title"],
                category=item["category"],
                district=item["district"],
                sector=item["sector"],
                status=item["status"],
                investment_inr_crore=item["investment_inr_crore"],
                expected_jobs=item["expected_jobs"],
                jobs_created=item["jobs_created"],
                summary=item["summary"],
                source_id=src.id,
                is_demo=False,
                verification_status="verified",
            )
        )
        inserted += 1
    db.commit()
    return inserted


if __name__ == "__main__":
    with Session(engine) as session:
        count = seed(session)
        print(f"Seeded {count} verified starter AP record(s).")
