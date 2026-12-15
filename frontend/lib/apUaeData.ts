export interface UAEEmirateProfile {
  id: string;
  name: string;
  arabicName: string;
  capital: string;
  lat: number;
  lon: number;
  populationLabel: string;
  areaKm2: number;
  apTwinDistrict: string;
  twinRationale: string;
  vision2031Focus: string;
  majorPortOrHub: string;
  cleanEnergyMw: string;
  keyDrivers: string[];
}

export interface APUAECorridorItem {
  id: string;
  pillar: 'Maritime & Ports' | 'Clean Energy & Green H2' | 'Aviation & Diaspora' | 'Urban & Sovereign AI' | 'Agri & Cold-Chain';
  title: string;
  apNode: string;
  uaeNode: string;
  apDistricts: string[];
  metricBadge: string;
  summary: string;
  opportunityNote: string;
}

export interface APUAEBenchmarkRow {
  metric: string;
  andhraPradesh: string;
  uae: string;
  sharedLesson: string;
}

export const UAE_EMIRATES: UAEEmirateProfile[] = [
  {
    id: 'abu-dhabi',
    name: 'Abu Dhabi',
    arabicName: 'أبو ظبي',
    capital: 'Abu Dhabi City',
    lat: 24.4539,
    lon: 54.3773,
    populationLabel: '3.78M',
    areaKm2: 67340,
    apTwinDistrict: 'Guntur',
    twinRationale: 'Planned greenfield capital architecture (Amaravati Seed Capital ↔ Masdar City & Al Maryah Financial Core).',
    vision2031Focus: 'Masdar Clean Energy, Khalifa Port (KIZAD), ADNOC Hydrogen & G42 Sovereign AI',
    majorPortOrHub: 'Khalifa Port & Abu Dhabi Intl (AUH)',
    cleanEnergyMw: '5,600+ MW Solar (Al Dhafra & Noor)',
    keyDrivers: ['Sovereign Capital & Infra', 'Masdar Green Hydrogen', 'Autonomous Mobility'],
  },
  {
    id: 'dubai',
    name: 'Dubai',
    arabicName: 'دبي',
    capital: 'Dubai',
    lat: 25.2048,
    lon: 55.2708,
    populationLabel: '3.65M',
    areaKm2: 4114,
    apTwinDistrict: 'Visakhapatnam',
    twinRationale: 'Deep-sea maritime transshipment + coastal tech & AI compute hub (Vizag ↔ Jebel Ali & Dubai Internet City).',
    vision2031Focus: 'Dubai D33 Agenda: Doubling trade corridors, fintech, aviation & AI economy',
    majorPortOrHub: 'Jebel Ali Port (DP World) & DXB',
    cleanEnergyMw: '5,000 MW MBR Solar Park Target',
    keyDrivers: ['Global Port Logistics', 'Tourism & Hospitality', 'Fintech & AI Services'],
  },
  {
    id: 'sharjah',
    name: 'Sharjah',
    arabicName: 'الشارقة',
    capital: 'Sharjah City',
    lat: 25.3463,
    lon: 55.4209,
    populationLabel: '1.80M',
    areaKm2: 2590,
    apTwinDistrict: 'Tirupati',
    twinRationale: 'Knowledge campuses, heritage/cultural capital + direct GCC pilgrimage & electronics corridor.',
    vision2031Focus: 'SRTIP Innovation Park, cultural heritage preservation & manufacturing SMEs',
    majorPortOrHub: 'Port Khalid & Khorfakkan + SHJ Airport',
    cleanEnergyMw: 'Bee’ah Waste-to-Energy',
    keyDrivers: ['University & Research Hub', 'Cultural Heritage', 'East-Coast Khorfakkan Transshipment'],
  },
  {
    id: 'ajman',
    name: 'Ajman',
    arabicName: 'عجمان',
    capital: 'Ajman',
    lat: 25.4052,
    lon: 55.5136,
    populationLabel: '0.54M',
    areaKm2: 259,
    apTwinDistrict: 'NTR',
    twinRationale: 'Compact high-density MSME trade cluster anchored around river/coastal urban services.',
    vision2031Focus: 'Compact zero-bureaucracy MSME zones, free-zone maritime trade & textiles',
    majorPortOrHub: 'Ajman Port & Free Zone',
    cleanEnergyMw: 'District Solar Rooftops',
    keyDrivers: ['SME Manufacturing', 'Compact Urban Mobility', 'Textiles & Maritime Services'],
  },
  {
    id: 'umm-al-quwain',
    name: 'Umm Al Quwain',
    arabicName: 'أم القيوين',
    capital: 'Umm Al Quwain',
    lat: 25.5647,
    lon: 55.5552,
    populationLabel: '0.09M',
    areaKm2: 720,
    apTwinDistrict: 'Dr. B.R. Ambedkar Konaseema',
    twinRationale: 'Coastal mangrove ecology, marine aquaculture food security & eco-lagoon preservation.',
    vision2031Focus: 'Sustainable Blue Economy strategy, mangrove ecotourism & coastal aquaculture',
    majorPortOrHub: 'Ahmed Bin Rashid Port',
    cleanEnergyMw: 'Desalination + Coastal Solar',
    keyDrivers: ['Blue Economy', 'Mangrove Eco-Tourism', 'Sustainable Marine Food'],
  },
  {
    id: 'ras-al-khaimah',
    name: 'Ras Al Khaimah',
    arabicName: 'رأس الخيمة',
    capital: 'Ras Al Khaimah',
    lat: 25.7895,
    lon: 55.9432,
    populationLabel: '0.41M',
    areaKm2: 2486,
    apTwinDistrict: 'Anakapalli',
    twinRationale: 'Cement/ceramics industrial parks, mountain-to-coast tourism & green port diversification.',
    vision2031Focus: 'RAK Energy Efficiency 2040, Jebel Jais eco-adventure & RAKEZ industrial parks',
    majorPortOrHub: 'Saqr Port (Bulk) & RAK Airport',
    cleanEnergyMw: '1,200 MW Barjeel Clean Grid Plan',
    keyDrivers: ['Industrial Materials & Pharma', 'Mountain & Coastal Tourism', 'Bulk Port Exports'],
  },
  {
    id: 'fujairah',
    name: 'Fujairah',
    arabicName: 'الفجيرة',
    capital: 'Fujairah',
    lat: 25.1288,
    lon: 56.3265,
    populationLabel: '0.32M',
    areaKm2: 1450,
    apTwinDistrict: 'Kakinada',
    twinRationale: 'Strategic energy & bunkering coastline facing open ocean outside narrow chokepoints.',
    vision2031Focus: 'Global bunkering, strategic oil/clean fuel reserves & desalination infrastructure',
    majorPortOrHub: 'Port of Fujairah (Indian Ocean)',
    cleanEnergyMw: 'Clean Ammonia & Desalination Hub',
    keyDrivers: ['Energy Bunkering & Storage', 'Marine Logistics', 'Quarrying & Aggregates'],
  },
];

