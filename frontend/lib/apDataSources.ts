export type SourceTrustTier =
  | 'Live API'
  | 'Verified Allowlist'
  | 'Official Portal'
  | 'Statutory Dataset'
  | 'Curated & Illustrative';

export interface DataSourceRecord {
  key: string;
  name: string;
  url: string;
  category: 'Government Portal' | 'Live Telemetry' | 'GIS & Satellite' | 'News & Publications' | 'Electoral & Macro' | 'Water & Energy';
  trustTier: SourceTrustTier;
  status: 'Active' | 'Opt-In Pipeline' | 'Standalone Curated';
  cadence: string;
  whatItProvides: string;
  howShownInUI: string;
  screens: Array<{ label: string; href: string }>;
}

export const AP_DATA_SOURCES: DataSourceRecord[] = [
  {
    key: 'apiic-home',
    name: 'Andhra Pradesh Industrial Infrastructure Corporation (APIIC)',
    url: 'https://apiic.in/',
    category: 'Government Portal',
    trustTier: 'Verified Allowlist',
    status: 'Active',
    cadence: 'Daily SSRF-guarded ingestion allowlist',
    whatItProvides: 'Industrial parks, SEZs, VCIC/CBIC node allocations, and land-bank updates.',
    howShownInUI: 'Merged into Backend Source Library, Review Workflow drafts, and Economy Industrial Corridors.',
    screens: [
      { label: 'Source Library', href: '/reports' },
      { label: 'Economy & Corridors', href: '/economy' },
    ],
  },
  {
    key: 'prakasam-invest',
    name: 'Prakasam District Investment Portal',
    url: 'https://prakasam.ap.gov.in/invest-in-prakasam/',
    category: 'Government Portal',
    trustTier: 'Verified Allowlist',
    status: 'Active',
    cadence: 'Daily ingestion allowlist',
    whatItProvides: 'District-level investment circulars, MSME zones, and Donakonda/Ramayapatnam corridor briefs.',
    howShownInUI: 'Linked inside Source Library & Prakasam District Dossier.',
    screens: [
      { label: '28 Districts', href: '/districts?district=Prakasam' },
      { label: 'Source Library', href: '/reports' },
    ],
  },
  {
    key: 'aptdc-tourism',
    name: 'AP Tourism Development Corporation (APTDC)',
    url: 'https://tourism.ap.gov.in/home',
    category: 'Government Portal',
    trustTier: 'Official Portal',
    status: 'Active',
    cadence: 'Curated destinations + official external booking deep links',
    whatItProvides: 'Haritha resorts, Araku/Borra, Tirumala, Gandikota, Konaseema, Lepakshi circuits & festival calendar.',
    howShownInUI: 'Displayed as interactive destination cards, festival timeline, 3-day AI Trip Concierge & sidebar official portal card.',
    screens: [
      { label: 'AP Tourism', href: '/tourism' },
      { label: 'AI Agents Studio', href: '/ai-agents' },
    ],
  },
  {
    key: 'apcrda-home',
    name: 'Andhra Pradesh Capital Region Development Authority (APCRDA)',
    url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    category: 'Government Portal',
    trustTier: 'Verified Allowlist',
    status: 'Active',
    cadence: 'Daily 08:00 IST GitHub Actions crawler + live Amaravati tracker',
    whatItProvides: 'Amaravati capital works, Foster + Partners Government Complex updates, LPS Zones 1–12A, Happy Nest & tenders.',
    howShownInUI: 'Powers Amaravati Capital Hub (/amaravati), Masterplan Map & Live Portal Links.',
    screens: [
      { label: 'Amaravati Capital Hub', href: '/amaravati' },
      { label: 'Projects Space', href: '/projects' },
    ],
  },
  {
    key: 'ap-gov-optin',
    name: 'AP State Portal & PIB Vijayawada Official Releases',
    url: 'https://ap.gov.in/',
    category: 'Government Portal',
    trustTier: 'Official Portal',
    status: 'Active',
    cadence: 'Daily 08:00 IST crawler (source_registry.py) + AP Industries opt-in',
    whatItProvides: 'Cabinet releases, Government Orders (GOs), MoU announcements (Google AI Hub, Quantum Valley, Green Hydrogen, Amaravati Railway).',
    howShownInUI: 'Highlighted in Amaravati Tracker, Investments, GO/PDF Extractor, and Future AP 2047.',
    screens: [
      { label: 'Amaravati Tracker', href: '/amaravati' },
      { label: 'GO Extractor', href: '/ai-agents' },
      { label: 'Future AP 2047', href: '/future-ap' },
    ],
  },
  {
    key: 'open-meteo',
    name: 'Open-Meteo Weather Forecast & Air Quality API',
    url: 'https://api.open-meteo.com/',
    category: 'Live Telemetry',
    trustTier: 'Live API',
    status: 'Active',
    cadence: 'Live 10-min TTL cache + 24h hourly curve + PostgreSQL WeatherSnapshot table',
    whatItProvides: 'Real-time temperature, humidity, wind gusts, rain probability, US AQI, PM2.5/PM10 for all 28 AP district HQs.',
    howShownInUI: 'Shown via Live Topbar Weather Pill, 28-district Radar Plot & 24h sparklines on /weather, and live column heights on /horizon-3d.',
    screens: [
      { label: 'Weather Radar', href: '/weather' },
      { label: '3D Skyline', href: '/horizon-3d' },
      { label: '28 Districts', href: '/districts' },
    ],
  },
  {
    key: 'esri-satellite',
    name: 'Esri World Imagery & 28-District GeoJSON Polygons',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
    category: 'GIS & Satellite',
    trustTier: 'Live API',
    status: 'Active',
    cadence: 'Live Web Mercator raster tiles + verified 28-district boundary file',
    whatItProvides: 'True optical satellite imagery aligned with all 28 AP districts (including Markapuram & Polavaram) plus 7 Airports & 8 Seaports pins.',
    howShownInUI: 'Rendered on the interactive /ap-map GIS view, homepage Satellite Atlas, and District Dossier mini-maps.',
    screens: [
      { label: 'Satellite Map', href: '/ap-map' },
      { label: 'AP Portal & Atlas', href: '/' },
    ],
  },
  {
    key: 'google-news-rss',
    name: 'Publisher Headlines via Google News RSS (AP Filter)',
    url: 'https://news.google.com/rss',
    category: 'News & Publications',
    trustTier: 'Live API',
    status: 'Active',
    cadence: 'Live 15-min revalidation + AI News Digest classifier',
    whatItProvides: 'Deduplicated publisher articles filtered by 28 AP district names, ports, Amaravati, MoUs, schemes, and summits.',
    howShownInUI: 'Displayed with original publisher attribution and clickable external links in Live Pulse Ticker, /news, /investments & Daily Briefing.',
    screens: [
      { label: 'Latest News Pulse', href: '/news' },
      { label: 'Investments', href: '/investments' },
      { label: 'Daily Briefing', href: '/briefing-history' },
    ],
  },
  {
    key: 'eci-ceo-ap',
    name: 'Election Commission of India / CEO Andhra Pradesh',
    url: 'https://ceoandhra.nic.in/',
    category: 'Electoral & Macro',
    trustTier: 'Statutory Dataset',
    status: 'Active',
    cadence: 'Verified 2024 General & Assembly Mandate + Delimitation map',
    whatItProvides: 'Complete 25 Lok Sabha & 175 Assembly constituencies, reservation status (GEN/SC/ST), winning parties (TDP/JSP/BJP/YSRCP), and district rollups.',
    howShownInUI: 'Interactive searchable tables, coalition breakdown charts & district filterable seat lists on /constituencies and /ap-map.',
    screens: [
      { label: 'Constituencies', href: '/constituencies' },
      { label: 'Compare Districts', href: '/compare' },
    ],
  },
  {
    key: 'ap-water-grid',
    name: 'APWRIMS, CWC & Polavaram Project Authority (Water Grid)',
    url: 'https://apwrims.ap.gov.in/',
    category: 'Water & Energy',
    trustTier: 'Official Portal',
    status: 'Active',
    cadence: 'Statutory dam specs + live Open-Meteo catchment rainfall',
    whatItProvides: 'TMC capacity, ayacut acres & hydro MW specs for Polavaram, Dowleswaram, Prakasam Barrage, Srisailam, Nagarjuna Sagar, Veligonda & HNSS, plus direct portal links (apwrims.ap.gov.in, cwc.gov.in, ppa.gov.in).',
    howShownInUI: 'Interactive basin cards pairing statutory specs + live catchment rain probability/mm with clearly tagged Monsoon Inflow simulation sliders.',
    screens: [
      { label: 'Water Grid', href: '/water-grid' },
      { label: 'Economy & Corridors', href: '/economy' },
    ],
  },
  {
    key: 'apdi-encyclopedia-sim',
    name: 'APDI Historical Atlas, Schemes & 2047 Macro Simulator',
    url: 'https://www.ap.gov.in/',
    category: 'Electoral & Macro',
    trustTier: 'Curated & Illustrative',
    status: 'Standalone Curated',
    cadence: 'Editorial knowledge base + client-side scenario math',
    whatItProvides: 'Satavahana-to-2047 timeline, 28 district histories, GI tags, citizen welfare scheme eligibility rules, and Swarna Andhra $2.4T curve modeling.',
    howShownInUI: 'Interactive timeline scrubber, Scheme Eligibility Wizard, 6-axis Readiness Radar & 2047 What-If sliders (explicitly tagged Illustrative).',
    screens: [
      { label: 'AP Encyclopedia', href: '/encyclopedia' },
      { label: 'AI Impact Lab', href: '/ai-lab' },
      { label: 'Schemes Wizard', href: '/schemes' },
    ],
  },
];

export const DATA_PIPELINE_STAGES = [
  {
    step: '01 · Upstream Collection',
    title: 'Allowlisted Govt Portals & Live APIs',
    detail: 'Official HTTPS portals (source_registry.py with SSRF check_host guard), Open-Meteo telemetry, Esri satellite tiles, and AP-filtered RSS feeds.',
  },
  {
    step: '02 · Verification & AI Triage',
    title: 'PostgreSQL Snapshots & Evidence Quotes',
    detail: 'Backend pipeline archives immutable content hashes, extracts candidate MoU/capex claims with quote provenance, and records WeatherSnapshot rows.',
  },
  {
    step: '03 · Clear Trust Labelling',
    title: 'No Fake Live Numbers',
    detail: 'Every UI module shows whether its metric is Live API, Verified Allowlist, Statutory Dataset, Official Portal, or Illustrative Simulation.',
  },
  {
    step: '04 · District-Scoped Rendering',
    title: 'Global 28-District Synchronisation',
    detail: 'Selecting any of the 28 districts dynamically filters KPIs, radar plots, 3D towers, seats, reservoirs, weather pills, and AI Council prompts.',
  },
] as const;
