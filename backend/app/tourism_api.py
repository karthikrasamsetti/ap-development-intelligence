"""Official Andhra Pradesh Tourism (APTDC) read-only intelligence endpoints."""
from fastapi import APIRouter, Query

router = APIRouter(prefix="/api/v1/public/tourism", tags=["tourism"])

APTDC_HOME_URL = "https://tourism.ap.gov.in/home"

DESTINATIONS = [
    {
        "id": "tirumala-tirupati",
        "name": "Tirumala & Tirupati",
        "district": "Tirupati",
        "region": "Rayalaseema",
        "category": "spiritual",
        "best_season": "September - March",
        "haritha_stay": "Haritha Srinivasa / Tirupati APTDC",
        "highlights": ["Sri Venkateswara Temple", "Chandragiri Fort", "Silathoranam"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "araku-borra",
        "name": "Araku Valley & Borra Caves",
        "district": "Alluri Sitharama Raju",
        "region": "Uttarandhra",
        "category": "eco",
        "best_season": "October - March",
        "haritha_stay": "Haritha Mayuri & Valley Resort, Araku",
        "highlights": ["Vistadome Train", "Borra Limestone Caves", "Tribal Coffee Museum"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "visakhapatnam-coast",
        "name": "Visakhapatnam Coast & Kailasagiri",
        "district": "Visakhapatnam",
        "region": "Uttarandhra",
        "category": "beach",
        "best_season": "October - March",
        "haritha_stay": "Haritha Beach Resort, Rushikonda",
        "highlights": ["Rushikonda Blue Flag Beach", "INS Kurusura Submarine Museum", "Kailasagiri"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "gandikota-belum",
        "name": "Gandikota Gorge & Belum Caves",
        "district": "YSR Kadapa",
        "region": "Rayalaseema",
        "category": "adventure",
        "best_season": "November - February",
        "haritha_stay": "Haritha Resort Gandikota & Haritha Belum Caves",
        "highlights": ["Pennar Gorge", "Gandikota Fort", "Belum Natural Caves"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "konaseema-papikondalu",
        "name": "Konaseema Backwaters & Papikondalu",
        "district": "Dr. B.R. Ambedkar Konaseema",
        "region": "Godavari Delta",
        "category": "eco",
        "best_season": "October - February",
        "haritha_stay": "Haritha Coconut Country Resort, Dindi",
        "highlights": ["Dindi Backwaters", "Papikondalu Boat Cruise", "Antarvedi"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "lepakshi-heritage",
        "name": "Lepakshi Veerabhadra Temple",
        "district": "Sri Sathya Sai",
        "region": "Rayalaseema",
        "category": "heritage",
        "best_season": "October - March",
        "haritha_stay": "Haritha Hotel, Lepakshi",
        "highlights": ["Hanging Pillar", "Monolithic Nandi", "Vijayanagara Murals"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "srisailam-nallamala",
        "name": "Srisailam & Nallamala Reserve",
        "district": "Nandyal",
        "region": "Rayalaseema",
        "category": "spiritual",
        "best_season": "October - March",
        "haritha_stay": "Haritha Srisailam Project Hotel",
        "highlights": ["Mallikarjuna Jyotirlinga", "Patalganga Ropeway", "Tiger Reserve"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "amaravati-undavalli",
        "name": "Amaravati Buddhist Trail & Undavalli",
        "district": "Palnadu",
        "region": "Coastal Andhra",
        "category": "heritage",
        "best_season": "October - March",
        "haritha_stay": "Haritha Berm Park & Bhavani Island, Vijayawada",
        "highlights": ["Amaravati Mahachaitya", "Undavalli Caves", "Bhavani Island"],
        "official_url": APTDC_HOME_URL,
    },
]

CIRCUITS = [
    {
        "id": "cir-vizag-araku",
        "title": "Eastern Ghats & Bay Trail: Vizag - Araku - Lambasingi",
        "duration": "3 Days / 2 Nights",
        "category": "eco",
        "route": ["Visakhapatnam", "Borra Caves", "Araku Valley", "Lambasingi"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "cir-pancharamalu",
        "title": "Pancharamalu & Godavari Delta Sacred Circuit",
        "duration": "2 Days / 1 Night",
        "category": "spiritual",
        "route": ["Amaravati", "Bhimavaram", "Palakollu", "Draksharama", "Samarlakota"],
        "official_url": APTDC_HOME_URL,
    },
    {
        "id": "cir-rayalaseema-canyon",
        "title": "Rayalaseema Stone & Gorge Expedition",
        "duration": "3 Days / 2 Nights",
        "category": "adventure",
        "route": ["Lepakshi", "Gandikota", "Belum Caves", "Srisailam"],
        "official_url": APTDC_HOME_URL,
    },
]


@router.get("")
def list_tourism(
    category: str | None = Query(default=None, max_length=40),
    district: str | None = Query(default=None, max_length=100),
    q: str | None = Query(default=None, max_length=120),
):
    items = DESTINATIONS
    if category and category != "all":
        items = [d for d in items if d["category"] == category.lower()]
    if district:
        items = [d for d in items if district.lower() in d["district"].lower()]
    if q:
        ql = q.lower()
        items = [
            d
            for d in items
            if ql in " ".join([d["name"], d["district"], d["region"], *d["highlights"]]).lower()
        ]
    return {
        "portal_url": APTDC_HOME_URL,
        "count": len(items),
        "destinations": items,
        "circuits": CIRCUITS,
        "notice": "Curated APTDC destination and circuit reference linked to https://tourism.ap.gov.in/home.",
    }