export const AP_UAE_CORRIDORS: APUAECorridorItem[] = [
  {
    id: 'uae-ports',
    pillar: 'Maritime & Ports',
    title: 'Bay of Bengal ↔ Arabian Gulf Maritime Chain',
    apNode: 'Visakhapatnam, Kakinada & Krishnapatnam',
    uaeNode: 'Jebel Ali (Dubai) & Khalifa Port (Abu Dhabi)',
    apDistricts: ['Visakhapatnam', 'Kakinada', 'Tirupati', 'Sri Potti Sriramulu Nellore', 'Krishna'],
    metricBadge: '6–8 Days Direct Sea Transit',
    summary: 'Containerized coastal feeders link Andhra Pradesh engineering, ceramics, rice, and pharma exports with UAE re-export hubs serving MENA and East Africa.',
    opportunityNote: 'Integrate Ramayapatnam, Machilipatnam & Mulapeta port ICD rail spurs with CEPA India–UAE tariff corridors.',
  },
  {
    id: 'uae-hydrogen',
    pillar: 'Clean Energy & Green H2',
    title: 'Masdar / TAQA ↔ AP Green Hydrogen Valley',
    apNode: 'NTPC Pudimadaka & Kakinada Energy Zone',
    uaeNode: 'Masdar City & Ruwais Green Ammonia Hub',
    apDistricts: ['Anakapalli', 'Kakinada', 'Anantapur', 'Kurnool', 'Nandyal'],
    metricBadge: '48.8 GW Clean AP Ambition',
    summary: 'Both ecosystems pair utility-scale solar/pumped-hydro storage with green electrolyzers to export green ammonia and supply gigawatt AI data centers.',
    opportunityNote: 'Bilateral green-molecule certification & Rayalaseema pumped-hydro co-investment.',
  },
  {
    id: 'uae-diaspora',
    pillar: 'Aviation & Diaspora',
    title: 'Telugu NRI Talent, Air Links & Remittances Corridor',
    apNode: 'Vijayawada (VGA), Vizag (VTZ) & Tirupati (TIR)',
    uaeNode: 'Dubai (DXB), Abu Dhabi (AUH) & Sharjah (SHJ)',
    apDistricts: ['YSR Kadapa', 'Annamayya', 'Chittoor', 'East Godavari', 'West Godavari', 'NTR', 'Visakhapatnam'],
    metricBadge: '3 AP Gateways ↔ Gulf',
    summary: 'Hundreds of thousands of Andhra Pradesh engineers, nurses, hospitality staff, and entrepreneurs across the Emirates connect home districts via Bhogapuram, Gannavaram, and Renigunta aviation upgrades.',
    opportunityNote: 'NRI APDI digital skill verification & single-window NRI land/enterprise escort desk.',
  },
  {
    id: 'uae-ai-urban',
    pillar: 'Urban & Sovereign AI',
    title: 'Amaravati Blue-Green Capital ↔ Abu Dhabi Urban Tech',
    apNode: 'Amaravati Seed Capital & Vizag $15B AI Hub',
    uaeNode: 'Masdar City, Abu Dhabi Digital Gov & Dubai D33',
    apDistricts: ['Guntur', 'NTR', 'Visakhapatnam', 'Vizianagaram'],
    metricBadge: 'Smart Mobility & Subsea AI',
    summary: 'Amaravati can benchmark Abu Dhabi’s district cooling, smart utility corridors, and digital citizen portals alongside Visakhapatnam’s subsea cable AI compute gateway.',
    opportunityNote: 'Shared Indo-UAE subsea fiber resilience + sustainable heat-island urban zoning.',
  },
  {
    id: 'uae-agri',
    pillar: 'Agri & Cold-Chain',
    title: 'India–UAE Food Security Corridor & Aquaculture',
    apNode: 'West Godavari Aqua, Guntur Chilli & Chittoor Pulp',
    uaeNode: 'DP World / Lulu Food Logistics Parks (Dubai)',
    apDistricts: ['West Godavari', 'Eluru', 'Guntur', 'Chittoor', 'Alluri Sitharama Raju'],
    metricBadge: '#1 Indian Aquaculture Hub',
    summary: 'UAE food security corridors source high-value processed mango, Basmati/non-Basmati rice, Guntur spices, Araku coffee, and certified shrimp directly from AP cold-chains.',
    opportunityNote: 'Port-adjacent cold-storage irradiation packs cutting AP post-harvest spoilage.',
  },
];

