export interface GovernanceMilestoneStep {
  label: string;
  quarter: string;
  done: boolean;
}

export interface MegaProjectGovernance {
  projectId: string;
  nodalAgency: string;
  outlayLabel: string;
  district: string;
  corridor: string;
  steps: GovernanceMilestoneStep[];
}

export interface GovernancePolicyItem {
  id: string;
  title: string;
  department: string;
  status: 'Policy Active' | 'Execution' | 'MoU / Tender';
  districtScope: string;
  impactSummary: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const MEGA_PROJECT_STEPS: MegaProjectGovernance[] = [
  {
    projectId: 'g-bhogapuram',
    nodalAgency: 'APADCL & GMR Visakhapatnam Airport',
    outlayLabel: '₹4,592 Cr Phase-1',
    district: 'Vizianagaram',
    corridor: 'Visakhapatnam–Srikakulam Aviation Axis',
    steps: [
      { label: 'Land Acquisition & R&R', quarter: 'Done', done: true },
      { label: '3,800m Runway & ATC', quarter: 'Done', done: true },
      { label: 'Terminal Ops & Aero-City', quarter: '2026', done: true },
      { label: 'MRO & Beach Corridor NH Link', quarter: '2026–27', done: false },
    ],
  },
  {
    projectId: 'g-amaravati',
    nodalAgency: 'APCRDA & ADCL',
    outlayLabel: '₹58,000+ Cr Trunk Core',
    district: 'Guntur',
    corridor: 'Amaravati Blue-Green Capital Region',
    steps: [
      { label: 'LPS Farmer Plots & Masterplan', quarter: 'Done', done: true },
      { label: 'World Bank / HUDCO Financing', quarter: 'Done', done: true },
      { label: 'High Court, Secretariat & Flood Canals', quarter: '2025–27', done: false },
      { label: 'Iconic Towers & Metro Loop', quarter: '2027–28', done: false },
    ],
  },
  {
    projectId: 'g-polavaram',
    nodalAgency: 'Polavaram Project Authority (PPA) & APWRD',
    outlayLabel: 'National Irrigation Project',
    district: 'Polavaram',
    corridor: 'Godavari–Krishna River Interlink',
    steps: [
      { label: '48-Gate Spillway & Cofferdams', quarter: 'Done', done: true },
      { label: 'New Diaphragm Wall Works', quarter: '2025–26', done: true },
      { label: 'ECRF Main Dam Fill (+45.72m)', quarter: '2026–27', done: false },
      { label: '960 MW Hydel & Canal Charging', quarter: '2027', done: false },
    ],
  },
  {
    projectId: 'g-google-ai',
    nodalAgency: 'APEDB & Electronics/IT Dept',
    outlayLabel: '$15B Multi-Year Ecosystem',
    district: 'Visakhapatnam',
    corridor: 'East Coast Subsea Cable & AI Cluster',
    steps: [
      { label: '600-Acre Campus Allocation', quarter: 'Done', done: true },
      { label: 'Subsea Cable Landing Approvals', quarter: '2026', done: false },
      { label: 'Gigawatt Renewable PPA & Grid', quarter: '2026–28', done: false },
      { label: 'Full AI Compute Zones Online', quarter: '2029–30', done: false },
    ],
  },
  {
    projectId: 'g-quantum',
    nodalAgency: 'AP Innovation Society & NQM Partners',
    outlayLabel: 'National Quantum Node',
    district: 'Guntur',
    corridor: 'Amaravati R&D Knowledge Corridor',
    steps: [
      { label: 'Foundation & MoU Allocation', quarter: 'Done', done: true },
      { label: 'University Talent Lab Linkages', quarter: '2026', done: false },
      { label: 'Cryogenic & Photonic Testbeds', quarter: '2027–28', done: false },
    ],
  },
  {
    projectId: 'g-ports',
    nodalAgency: 'AP Maritime Board (APMB)',
    outlayLabel: '3 Greenfield Public Ports',
    district: 'Srikakulam',
    corridor: '974 km Maritime Cargo Chain',
    steps: [
      { label: 'Ramayapatnam Berth Phase-1', quarter: 'Done', done: true },
      { label: 'Machilipatnam Dredging & Rail Spur', quarter: '2026–27', done: false },
      { label: 'Mulapeta Breakwater & Cargo Ops', quarter: '2027–28', done: false },
    ],
  },
  {
    projectId: 'g-hydrogen',
    nodalAgency: 'NREDCAP & NTPC Green Energy',
    outlayLabel: '48.8 GW Clean Target',
    district: 'Anakapalli',
    corridor: 'Visakhapatnam–Kakinada Energy Belt',
    steps: [
      { label: 'Pudimadaka Green Hydrogen Allocation', quarter: 'Done', done: true },
      { label: 'Pumped Hydro Storage Concessions', quarter: '2026', done: false },
      { label: 'Green Ammonia Export Terminal', quarter: '2028–29', done: false },
    ],
  },
];

export const AP_GOVERNANCE_POLICIES: GovernancePolicyItem[] = [
  {
    id: 'pol-idp4',
    title: 'AP Industrial Development Policy (IDP 4.0)',
    department: 'Industries & Commerce',
    status: 'Policy Active',
    districtScope: 'All 28 Districts',
    impactSummary: 'Decentralized capital subsidies, MSME park incentives, and speed-of-doing-business escort cells for global investors.',
    sourceLabel: 'industries.ap.gov.in',
    sourceUrl: 'https://apindustries.gov.in/',
  },
  {
    id: 'pol-clean',
    title: 'Integrated Clean Energy Policy & Green Hydrogen',
    department: 'Energy / NREDCAP',
    status: 'Policy Active',
    districtScope: 'Anakapalli',
    impactSummary: 'Targets 72+ GW renewable & pumped storage ecosystem positioning coastal AP as an East Asian & Gulf clean-fuel hub.',
    sourceLabel: 'nredcap.in',
    sourceUrl: 'https://nredcap.in/',
  },
  {
    id: 'pol-maritime',
    title: 'AP Maritime & Port-Led Industrial Policy',
    department: 'AP Maritime Board',
    status: 'Execution',
    districtScope: 'Srikakulam',
    impactSummary: 'Connects major ports (Vizag, Gangavaram, Kakinada, Krishnapatnam) with greenfield hubs at Ramayapatnam, Machilipatnam & Mulapeta.',
    sourceLabel: 'apmaritime.in',
    sourceUrl: 'https://www.apmaritime.in/',
  },
  {
    id: 'pol-p4',
    title: 'Swarna Andhra @ 2047 & Zero-Poverty P4 Vision',
    department: 'Planning & Transformation',
    status: 'Policy Active',
    districtScope: 'All 28 Districts',
    impactSummary: 'Targets $2.4T GSDP by 2047 across 10 growth principles combining Public-Private-People Partnership (P4) mentoring.',
    sourceLabel: 'ap.gov.in',
    sourceUrl: 'https://www.ap.gov.in/',
  },
  {
    id: 'pol-veligonda',
    title: 'Poola Subbaiah Veligonda & Rayalaseema Grid',
    department: 'Water Resources (APWRD)',
    status: 'Execution',
    districtScope: 'Markapuram',
    impactSummary: 'Twin Srisailam diversion tunnels targeting drinking water and irrigation stabilization across Prakasam, Markapuram & Nellore.',
    sourceLabel: 'apwrims.ap.gov.in',
    sourceUrl: 'https://apwrims.ap.gov.in/',
  },
  {
    id: 'pol-tourism',
    title: 'AP Tourism Policy (Industry Status for Hospitality)',
    department: 'APTDC / Tourism',
    status: 'Policy Active',
    districtScope: 'Tirupati',
    impactSummary: 'Unlocks 50,000+ hotel keys, temple-coastal circuits, and eco-resorts across Araku, Tirupati, Gandikota & Konaseema.',
    sourceLabel: 'tourism.ap.gov.in',
    sourceUrl: 'https://tourism.ap.gov.in/home',
  },
];
