# Explicit allowlist: ingestion never crawls arbitrary links.
SOURCES = [
    {"key": "apiic-home", "name": "Andhra Pradesh Industrial Infrastructure Corporation", "url": "https://apiic.in/", "kind": "government", "scope": "industrial infrastructure", "district": None},
    {"key": "prakasam-invest", "name": "Prakasam District Investment Portal", "url": "https://prakasam.ap.gov.in/invest-in-prakasam/", "kind": "government", "scope": "investment projects", "district": "Prakasam"},
    {"key": "ap-gov", "name": "Andhra Pradesh State Portal", "url": "https://ap.gov.in/", "kind": "government", "scope": "state announcements and governance", "district": None},
    {"key": "ap-tourism", "name": "Andhra Pradesh Tourism Development Corporation (APTDC)", "url": "https://tourism.ap.gov.in/home", "kind": "government", "scope": "tourism circuits and heritage", "district": None},
    {"key": "ap-water", "name": "AP Water Resources Information & Management System (APWRIMS)", "url": "https://apwrims.ap.gov.in/", "kind": "government", "scope": "reservoirs, basins and irrigation", "district": None},
    {"key": "pib-ap", "name": "Press Information Bureau (Vijayawada / AP)", "url": "https://www.pib.gov.in/index.aspx?reg=48&lang=2", "kind": "government", "scope": "official government press releases", "district": None},
    {"key": "apcrda-home", "name": "Andhra Pradesh Capital Region Development Authority (APCRDA)", "url": "https://crda.ap.gov.in/apcrdav2/views/home.aspx", "kind": "government", "scope": "Amaravati capital masterplan, tenders and LPS zones", "district": "Guntur"},
]