export const AP_UAE_BENCHMARKS: APUAEBenchmarkRow[] = [
  {
    metric: 'Flagship Long-Term Vision',
    andhraPradesh: 'Swarna Andhra @ 2047 ($2.4T GSDP Target)',
    uae: 'We the UAE 2031 & Centennial 2071',
    sharedLesson: 'Multi-decade KPI dashboards tied directly to port, energy & human-capital metrics.',
  },
  {
    metric: 'Coastal Logistics Strategy',
    andhraPradesh: '974 km East Coast · 7 Operational & Greenfield Ports',
    uae: 'Dual Gulf + Indian Ocean Coast (Jebel Ali, Khalifa, Fujairah)',
    sharedLesson: 'Co-locating industrial zones (KIZAD / Sri City / VCIC) inside port customs perimeters.',
  },
  {
    metric: 'Clean Grid & Desalination/Water',
    andhraPradesh: '48.8 GW Clean Energy + Polavaram / Veligonda Grid',
    uae: 'MBR Solar Park + Al Dhafra + High-Efficiency Desalination',
    sharedLesson: 'Zero-curtailment storage pairing solar with desalination or pumped-hydro reservoirs.',
  },
  {
    metric: 'Digital Governance & AI Compute',
    andhraPradesh: 'Real-Time Governance + Vizag $15B AI + Quantum Valley',
    uae: 'UAE Digital Gov + G42 Sovereign AI Cloud',
    sharedLesson: 'Unified citizen service APIs paired with gigawatt low-latency compute corridors.',
  },
];
