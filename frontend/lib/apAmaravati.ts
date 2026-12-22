export type AmaravatiCategory = 'Government' | 'Private & Institutional' | 'Other Main' | 'Civic & Heritage';

export type AmaravatiStage =
  | 'Completed'
  | 'Near Completion'
  | 'Active Execution'
  | 'Retendered / Revived'
  | 'Tender / Land Pooling'
  | 'Operational';

export type BlueprintKind =
  | 'assembly'
  | 'secretariat'
  | 'highcourt'
  | 'quantum'
  | 'housing'
  | 'corridor'
  | 'flood'
  | 'bridge'
  | 'campus'
  | 'heritage';

export interface AmaravatiMediaItem {
  url: string;
  caption: string;
  kind: 'Real Site Photo' | 'Real Construction Photo' | 'Official 3D Model' | 'Real Campus Photo' | 'AI 3D Concept';
  pageUrl: string;
  aiConcept?: boolean;
}

export interface AmaravatiSubPackage {
  name: string;
  pct: number;
  note: string;
}

export interface AmaravatiOfficialGalleryLink {
  label: string;
  url: string;
}

export interface AmaravatiThemeCity {
  id: string;
  name: string;
  teluguRole: string;
  focus: string;
  xPct: number;
  yPct: number;
  color: string;
  anchorProjects: string[];
}

export interface AmaravatiProject {
  id: string;
  title: string;
  category: AmaravatiCategory;
  themeCity: string;
  locationNode: string;
  agency: string;
  architect: string;
  contractors: string;
  costLabel: string;
  progressPct: number;
  stage: AmaravatiStage;
  targetWindow: string;
  blueprintType: BlueprintKind;
  dimensions: {
    landOrSpan: string;
    builtUpOrCapacity: string;
    floorsOrStructure: string;
    fundingSource: string;
  };
  summary: string;
  doneItems: string[];
  leftItems: string[];
  subPackages: AmaravatiSubPackage[];
  designVision: string;
  conceptImage: string;
  leadPhotoUrl: string;
  leadPhotoIsReal: boolean;
  mediaGallery: AmaravatiMediaItem[];
  designGalleryLinks: AmaravatiOfficialGalleryLink[];
  realPhotoPreset: string;
  realDistrictHint: string;
  officialRefLabel: string;
  officialRefUrl: string;
  lat: number;
  lon: number;
  xPct: number;
  yPct: number;
  heightScore: number;
  keywords: string[];
  weeklyNote?: string;
  updatedAt?: string;
}

export interface AmaravatiPooledVillage {
  id: string;
  name: string;
  mandal: 'Thullur' | 'Mangalagiri' | 'Tadepalle';
  lpsZone: string;
  themeCity: string;
  highlight: string;
}

export interface AmaravatiTimelinePhase {
  id: string;
  window: string;
  title: string;
  milestonePct: number;
  summary: string;
  keyOutputs: string[];
}

export interface AmaravatiWeeklyCadenceItem {
  cadence: 'Daily Live' | 'Weekly Review' | 'Snapshot Ledger';
  title: string;
  detail: string;
  source: string;
}

const WIKI_HIGHCOURT_1 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Highcourt_of_AP.jpg/1280px-Highcourt_of_AP.jpg';
const WIKI_HIGHCOURT_2 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/High_Court_of_Andhra_Pradesh%2C_Amaravati_%28May_2019%29_1.jpg/1280px-High_Court_of_Andhra_Pradesh%2C_Amaravati_%28May_2019%29_1.jpg';
const WIKI_SEC_T2 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Permanent_Secretariat_Tower_2_under_construction_in_Amaravati_%28March_2019%29_02.jpg/1280px-Permanent_Secretariat_Tower_2_under_construction_in_Amaravati_%28March_2019%29_02.jpg';
const WIKI_SEC_T4 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Permanent_Secretariat_Tower_4_under_construction_in_Amaravati_%28April_2019%29_01.jpg/1280px-Permanent_Secretariat_Tower_4_under_construction_in_Amaravati_%28April_2019%29_01.jpg';
const WIKI_VELAGAPUDI_SEC = 'https://upload.wikimedia.org/wikipedia/commons/8/8d/Andhra_Pradesh_Secretariat.jpg';
const WIKI_HOUSING =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Group-D_housing_buildings_under_construction_in_Amaravati.jpg/1280px-Group-D_housing_buildings_under_construction_in_Amaravati.jpg';
const WIKI_SEED_ROAD =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Amaravati_Seed_Access_Road_at_Dusk.jpg/1280px-Amaravati_Seed_Access_Road_at_Dusk.jpg';
const WIKI_VIT_AB1 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/AB1_VIT-AP.jpg/1280px-AB1_VIT-AP.jpg';
const WIKI_SRM_ENTRY =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/SRM_University_board_and_Entry_of_SRM_University_Amaravati.jpg/1280px-SRM_University_board_and_Entry_of_SRM_University_Amaravati.jpg';
const WIKI_SRM_3D_1 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/3-D_model_of_SRM_Amaravati_-_1.jpg/1280px-3-D_model_of_SRM_Amaravati_-_1.jpg';
const WIKI_SRM_3D_2 =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/3-D_model_of_SRM_Amaravati_-_2.jpg/1280px-3-D_model_of_SRM_Amaravati_-_2.jpg';
const WIKI_NID =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/StudioNIDV.jpg/1280px-StudioNIDV.jpg';
const WIKI_BUDDHA = 'https://upload.wikimedia.org/wikipedia/commons/e/ee/Dhyaan_buddha_Amaravthi.jpg';
const WIKI_PRAKASAM =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Prakasam_Barrage_from_Vijayawada_to_Guntur_2_%28November_2018%29.jpg/1280px-Prakasam_Barrage_from_Vijayawada_to_Guntur_2_%28November_2018%29.jpg';
const WIKI_UNDAVALLI =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Undavalli_Caves%2C_Vijayawada%2C_Guntur%2C_Andhra_Pradesh%2C_India_%282018%29_1.jpg/1280px-Undavalli_Caves%2C_Vijayawada%2C_Guntur%2C_Andhra_Pradesh%2C_India_%282018%29_1.jpg';

export const AMARAVATI_CAPITAL_SUMMARY = {
  masterplanSqKm: 217,
  capitalRegionSqKm: 8352,
  pooledVillages: 29,
  pooledAcres: '53,748+',
  themeCitiesCount: 9,
  totalRevivedWorks: 119,
  revivedOutlayLabel: '₹64,000 – ₹66,802 Cr',
  multilateralCreditLines: '₹41,000+ Cr (World Bank, ADB, HUDCO, NABARD, NABFID)',
  trunkGridKm: 350,
  orrKm: 195,
  floodBridges: 69,
  pumpingCapacityCusecs: 8400,
  architect: 'Foster + Partners (Masterplan & Government Complex)',
  officialPortal: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
  fosterUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
};

export const AMARAVATI_THEME_CITIES: AmaravatiThemeCity[] = [
  {
    id: 'tc-gov',
    name: 'Government City',
    teluguRole: 'Administrative Axis',
    focus: '5.5 km × 1 km green spine housing Legislative Assembly, 5 Secretariat HoD Towers, MLA/AIS Quarters & 13 District Plazas.',
    xPct: 50,
    yPct: 37,
    color: '#0f766e',
    anchorProjects: ['Legislative Assembly (250m)', '5 Secretariat & HoD Towers', 'MLA & AIS Quarters'],
  },
  {
    id: 'tc-justice',
    name: 'Justice City',
    teluguRole: 'Judicial District',
    focus: 'Permanent High Court Complex (52 court halls), Judicial Academy, Bar complexes & judges residences.',
    xPct: 39,
    yPct: 43,
    color: '#2563eb',
    anchorProjects: ['Permanent High Court (52 Halls)', 'AP Judicial Academy'],
  },
  {
    id: 'tc-finance',
    name: 'Finance City',
    teluguRole: 'Commercial & BFSI Core',
    focus: 'Global bank regional HQs, fintech towers, Quantum Valley interface, commercial plazas & hospitality.',
    xPct: 59,
    yPct: 44,
    color: '#b45309',
    anchorProjects: ['Amaravati Quantum Valley', 'BFSI & PSU Bank Towers'],
  },
  {
    id: 'tc-knowledge',
    name: 'Knowledge City',
    teluguRole: 'Higher Education & R&D',
    focus: 'VIT-AP, SRM University-AP, Amrita Vishwa Vidyapeetham, NID AP, upcoming BITS Pilani AI+ & XLRI.',
    xPct: 33,
    yPct: 67,
    color: '#6d28d9',
    anchorProjects: ['VIT-AP', 'SRM University-AP', 'NID AP', 'Amrita'],
  },
  {
    id: 'tc-health',
    name: 'Health City',
    teluguRole: 'Medical & Life Sciences',
    focus: 'Tertiary medical campuses, AIIMS Mangalagiri corridor, specialty trauma centers & wellness hubs.',
    xPct: 68,
    yPct: 68,
    color: '#be123c',
    anchorProjects: ['AIIMS Mangalagiri (960 Beds)', 'Super-Specialty Bio-Med Nodes'],
  },
  {
    id: 'tc-electronics',
    name: 'Electronics City',
    teluguRole: 'Hardware & Deep-Tech',
    focus: 'Non-polluting electronics design, EV/semiconductor R&D, data centers & deep-tech enterprise parks.',
    xPct: 72,
    yPct: 53,
    color: '#0369a1',
    anchorProjects: ['LPS Zones & Smart Grids', 'Edge Data Center Plots'],
  },
  {
    id: 'tc-sports',
    name: 'Sports City',
    teluguRole: 'Riverfront Athletics',
    focus: 'North-western Krishna riverfront stadiums, aquatic arenas, Olympic training clusters & rail hub.',
    xPct: 24,
    yPct: 35,
    color: '#047857',
    anchorProjects: ['Amaravati Railway Link', 'Riverfront Sports Enclave'],
  },
  {
    id: 'tc-tourism',
    name: 'Tourism City',
    teluguRole: 'Krishna Waterfront & Culture',
    focus: 'Dhyana Buddha heritage link, Undavalli Caves, Krishna river islands, iconic bridges & cultural waterfronts.',
    xPct: 62,
    yPct: 28,
    color: '#c2410c',
    anchorProjects: ['Two Iconic Cable Bridges', 'Karakatta Riverfront & Heritage'],
  },
  {
    id: 'tc-media',
    name: 'Media City',
    teluguRole: 'Creative & Broadcast Hub',
    focus: 'Film/animation studios, broadcast headquarters, exhibition centers & cultural townships near Ananthavaram.',
    xPct: 47,
    yPct: 71,
    color: '#9d174d',
    anchorProjects: ['Media & Creative Studio Enclave'],
  },
];

export const AMARAVATI_PROJECTS: AmaravatiProject[] = [
  // ================= GOVERNMENT PROJECTS (10) =================
  {
    id: 'amv-assembly',
    title: 'Iconic Legislative Assembly (250m Spire in Reflective Lake)',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: 'Velagapudi Ceremonial Core',
    agency: 'APCRDA',
    architect: 'Foster + Partners (with Indian Associates)',
    contractors: 'Larsen & Toubro (L&T)',
    costLabel: '₹617–768 Cr Civil + ₹661 Cr Spire + ₹424 Cr MEP',
    progressPct: 42,
    stage: 'Active Execution',
    targetWindow: '2027 – 2028',
    blueprintType: 'assembly',
    dimensions: {
      landOrSpan: '103 Acres Ceremonial Lake Basin',
      builtUpOrCapacity: '1.12 Million sq. ft. (incl. 300k sq ft parking)',
      floorsOrStructure: '250m Conical Lattice Spire · Viewing Galleries at 80m & 250m',
      fundingSource: 'GoAP + Multilateral Infrastructure Credit Lines',
    },
    summary:
      'Vaastu-aligned square podium inspired by the Kohinoor diamond & lotus geometry, crowned by a 250-meter sculpted conical spire with public viewing galleries inside a freshwater basin.',
    doneItems: [
      'Circular raft foundation, deep sub-ground podium & radial RCC columns laid',
      '₹661 Cr specialized 250m spire framework & ₹424 Cr MEP approvals cleared',
      'L&T site mobilization & structural steel fabrication accelerated',
    ],
    leftItems: [
      'Upper Assembly/Council chamber superstructures & conical lattice spire erection',
      'Public spiral viewing ramp (80m & 250m sky decks) & freshwater basin bunding',
      'Interior acoustic chambers, museum gallery & facade glazing',
    ],
    subPackages: [
      { name: 'Raft Foundation & Podium', pct: 85, note: 'Heavy RCC base complete; transfer elements active' },
      { name: 'Assembly Chamber Core', pct: 42, note: 'L&T civil superstructure rising' },
      { name: '250m Iconic Conical Spire', pct: 18, note: '₹661 Cr specialized steel/lattice fabrication' },
      { name: 'MEP & Basin Landscaping', pct: 15, note: '₹424 Cr MEP sanctioned; lake finishing queued' },
    ],
    designVision:
      'Foster + Partners wide-overhanging conical lattice canopy allowing natural breezes over a shaded public museum court and sunlit Legislative chamber.',
    conceptImage: '/media/amaravati-assembly-render.webp',
    leadPhotoUrl: '/media/amaravati-assembly-render.webp',
    leadPhotoIsReal: false,
    mediaGallery: [
      {
        url: '/media/amaravati-assembly-render.webp',
        caption: '250m Conical Spire & Reflective Freshwater Basin (AI 3D architectural concept)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
        aiConcept: true,
      },
      {
        url: WIKI_VELAGAPUDI_SEC,
        caption: 'Existing Interim AP Secretariat & Legislative Block at Velagapudi (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Andhra_Pradesh_Secretariat.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'Foster + Partners Official Amaravati Renders', url: 'https://www.fosterandpartners.com/projects/amaravati-masterplan' },
      { label: 'ArchDaily Amaravati Government Complex Drawings', url: 'https://www.archdaily.com/search/projects/text/amaravati' },
      { label: 'APCRDA Official Portal', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'Foster + Partners',
    officialRefUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
    lat: 16.522,
    lon: 80.514,
    xPct: 53,
    yPct: 38,
    heightScore: 100,
    keywords: ['assembly', 'legislature', 'spire', 'foster', 'l&t'],
  },
  {
    id: 'amv-secretariat-towers',
    title: 'AP Secretariat & HoD Iconic Towers (5 Towers · Up to 50 Storeys)',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: 'Palavagu / Rayapudi Axis (32–41 Acres)',
    agency: 'APCRDA',
    architect: 'Foster + Partners (Steel Diagrid High-Rises)',
    contractors: 'NCC (GAD Tower) · Shapoorji Pallonji (HoD 1&2) · L&T (HoD 3&4)',
    costLabel: '₹4,688.82 Cr Tender · ₹3,673 Cr Civil Contracts',
    progressPct: 46,
    stage: 'Active Execution',
    targetWindow: '2026 – 2028 Phased Occupancy',
    blueprintType: 'secretariat',
    dimensions: {
      landOrSpan: '32–41 Acres at Palavagu Central Spine',
      builtUpOrCapacity: '4.85 – 6.5+ Lakh Sq. Meters Combined Built-Up Area',
      floorsOrStructure: 'Tower 5 (GAD): B+G+49 (~218m) · HoD 1–4: B+G+39 to 47 Floors',
      fundingSource: 'World Bank / HUDCO / NABARD + GoAP',
    },
    summary:
      'Five diagrid steel-concrete towers centralizing the CMO, GAD and all State Heads of Department: NCC building 50-floor GAD Tower (₹882 Cr), Shapoorji Pallonji on HoD 1&2 (₹1,488 Cr), and L&T on HoD 3&4 (₹1,303 Cr).',
    doneItems: [
      'Deep pile-raft foundations across all 5 towers completed (March–April 2019 baseline)',
      'Fresh ₹3,673 Cr civil packages awarded to NCC, Shapoorji Pallonji & L&T',
      'Lower-level steel diagrid cores, lift shafts & District Cooling tie-in approved',
    ],
    leftItems: [
      'Upper diagrid steel floors (levels 15 to 50 across GAD + HoD 1–4)',
      'Double-skin solar glazing facade, sky bridges & smart workplace fit-outs',
      '13-District Civic Plaza & District Cooling commissioning',
    ],
    subPackages: [
      { name: 'Tower 5 GAD / CMO (NCC · ₹882 Cr)', pct: 48, note: '50 levels (~218m) diagrid core active' },
      { name: 'HoD Towers 1 & 2 (Shapoorji · ₹1,488 Cr)', pct: 45, note: 'B+G+39–47 precast & shear-wall climb' },
      { name: 'HoD Towers 3 & 4 (L&T · ₹1,303 Cr)', pct: 44, note: 'Structural tower erection underway' },
      { name: 'Facade, MEP & District Cooling', pct: 22, note: 'Double-skin glazing & cooling tenders' },
    ],
    designVision:
      'Five slender diagrid towers minimizing structural columns for sunlit government offices, anchored above shaded colonnades and landscaped district plazas.',
    conceptImage: '/media/amaravati-secretariat-render.webp',
    leadPhotoUrl: WIKI_SEC_T2,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SEC_T2,
        caption: 'Actual Permanent Secretariat Tower 2 Foundation & Lower Core Site Photo (Wikimedia Commons)',
        kind: 'Real Construction Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Permanent_Secretariat_Tower_2_under_construction_in_Amaravati_(March_2019)_02.jpg',
      },
      {
        url: WIKI_SEC_T4,
        caption: 'Actual Permanent Secretariat Tower 4 Raft & Rebar Site Photo (Wikimedia Commons)',
        kind: 'Real Construction Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Permanent_Secretariat_Tower_4_under_construction_in_Amaravati_(April_2019)_01.jpg',
      },
      {
        url: '/media/amaravati-secretariat-render.webp',
        caption: '5 Secretariat Diagrid Towers & Green Spine Target Concept (AI 3D architectural vision)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
        aiConcept: true,
      },
    ],
    designGalleryLinks: [
      { label: 'Foster + Partners Government Complex Gallery', url: 'https://www.fosterandpartners.com/projects/amaravati-masterplan' },
      { label: 'Wikimedia Tower 2 & 4 Construction Archive', url: 'https://commons.wikimedia.org/wiki/File:Permanent_Secretariat_Tower_2_under_construction_in_Amaravati_(March_2019)_02.jpg' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'Foster + Partners · AGC',
    officialRefUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
    lat: 16.526,
    lon: 80.506,
    xPct: 50,
    yPct: 36,
    heightScore: 98,
    keywords: ['secretariat', 'hod', 'gad', 'ncc', 'shapoorji', 'diagrid'],
  },
  {
    id: 'amv-high-court',
    title: 'Permanent High Court of Andhra Pradesh (52 Court Halls)',
    category: 'Government',
    themeCity: 'Justice City',
    locationNode: 'Nelapadu Judicial Enclave',
    agency: 'APCRDA',
    architect: 'Foster + Partners (Stepped Stupa Roof Design)',
    contractors: 'NCC Limited',
    costLabel: '₹786 Cr Civil + ₹556 Cr MEP & Smart Courts',
    progressPct: 54,
    stage: 'Active Execution',
    targetWindow: '2026 – 2027',
    blueprintType: 'highcourt',
    dimensions: {
      landOrSpan: '40+ Acres Justice City Core',
      builtUpOrCapacity: '52 Court Halls (expanded from 40) + Bar & Judicial Library',
      floorsOrStructure: '8-Level Stepped Concentric Terraces with Roof Gardens',
      fundingSource: 'GoAP + Multilateral Judicial Infra Allocation',
    },
    summary:
      'Stepped Buddhist stupa-inspired permanent judicial complex enlarged to 52 court halls, awarded to NCC Limited with ₹556 Cr MEP and smart courtroom systems sanctioned.',
    doneItems: [
      'Expanded 52-hall architectural layout & structural redesign cleared',
      'Deep raft & lowerRCC superstructure levels raised at Nelapadu',
      '₹556 Cr MEP, HVAC, acoustic & e-Court integration package approved',
    ],
    leftItems: [
      'Upper stepped stone/terrace cladding & shaded colonnade overhangs',
      '52 digital courtroom interiors, judicial museum & judges chambers',
    ],
    subPackages: [
      { name: 'Civil Superstructure (NCC · ₹786 Cr)', pct: 58, note: 'Multi-level RCC frames & court slabs progressing' },
      { name: 'MEP & Acoustic Packages (₹556 Cr)', pct: 32, note: 'HVAC chillers, e-Court AV & smart security' },
      { name: 'Stepped Roof Gardens & Cladding', pct: 25, note: 'Sandstone/terracotta lattice shade elements' },
    ],
    designVision:
      'Stepped concentric tiers inspired by Amaravati’s ancient stupas, wrapped in shaded colonnades and tranquil internal gardens.',
    conceptImage: '/media/amaravati-highcourt-render.webp',
    leadPhotoUrl: WIKI_HIGHCOURT_1,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_HIGHCOURT_1,
        caption: 'Existing High Court of Andhra Pradesh at Nelapadu, Amaravati (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Highcourt_of_AP.jpg',
      },
      {
        url: WIKI_HIGHCOURT_2,
        caption: 'AP High Court Exterior Forecourt, Amaravati (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:High_Court_of_Andhra_Pradesh,_Amaravati_(May_2019)_1.jpg',
      },
      {
        url: '/media/amaravati-highcourt-render.webp',
        caption: 'Permanent 52-Hall Stepped Stupa High Court Target Vision (AI 3D architectural concept)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
        aiConcept: true,
      },
    ],
    designGalleryLinks: [
      { label: 'Foster + Partners High Court Concept', url: 'https://www.fosterandpartners.com/projects/amaravati-masterplan' },
      { label: 'High Court Site Commons Photo', url: 'https://commons.wikimedia.org/wiki/File:Highcourt_of_AP.jpg' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'Foster + Partners',
    officialRefUrl: 'https://www.fosterandpartners.com/projects/amaravati-masterplan',
    lat: 16.516,
    lon: 80.478,
    xPct: 38,
    yPct: 44,
    heightScore: 84,
    keywords: ['high court', 'justice', 'ncc', 'nelapadu', '52'],
  },
  {
    id: 'amv-mla-quarters',
    title: 'MLA & MLC Residential Quarters (12 Towers · 288 Flats)',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: 'Nelapadu / Rayapudi Core',
    agency: 'APCRDA → Handed over to GAD',
    architect: 'APCRDA Empaneled Housing Architects',
    contractors: 'L&T / Shapoorji Finishing Packages',
    costLabel: 'Completed Package (Civic + Interiors)',
    progressPct: 100,
    stage: 'Completed',
    targetWindow: 'Handed Over (Aug 2026)',
    blueprintType: 'housing',
    dimensions: {
      landOrSpan: 'Government Housing Precinct',
      builtUpOrCapacity: '288 Spacious 3 BHK Apartments + Club Amenities',
      floorsOrStructure: '12 Multi-Storey Residential Towers',
      fundingSource: 'GoAP Capital Outlay',
    },
    summary:
      'Twelve multi-storey residential towers housing 288 finished 3 BHK flats for AP legislators—fully completed and formally handed over to the General Administration Department (GAD).',
    doneItems: [
      'All 12 RCC superstructures & 288 legislator apartments finished',
      'Interiors, elevators, solar roofing, sewage & 24×7 power completed',
      'Formally handed over to GAD (August 2026) for official occupation',
    ],
    leftItems: ['Ongoing estate management & resident allotment'],
    subPackages: [
      { name: '12 Tower Civil & MEP', pct: 100, note: 'Handed over to GAD' },
      { name: 'Solar Roofs & Landscaping', pct: 100, note: 'Completed' },
    ],
    designVision: 'Courtyard-oriented residential clusters with rooftop solar canopies and walkable parks.',
    conceptImage: '/media/amaravati-secretariat-render.webp',
    leadPhotoUrl: WIKI_HOUSING,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_HOUSING,
        caption: 'Amaravati Capital Residential Towers Under Execution (Wikimedia Commons)',
        kind: 'Real Construction Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Group-D_housing_buildings_under_construction_in_Amaravati.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Housing Status Portal', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA Portal',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.519,
    lon: 80.491,
    xPct: 44,
    yPct: 41,
    heightScore: 78,
    keywords: ['mla', 'mlc', 'quarters', 'gad', '288'],
  },
  {
    id: 'amv-ais-quarters',
    title: 'AIS / IAS Officers Quarters & Principal Secretary Villas',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: 'Rayapudi',
    agency: 'APCRDA',
    architect: 'APCRDA Housing Cell',
    contractors: 'NCC / L&T Revival Packages',
    costLabel: '₹516.6 Cr Completion & Finishing Package',
    progressPct: 88,
    stage: 'Near Completion',
    targetWindow: 'Late 2026 – Early 2027 Handover',
    blueprintType: 'housing',
    dimensions: {
      landOrSpan: 'Rayapudi Official Precinct',
      builtUpOrCapacity: '144 AIS Officer Flats + Principal Secretary Bungalows',
      floorsOrStructure: '6 Residential Towers + Independent Bungalow Enclave',
      fundingSource: 'GoAP + APCRDA Capital Credit Line',
    },
    summary:
      'Six AIS residential towers (144 flats) plus Principal Secretary bungalows in Rayapudi reaching final finishing under a dedicated ₹516.6 Cr APCRDA completion contract.',
    doneItems: [
      'All tower structures, exterior elevations & solar canopies complete',
      'Bulk internal MEP, tile/fixture works & road grading largely done',
    ],
    leftItems: [
      'Final lift commissioning, modular interiors & compound greening',
      'Formal GAD handover & utility metering',
    ],
    subPackages: [
      { name: '6 AIS Towers Superstructure', pct: 98, note: 'Structural shell & facades complete' },
      { name: 'Principal Secretary Bungalows', pct: 86, note: 'Finishing & solar utilities active' },
      { name: 'Interiors & Utility Hookups', pct: 76, note: '₹516.6 Cr final package' },
    ],
    designVision: 'Low-energy tropical residential towers & bungalows linked cleanly to the Velagapudi Secretariat spine.',
    conceptImage: '/media/amaravati-secretariat-render.webp',
    leadPhotoUrl: WIKI_HOUSING,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_HOUSING,
        caption: 'Amaravati Official Housing Towers Site Photo (Wikimedia Commons)',
        kind: 'Real Construction Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Group-D_housing_buildings_under_construction_in_Amaravati.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Official Portal', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA Housing',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.535,
    lon: 80.498,
    xPct: 47,
    yPct: 31,
    heightScore: 72,
    keywords: ['ais', 'ias', 'rayapudi', 'bungalows'],
  },
  {
    id: 'amv-quantum-valley',
    title: 'Amaravati Quantum Valley & Twin Towers (IBM System Two · 156 Qubits)',
    category: 'Government',
    themeCity: 'Finance City',
    locationNode: 'Tulluru / Mandadam Deep-Tech Spine',
    agency: 'AP Innovation Society · National Quantum Mission',
    architect: 'L&T EDGE-Green Design-Build',
    contractors: 'Larsen & Toubro (L&T) · IBM · TCS',
    costLabel: '₹1,002.49 Cr Twin Towers T1 & T2 + IBM/TCS Ecosystem',
    progressPct: 28,
    stage: 'Active Execution',
    targetWindow: '2026 – 2028 Commissioning',
    blueprintType: 'quantum',
    dimensions: {
      landOrSpan: 'Amaravati Quantum Valley Park',
      builtUpOrCapacity: '156-Qubit IBM Heron Quantum System Two + Twin Office/Lab Towers',
      floorsOrStructure: 'Twin EDGE-Green Towers T1 & T2 + Vibration-Isolated Cryogenic Bay',
      fundingSource: 'GoAP + NQM + Private Tech Co-Investment',
    },
    summary:
      'South Asia’s first dedicated Quantum Computing hub backed by IBM (156-qubit Heron IBM Quantum System Two), TCS, and L&T constructing ₹1,002.49 Cr EDGE-green Twin Towers T1 & T2.',
    doneItems: [
      'Formal foundation stone ceremony completed (Feb 2026)',
      '₹1,002.49 Cr Cabinet approval & L&T lump-sum Design-Build award for Twin Towers T1 & T2',
      'IBM + TCS cloud quantum developer partnerships & university labs active',
    ],
    leftItems: [
      'Twin Towers structural climb & vibration-isolated dilution refrigerator bays',
      '156-qubit IBM Quantum System Two hardware installation & commissioning',
    ],
    subPackages: [
      { name: 'Land, Foundation & IBM/TCS MoUs', pct: 85, note: 'Foundation stone laid Feb 2026' },
      { name: 'Twin Towers T1 & T2 (L&T ₹1,002 Cr)', pct: 22, note: 'Design-build substructure starting' },
      { name: '156-Qubit Hardware & Cryo Lab', pct: 12, note: 'Cleanroom & cryogenic specs' },
    ],
    designVision:
      'Twin EDGE-certified solar glass towers joined by skybridges, wrapping an ultra-stable vibration-isolated quantum computing vault.',
    conceptImage: '/media/amaravati-quantum-bridge-render.webp',
    leadPhotoUrl: '/media/amaravati-quantum-bridge-render.webp',
    leadPhotoIsReal: false,
    mediaGallery: [
      {
        url: '/media/amaravati-quantum-bridge-render.webp',
        caption: 'Amaravati Quantum Valley Twin Towers & River Bridge Target Vision (AI 3D architectural concept)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2',
        aiConcept: true,
      },
    ],
    designGalleryLinks: [
      { label: 'IBM Quantum India Announcement', url: 'https://newsroom.ibm.com/' },
      { label: 'PIB Andhra Pradesh Releases', url: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2' },
    ],
    realPhotoPreset: 'quantumHydrogen',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'PIB / NQM Release',
    officialRefUrl: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2',
    lat: 16.512,
    lon: 80.525,
    xPct: 59,
    yPct: 45,
    heightScore: 88,
    keywords: ['quantum', 'ibm', 'tcs', 'heron', '156', 'twin towers', 'l&t'],
  },
  {
    id: 'amv-happy-nest',
    title: 'APCRDA Happy Nest Apartments (12 Towers · 19 Floors · 1,200 Flats)',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: 'Nelapadu (14.46 Acres)',
    agency: 'APCRDA',
    architect: 'Genesis Planners Pvt. Ltd. (Hyderabad)',
    contractors: 'Retendered Tier-1 Civil Contractors',
    costLabel: '₹930 – ₹984.1 Cr Revised Contract (orig. ~₹720 Cr)',
    progressPct: 45,
    stage: 'Retendered / Revived',
    targetWindow: '2027 – 2028 Buyer Handover',
    blueprintType: 'housing',
    dimensions: {
      landOrSpan: '14.46 Acres (75% Open Landscaped Green/Podium)',
      builtUpOrCapacity: '1,200 Smart 2 & 3 BHK Flats (~2.2–3.0M sq. ft.)',
      floorsOrStructure: '12 High-Rise Blocks · 2 Basements + Ground + 18/19 Upper Floors',
      fundingSource: 'Buyer Allotments + APCRDA Project Escrows',
    },
    summary:
      'Designed by Genesis Planners around "Happy Cities" benchmarks (75% open micro-forest & vehicle-free podium), Happy Nest’s 12 towers are revived with revised ₹930–984.1 Cr funding.',
    doneItems: [
      'Structural audit of halted podium/basements completed cleanly',
      'Revised ₹930–984.1 Cr financial estimate approved & retenders opened',
      'Original homebuyer allotments safeguarded with revived schedule',
    ],
    leftItems: [
      'Upper floor RCC slabs (levels 5–19 across all 12 residential blocks)',
      'Vehicle-free landscaped podium, clubhouse, smart meters & buyer possession',
    ],
    subPackages: [
      { name: '2-Basement & Podium Foundations', pct: 80, note: 'Water-table engineered raft complete' },
      { name: '12 Towers (19 Floors Civil)', pct: 38, note: 'Retender mobilization ramping up' },
      { name: '75% Green Podium & Smart Interiors', pct: 18, note: 'Clubhouse & micro-forest works' },
    ],
    designVision:
      'Twelve sleek 19-floor towers by Genesis Planners set over a traffic-free 2-basement podium dedicating 75% of ground area to micro-forests & fitness trails.',
    conceptImage: '/media/amaravati-secretariat-render.webp',
    leadPhotoUrl: WIKI_HOUSING,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_HOUSING,
        caption: 'Amaravati High-Rise Housing Cluster Context (Wikimedia Commons)',
        kind: 'Real Construction Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Group-D_housing_buildings_under_construction_in_Amaravati.jpg',
      },
      {
        url: '/media/amaravati-secretariat-render.webp',
        caption: 'High-Rise Cluster Landscape Concept (AI 3D architectural vision)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://happynest.live/',
        aiConcept: true,
      },
    ],
    designGalleryLinks: [
      { label: 'Genesis Planners Official Happy Nest Renders', url: 'https://www.genesisplanners.in/' },
      { label: 'Happy Nest Portal (happynest.live)', url: 'https://happynest.live/' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'Happy Nest / Genesis',
    officialRefUrl: 'https://happynest.live/',
    lat: 16.509,
    lon: 80.483,
    xPct: 41,
    yPct: 50,
    heightScore: 70,
    keywords: ['happy nest', 'happynest', 'genesis', '1200', '19 floors', 'nelapadu'],
  },
  {
    id: 'amv-trunk-roads',
    title: '350-km Arterial Trunk Road Network (E3 Seed Access, E5–E9, N11)',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: '217 sq km Capital E & N Grid',
    agency: 'APCRDA / ADCL',
    architect: 'Blue-Green Boulevard Grid Specs',
    contractors: 'Megha (MEIL), BSCPL, NCC, L&T Package Teams',
    costLabel: '₹11,400+ Cr Combined Trunk Infrastructure',
    progressPct: 62,
    stage: 'Active Execution',
    targetWindow: 'Mar – Apr 2027 Core Target',
    blueprintType: 'corridor',
    dimensions: {
      landOrSpan: '350 km East–West (E) & North–South (N) Arterial Grid',
      builtUpOrCapacity: '50m – 60m Right-of-Way with Cycle Tracks & EV Lanes',
      floorsOrStructure: 'Underground Power, Potable Water, ICT Fiber & Storm Ducts',
      fundingSource: 'World Bank / ADB + HUDCO + GoAP',
    },
    summary:
      'Complete 350-km grid of 6-to-8 lane East–West and North–South boulevards—anchored by the operational E3 Seed Access Road—carrying underground power, ICT, water & cycle tracks.',
    doneItems: [
      'E3 Seed Access Road open & lighting operational from Undavalli to Secretariat',
      'Sub-base grading & underground RCC utility ducts laid across priority E & N corridors',
      'Re-tendered gaps mobilized targeting March–April 2027 substantial completion',
    ],
    leftItems: [
      'Bituminous top paving, medians & dedicated cycle tracks across E5, E7, E8, E9, N11',
      'Grade-separated interchanges onto NH-16 & Krishna bridges',
    ],
    subPackages: [
      { name: 'E3 Seed Access Corridor', pct: 95, note: 'Operational main spine' },
      { name: 'Priority E5, E7, E8, N11 Ducts', pct: 58, note: 'Utility trenches & earthwork active' },
      { name: 'Smart Streetlights & Cycle Lanes', pct: 36, note: 'Final surfacing 2026–27' },
    ],
    designVision: 'Complete streets hiding all cables underground while dedicating shaded lanes to bicycles, BRTS buses, and EVs.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_SEED_ROAD,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SEED_ROAD,
        caption: 'Actual Completed Amaravati Seed Access Road (E3) at Dusk (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Amaravati_Seed_Access_Road_at_Dusk.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Trunk Infra Status', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA Portal',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.504,
    lon: 80.509,
    xPct: 52,
    yPct: 52,
    heightScore: 46,
    keywords: ['trunk', 'seed access', 'e3', 'roads', '350 km'],
  },
  {
    id: 'amv-lps-zones',
    title: 'LPS Farmer Returnable Plot Layouts (Zones 1–12A · EPC & HAM)',
    category: 'Government',
    themeCity: 'Electronics City',
    locationNode: '29 Pooled Villages (5,076+ Acres Active)',
    agency: 'APCRDA',
    architect: '15-Minute Walkable Neighborhood Masterplan',
    contractors: 'EPC Packages (Z1,2,3,6,7,10) + HAM Packages (Z4,5,9,12)',
    costLabel: '₹1,358+ Cr Active Zone Packages + ₹300 Cr Farmer Annuities',
    progressPct: 40,
    stage: 'Active Execution',
    targetWindow: 'Late 2027 – Aug 2028',
    blueprintType: 'corridor',
    dimensions: {
      landOrSpan: '5,076+ Acres EPC Zones + 5 HAM Zones across 29 Villages',
      builtUpOrCapacity: '60,000+ Farmer Returnable Residential & Commercial Plots',
      floorsOrStructure: '12m–25m Internal Roads, 24×7 Water, Sewerage & Underground Power',
      fundingSource: 'World Bank / ADB / HUDCO + GoAP Annuities',
    },
    summary:
      'Neighborhood infrastructure (internal roads, underground cables, sewerage & 24×7 water) equipping farmers’ Land Pooling returnable plots across Zones 1–12A.',
    doneItems: [
      'Physical plot demarcations & ₹300 Cr farmer annuity payouts maintained',
      'EPC contracts awarded & mobilized for Zones 1, 2, 3, 6, 7 & 10',
      'HAM packages structured & tendered for Zones 4, 5, 9, 12 & 12A',
    ],
    leftItems: [
      'Underground sewerage, potable water mains & internal blacktop paving',
      'Neighborhood parks, community plazas & final serviced-plot certificates',
    ],
    subPackages: [
      { name: 'EPC Zones (1, 2, 3, 6, 7, 10)', pct: 46, note: 'Earthwork & storm drains underway' },
      { name: 'HAM Zones (4, 5, 9, 12, 12A)', pct: 28, note: 'Hybrid Annuity mobilization' },
      { name: 'Farmer Annuity Disbursement', pct: 95, note: 'Ongoing annual payments' },
    ],
    designVision: 'Every pooled village neighborhood upgrades into a modern serviced urban district with parks within a 5-minute walk.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_SEED_ROAD,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SEED_ROAD,
        caption: 'Amaravati Land Pooling Seed Grid Arterials (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Amaravati_Seed_Access_Road_at_Dusk.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA LPS Farmer Portal', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA LPS Updates',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.494,
    lon: 80.535,
    xPct: 67,
    yPct: 56,
    heightScore: 40,
    keywords: ['lps', 'zones', 'farmer', 'plots', 'ham', 'epc'],
  },
  {
    id: 'amv-district-cooling',
    title: 'District Cooling Plant & Underground Smart Utility Tunnels',
    category: 'Government',
    themeCity: 'Government City',
    locationNode: 'Velagapudi – Secretariat Precinct',
    agency: 'APCRDA / Utility Partners',
    architect: 'Centralized Net-Zero Cooling & SCADA Tunnel Grid',
    contractors: 'EESL / Specialized Utility EPCs',
    costLabel: 'Utility Concession Package',
    progressPct: 30,
    stage: 'Active Execution',
    targetWindow: '2027 – 2028',
    blueprintType: 'corridor',
    dimensions: {
      landOrSpan: 'Government Complex Central Spine',
      builtUpOrCapacity: 'Centralized Chilled-Water Loop for Secretariat, Assembly & High Court',
      floorsOrStructure: 'Subterranean Utility Walk-In Ducts + Automated Solid Waste Vacuum',
      fundingSource: 'PPP Utility Concession + APCRDA',
    },
    summary:
      'Centralized District Cooling Plant & subterranean multi-utility tunnels eliminating noisy rooftop chillers and overhead lines across the Government Complex.',
    doneItems: [
      'Subterranean multi-utility duct trenches laid along central road spine',
      'APCRDA District Cooling capacity & environmental safeguards cleared',
    ],
    leftItems: [
      'Central chiller plant mechanical erection & chilled-water pipe hookups',
      'SCADA automated power/water command room commissioning',
    ],
    subPackages: [
      { name: 'Civil Utility Ducts', pct: 55, note: 'Core trenches along spine built' },
      { name: 'District Cooling Chiller Plant', pct: 18, note: 'Revised specs & vendor tie-up' },
    ],
    designVision: 'Invisible subterranean urban nervous system powering high-efficiency district cooling for all civic landmarks.',
    conceptImage: '/media/ap-quantum-hydrogen.webp',
    leadPhotoUrl: WIKI_SEED_ROAD,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SEED_ROAD,
        caption: 'Amaravati Spine Carrying Subterranean Utility Ducts (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Amaravati_Seed_Access_Road_at_Dusk.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Smart Utilities', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'quantumHydrogen',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA Utilities',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.529,
    lon: 80.502,
    xPct: 49,
    yPct: 33,
    heightScore: 50,
    keywords: ['cooling', 'utility', 'tunnel', 'scada'],
  },

  // ================= PRIVATE & INSTITUTIONAL PROJECTS (6) =================
  {
    id: 'amv-vit-ap',
    title: 'VIT-AP University Campus & Research Innovation Park',
    category: 'Private & Institutional',
    themeCity: 'Knowledge City',
    locationNode: 'Inavolu / Near Secretariat',
    agency: 'VIT Group (Private University)',
    architect: 'Contemporary Courtyard Campus Planners',
    contractors: 'VIT Infrastructure & Private EPCs',
    costLabel: 'Multi-Phase Private University Capex',
    progressPct: 92,
    stage: 'Operational',
    targetWindow: 'Operational · Phase-4 Expanding',
    blueprintType: 'campus',
    dimensions: {
      landOrSpan: '100+ Acre Masterplanned Campus',
      builtUpOrCapacity: '10,000+ Students · Academic Blocks AB1, AB2, Central Block & Hostels',
      floorsOrStructure: 'Multi-Storey Academic Towers + Amphitheatre + Solar Microgrid',
      fundingSource: '100% Private Institutional Equity',
    },
    summary:
      'Flagship private engineering, AI, law & management campus already operating in Knowledge City with Academic Blocks AB-1/AB-2, Student Activity Centre, hostels, and R&D incubators.',
    doneItems: [
      'AB-1, AB-2, Central Library, Amphitheatre & Student Activity Centre live',
      'Multiple boys/girls hostel towers, food street & sports complexes operational',
      'Active AI/Robotics & quantum student incubation labs running',
    ],
    leftItems: ['New Phase-4 deep-tech research wing & postgraduate hostels'],
    subPackages: [
      { name: 'Academic Blocks AB1, AB2 & SAC', pct: 100, note: 'Fully operational' },
      { name: 'Residential Hostels MH/LH Blocks', pct: 95, note: 'Active occupancy' },
      { name: 'Phase-4 R&D Wing', pct: 68, note: 'Expanding' },
    ],
    designVision: 'High-density shaded academic courtyards anchored around an open amphitheater and green promenade.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_VIT_AB1,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_VIT_AB1,
        caption: 'VIT-AP Academic Block 1 (AB-1), Inavolu, Amaravati (Wikimedia Commons)',
        kind: 'Real Campus Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:AB1_VIT-AP.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'VIT-AP Official Campus Virtual Tour', url: 'https://vitap.ac.in/' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'VIT-AP Campus',
    officialRefUrl: 'https://vitap.ac.in/',
    lat: 16.497,
    lon: 80.499,
    xPct: 36,
    yPct: 62,
    heightScore: 68,
    keywords: ['vit', 'vit-ap', 'inavolu', 'university'],
  },
  {
    id: 'amv-srm-ap',
    title: 'SRM University-AP (Perkins&Will Masterplanned Campus)',
    category: 'Private & Institutional',
    themeCity: 'Knowledge City',
    locationNode: 'Neerukonda',
    agency: 'SRM Group (Private Research University)',
    architect: 'Perkins&Will (Chicago) · PTK Architects · Ravikumar Landscape',
    contractors: 'SRM Capital Projects & Tier-1 Builders',
    costLabel: 'Multi-Phase 200-Acre Private University Capex',
    progressPct: 90,
    stage: 'Operational',
    targetWindow: 'Operational · Scaling to 20,000+ Capacity',
    blueprintType: 'campus',
    dimensions: {
      landOrSpan: '200-Acre Masterplanned Campus (Neerukonda)',
      builtUpOrCapacity: 'Engineering, Sciences, Liberal Arts & X-Lab Makerspaces',
      floorsOrStructure: 'Climate-Responsive Academic Quads + 14-Storey Hostels',
      fundingSource: '100% Private Institutional Equity',
    },
    summary:
      'Designed globally by Perkins&Will (Chicago) with PTK Architects, SRM-AP is an operational 200-acre research university campus complete with 3D masterplan galleries, labs, and high-rise hostels.',
    doneItems: [
      'Core Perkins&Will academic pavilions, X-Lab makerspaces & hostel towers live',
      'Landscape plaza corridors & clean-water campus infrastructure operational',
    ],
    leftItems: ['Phase-2 interdisciplinary science towers & grand convocation hall'],
    subPackages: [
      { name: 'Phase-1 Academic Quads & Hostels', pct: 100, note: 'Operational' },
      { name: 'Phase-2 R&D & Science Towers', pct: 75, note: 'Active campus growth' },
    ],
    designVision:
      'Perkins&Will shaded breezeway pavilions & multi-level landscaped plazas bridging classrooms and student residences.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_SRM_3D_1,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SRM_3D_1,
        caption: 'Official 3D Architectural Scale Model of SRM University-AP (Wikimedia Commons)',
        kind: 'Official 3D Model',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:3-D_model_of_SRM_Amaravati_-_1.jpg',
      },
      {
        url: WIKI_SRM_3D_2,
        caption: '3D Architectural Masterplan View of SRM Amaravati Quads (Wikimedia Commons)',
        kind: 'Official 3D Model',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:3-D_model_of_SRM_Amaravati_-_2.jpg',
      },
      {
        url: WIKI_SRM_ENTRY,
        caption: 'SRM University-AP Main Campus Entrance at Neerukonda (Wikimedia Commons)',
        kind: 'Real Campus Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:SRM_University_board_and_Entry_of_SRM_University_Amaravati.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'PTK Architects SRM-AP Masterplan Portfolio', url: 'https://ptkarch.com/' },
      { label: 'SRM University-AP Official Portal', url: 'https://srmap.edu.in/' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'SRM-AP Portal',
    officialRefUrl: 'https://srmap.edu.in/',
    lat: 16.464,
    lon: 80.506,
    xPct: 31,
    yPct: 69,
    heightScore: 66,
    keywords: ['srm', 'perkins', 'neerukonda', '3d model'],
  },
  {
    id: 'amv-aiims-mangalagiri',
    title: 'AIIMS Mangalagiri (193-Acre Tertiary Medical & Teaching Hub)',
    category: 'Private & Institutional',
    themeCity: 'Health City',
    locationNode: 'Mangalagiri (Capital Periphery)',
    agency: 'Ministry of Health & Family Welfare (GoI)',
    architect: 'Central Healthcare Campus Architects',
    contractors: 'HSCC / Central Public Sector EPCs',
    costLabel: '₹1,618+ Cr Central Institute',
    progressPct: 94,
    stage: 'Operational',
    targetWindow: 'Operational · Super-Specialty Scaling',
    blueprintType: 'campus',
    dimensions: {
      landOrSpan: '193 Acres along NH-16 Capital Corridor',
      builtUpOrCapacity: '960-Bed Tertiary Hospital + MBBS & Nursing College',
      floorsOrStructure: 'OPD, IPD, Trauma Block, Academic & Residential Enclaves',
      fundingSource: '100% Central Govt (PMSSY)',
    },
    summary:
      'Institute of National Importance providing 960-bed tertiary care, emergency trauma, and MBBS/PG medical education for the entire Amaravati–Vijayawada–Guntur corridor.',
    doneItems: [
      'Full hospital complex, OPD, IPD wards, emergency & MBBS college live',
      'Faculty/student quarters, library & auditorium commissioned',
    ],
    leftItems: ['Expanded super-specialty oncology/organ wings & NH-16 direct ramp access'],
    subPackages: [
      { name: 'Hospital, OPD, IPD & Medical College', pct: 98, note: 'Dedicated PM to Nation' },
      { name: 'Super-Specialty Expansion', pct: 76, note: 'Oncology & trauma expansion' },
    ],
    designVision: 'Clean clinical circulation campus separating emergency trauma from quiet healing wards.',
    conceptImage: '/media/ap-tirumala-sunrise.webp',
    leadPhotoUrl: WIKI_VELAGAPUDI_SEC,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_VELAGAPUDI_SEC,
        caption: 'Amaravati-Mangalagiri Institutional Zone Context (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://www.aiimsmangalagiri.edu.in/',
      },
    ],
    designGalleryLinks: [
      { label: 'AIIMS Mangalagiri Official Portal', url: 'https://www.aiimsmangalagiri.edu.in/' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'AIIMS Mangalagiri',
    officialRefUrl: 'https://www.aiimsmangalagiri.edu.in/',
    lat: 16.447,
    lon: 80.556,
    xPct: 71,
    yPct: 72,
    heightScore: 70,
    keywords: ['aiims', 'mangalagiri', 'hospital', 'medical'],
  },
  {
    id: 'amv-nid-ap',
    title: 'National Institute of Design (NID AP · Sakhamuru Permanent Campus)',
    category: 'Private & Institutional',
    themeCity: 'Knowledge City',
    locationNode: 'Sakhamuru (Amaravati)',
    agency: 'DPIIT / Ministry of Commerce (GoI)',
    architect: 'Craft-Inspired Studio Courtyard Architecture',
    contractors: 'CPWD / NBCC Central Execution',
    costLabel: 'Central Institute of National Importance',
    progressPct: 95,
    stage: 'Operational',
    targetWindow: 'Fully Functional',
    blueprintType: 'campus',
    dimensions: {
      landOrSpan: '50-Acre Sakhamuru Design Campus',
      builtUpOrCapacity: 'Industrial, Communication & Textile Design Studios',
      floorsOrStructure: 'Low-Rise Brick/Concrete Studios, Workshops & Hostels',
      fundingSource: 'Central Ministry of Commerce & Industry',
    },
    summary:
      'Permanent National Institute of Design campus operating inside Sakhamuru, Amaravati with full workshops, library, auditorium, and national B.Des design cohorts.',
    doneItems: [
      'Permanent workshops, studios, library & student hostels completed',
      'Annual national cohorts studying full-time in Amaravati',
    ],
    leftItems: ['Industry design-incubation & AP handicraft outreach pavilions'],
    subPackages: [
      { name: 'Studios, Library & Residential', pct: 98, note: 'Operational' },
      { name: 'Industry Design Center', pct: 80, note: 'Expanding' },
    ],
    designVision: 'Courtyard studio workshops celebrating AP Kondapalli and Mangalagiri craft traditions.',
    conceptImage: '/media/ap-lepakshi-heritage.webp',
    leadPhotoUrl: WIKI_NID,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_NID,
        caption: 'National Institute of Design (NID AP) Studio Wing, Amaravati (Wikimedia Commons)',
        kind: 'Real Campus Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:StudioNIDV.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'NID Andhra Pradesh Official Portal', url: 'https://www.nid.ac.in/' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'NID AP',
    officialRefUrl: 'https://www.nid.ac.in/',
    lat: 16.479,
    lon: 80.491,
    xPct: 37,
    yPct: 74,
    heightScore: 55,
    keywords: ['nid', 'design', 'sakhamuru'],
  },
  {
    id: 'amv-amrita-campus',
    title: 'Amrita Vishwa Vidyapeetham (Amaravati Campus)',
    category: 'Private & Institutional',
    themeCity: 'Knowledge City',
    locationNode: 'Kuragallu / Mangalagiri Axis',
    agency: 'Mata Amritanandamayi Math (Private)',
    architect: 'Sustainable Courtyard Campus Design',
    contractors: 'Private Campus EPC',
    costLabel: 'Multi-Phase Private University Outlay',
    progressPct: 78,
    stage: 'Operational',
    targetWindow: 'Operational · Phase-2 Underway',
    blueprintType: 'campus',
    dimensions: {
      landOrSpan: '100+ Acres Knowledge Corridor',
      builtUpOrCapacity: 'Engineering, AI, Business & Multidisciplinary Blocks',
      floorsOrStructure: 'Solar-Autonomous Academic Wing & Hostels',
      fundingSource: 'Private University Endowment',
    },
    summary:
      'Greenfield research university campus operating engineering, business, and AI degree programs inside the Amaravati Knowledge corridor.',
    doneItems: [
      'Phase-1 academic blocks, classrooms & hostels operational',
      'Active faculty & student research labs running',
    ],
    leftItems: ['Phase-2 research center & main auditorium complex'],
    subPackages: [
      { name: 'Phase-1 Academic & Hostels', pct: 100, note: 'Operational' },
      { name: 'Phase-2 Research Wing', pct: 52, note: 'Under construction' },
    ],
    designVision: 'Courtyard campus blending rooftop solar generation with campus rainwater retention.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_SRM_ENTRY,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SRM_ENTRY,
        caption: 'Amaravati Knowledge City University Corridor (Wikimedia Commons)',
        kind: 'Real Campus Photo',
        pageUrl: 'https://www.amrita.edu/campus/amaravati/',
      },
    ],
    designGalleryLinks: [
      { label: 'Amrita Amaravati Campus Portal', url: 'https://www.amrita.edu/campus/amaravati/' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'Amrita Amaravati',
    officialRefUrl: 'https://www.amrita.edu/campus/amaravati/',
    lat: 16.469,
    lon: 80.525,
    xPct: 43,
    yPct: 68,
    heightScore: 60,
    keywords: ['amrita', 'kuragallu', 'university'],
  },
  {
    id: 'amv-bits-xlri-bfsi',
    title: 'BITS Pilani AI+ Campus, XLRI & Bank / Hotel Enclaves',
    category: 'Private & Institutional',
    themeCity: 'Finance City',
    locationNode: 'Finance & Knowledge Plots',
    agency: 'Private Investors / PSU & Private Banks / Elite Institutes',
    architect: 'Institutional & Commercial Masterplots',
    contractors: 'Institutional Developers (Pre-Construction / Tenders)',
    costLabel: 'Multi-Investor Land Allotments',
    progressPct: 18,
    stage: 'Tender / Land Pooling',
    targetWindow: '2026 – 2029 Grounding',
    blueprintType: 'quantum',
    dimensions: {
      landOrSpan: 'Finance City + Knowledge City Allotted Parcels',
      builtUpOrCapacity: 'BITS Pilani AI+ Campus, XLRI, Bank Zonal HQs & Hotels',
      floorsOrStructure: 'Campus Plots + Commercial Towers along E-Grid Arterials',
      fundingSource: 'Private Capex & Institutional Trusts',
    },
    summary:
      'Revived private investment wave featuring BITS Pilani AI Plus campus, XLRI Amaravati, public/private bank zonal offices (SBI, Union Bank, etc.), and luxury business hotels.',
    doneItems: [
      'Re-validated plot allotments & Cabinet revival approvals (2025–26)',
      'Trunk road & water utility tie-in mapped along Finance & Knowledge corridors',
    ],
    leftItems: [
      'Foundation stones, detailed architectural plans & phase-1 civil starts',
      'Commercial hotel & convention towers breaking ground',
    ],
    subPackages: [
      { name: 'Plot Re-Validation & Clearances', pct: 65, note: 'APCRDA investor desk active' },
      { name: 'Civil Foundation Starts', pct: 8, note: 'Queued 2026–27' },
    ],
    designVision: 'High-density commercial towers and AI-focused campuses anchoring private job growth inside Amaravati.',
    conceptImage: '/media/amaravati-quantum-bridge-render.webp',
    leadPhotoUrl: '/media/amaravati-quantum-bridge-render.webp',
    leadPhotoIsReal: false,
    mediaGallery: [
      {
        url: '/media/amaravati-quantum-bridge-render.webp',
        caption: 'Finance & Knowledge Corridor Target Concept (AI 3D architectural vision)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
        aiConcept: true,
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Investor Land Allotment Desk', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA Investor Desk',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.506,
    lon: 80.538,
    xPct: 63,
    yPct: 47,
    heightScore: 62,
    keywords: ['bits', 'xlri', 'bank', 'hotel', 'finance city'],
  },

  // ================= OTHER MAIN & NON-MAIN CIVIC PROJECTS (6) =================
  {
    id: 'amv-kondaveeti-flood',
    title: 'Kondaveeti Vagu & Pala Vagu Flood Grid (69 Bridges + 8,400 Cusecs)',
    category: 'Other Main',
    themeCity: 'Government City',
    locationNode: 'Undavalli – Krishnayapalem – Neerukonda',
    agency: 'APCRDA / AP Water Resources',
    architect: 'Dutch Delta Sponge-City & Flood Pumping Engineering',
    contractors: 'MEIL (5,250 cusec Undavalli Pumps) + Expansion EPCs',
    costLabel: '₹444 Cr New Pumping + ₹1,300+ Cr Canal & 69 Bridges',
    progressPct: 52,
    stage: 'Active Execution',
    targetWindow: '2026 – 2027 Monsoon Readiness',
    blueprintType: 'flood',
    dimensions: {
      landOrSpan: '217 sq km Stormwater Basin + 69 Cross-Drainage Bridges',
      builtUpOrCapacity: '5,250 Cusecs (16 Pumps Operational) → Scaling +8,400 Cusecs',
      floorsOrStructure: 'Gravity Canals, Detention Reservoirs & High-Head Vertical Pumps',
      fundingSource: 'World Bank / ADB Resilience + GoAP',
    },
    summary:
      'Flood-proofing lifeline combining the operational 5,250-cusec Undavalli pumping station (built by MEIL) with a new ₹444 Cr 8,400-cusec expansion, 69 bridges, and retention reservoirs.',
    doneItems: [
      '16-pump 5,250-cusec Undavalli pumping station (MEIL) operational',
      'New ₹444 Cr pumping capacity upgrade & gravity canal widening kicked off',
      'Substructures active across Kondaveeti Vagu & Pala Vagu bridge packages',
    ],
    leftItems: [
      'Completion of all 69 cross-drainage bridges & flood retention reservoirs',
      'Full 8,400-cusec pump commissioning & SCADA telemetry',
    ],
    subPackages: [
      { name: 'Undavalli 5,250-Cusec Station (MEIL)', pct: 100, note: 'Operational' },
      { name: 'New 8,400-Cusec Upgrade (₹444 Cr)', pct: 32, note: 'Civil & pump orders active' },
      { name: '69 Canal Bridges & Gravity Widening', pct: 40, note: 'Target 2027 monsoon shield' },
    ],
    designVision: 'Integrated Dutch sponge-city canals doubling as landscaped parks during dry months and high-volume channels in monsoons.',
    conceptImage: '/media/ap-konaseema-delta.webp',
    leadPhotoUrl: WIKI_PRAKASAM,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_PRAKASAM,
        caption: 'Prakasam Barrage & Krishna Flood Outfall Basin adjacent to Undavalli (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Prakasam_Barrage_from_Vijayawada_to_Guntur_2_(November_2018).jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APWRIMS Basin Telemetry Portal', url: 'https://apwrims.ap.gov.in/' },
      { label: 'APCRDA Flood Mitigation Briefs', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'prakasam',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APWRIMS / CRDA',
    officialRefUrl: 'https://apwrims.ap.gov.in/',
    lat: 16.492,
    lon: 80.558,
    xPct: 69,
    yPct: 43,
    heightScore: 44,
    keywords: ['kondaveeti', 'pala vagu', 'flood', '8400', '5250', 'meil', '69 bridges'],
  },
  {
    id: 'amv-orr-195',
    title: '195-km Six-Lane Amaravati Outer Ring Road (ORR)',
    category: 'Other Main',
    themeCity: 'Electronics City',
    locationNode: 'NTR · Krishna · Guntur · Palnadu Orbital Belt',
    agency: 'NHAI / MoRTH & AP R&B',
    architect: '6-Lane Access-Controlled Expressway + Hilly Tunnels',
    contractors: 'NHAI Multi-Package BOT / EPC Tendering',
    costLabel: '₹16,000 – ₹24,000+ Cr National Highway Program',
    progressPct: 20,
    stage: 'Tender / Land Pooling',
    targetWindow: '2026 – 2030 Phased Packages',
    blueprintType: 'corridor',
    dimensions: {
      landOrSpan: '195 km Orbital Belt (NTR, Krishna, Guntur, Palnadu)',
      builtUpOrCapacity: '6-Lane Main Carriageway + Service Roads (120 km/h Design)',
      floorsOrStructure: '140m–150m ROW + 2 Major Krishna Bridges + Hilly Tunnels',
      fundingSource: 'Central MoRTH / NHAI + GoAP Land Support',
    },
    summary:
      'Orbital 195-km six-lane expressway circling the entire Vijayawada–Amaravati–Guntur–Tenali region with multi-level trumpet interchanges, tunnels, and two major Krishna crossings.',
    doneItems: [
      '195-km alignment & multi-district gazette notifications advanced',
      'PPP BOT package structuring & NHAI appraisal cleared',
    ],
    leftItems: [
      'Land acquisition completion, civil package awards & tunnel works',
      'Interchanges onto NH-16, NH-65 & Amaravati Seed corridors',
    ],
    subPackages: [
      { name: 'Alignment & Land Notifications', pct: 48, note: '4-district gazette progress' },
      { name: 'Civil Highway & Tunnel Packages', pct: 10, note: 'NHAI bid pipeline' },
    ],
    designVision: 'High-speed perimeter bypass diverting regional freight smoothly around Amaravati’s green core.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_SEED_ROAD,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_SEED_ROAD,
        caption: 'Multi-Lane Capital Expressway & LED Corridor Reference (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Amaravati_Seed_Access_Road_at_Dusk.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'PIB / MoRTH Highway Updates', url: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'NTR',
    officialRefLabel: 'PIB / MoRTH',
    officialRefUrl: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2',
    lat: 16.578,
    lon: 80.445,
    xPct: 18,
    yPct: 25,
    heightScore: 48,
    keywords: ['orr', 'outer ring road', '195', 'nhai', 'expressway'],
  },
  {
    id: 'amv-iconic-bridges',
    title: 'Two Iconic Krishna River Cable-Stayed Bridges',
    category: 'Other Main',
    themeCity: 'Tourism City',
    locationNode: 'Munnaluru–Mutthayipalem & Vallurupalem–Vallabhapuram',
    agency: 'APCRDA / NHAI',
    architect: 'Pillar-Less Cable-Stayed Signature Span Design',
    contractors: 'Tender & Engineering Uplift Stage',
    costLabel: 'Signature River-Crossing Bridge Packages',
    progressPct: 15,
    stage: 'Tender / Land Pooling',
    targetWindow: '2026 – 2029',
    blueprintType: 'bridge',
    dimensions: {
      landOrSpan: 'Two Long-Span Krishna River Crossings',
      builtUpOrCapacity: '6-Lane Roadway + Illuminated Pedestrian Viewing Decks',
      floorsOrStructure: 'A-Frame / Harp Cable Pylons with Pillar-Less Main Channel Span',
      fundingSource: 'GoAP / NHAI Bridge Outlay',
    },
    summary:
      'Two landmark pillar-less cable-stayed bridges across the Krishna River upgrading Amaravati’s northern gateways from Vijayawada/NTR into the Capital & ORR.',
    doneItems: [
      'Signature architectural cable-stayed redesign approved',
      'Geotechnical river-bed alignment studies across NTR–Guntur banks',
    ],
    leftItems: [
      'EPC bridge tender awards, caisson river piers & pylon cable erection',
      'Dynamic facade lighting & pedestrian viewing promenades',
    ],
    subPackages: [
      { name: 'Geotech & Architectural Uplift', pct: 45, note: 'Signature pylon design cleared' },
      { name: 'Piers, Pylons & Deck Cables', pct: 8, note: 'Tender mobilization' },
    ],
    designVision: 'Twin sculptural harp-cable pylons creating an unmistakable skyline entrance across the Krishna River.',
    conceptImage: '/media/amaravati-quantum-bridge-render.webp',
    leadPhotoUrl: WIKI_PRAKASAM,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_PRAKASAM,
        caption: 'Existing Prakasam Barrage Krishna River Crossing downstream of Iconic Bridges (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Prakasam_Barrage_from_Vijayawada_to_Guntur_2_(November_2018).jpg',
      },
      {
        url: '/media/amaravati-quantum-bridge-render.webp',
        caption: 'Iconic Krishna Cable-Stayed Bridge Target Concept (AI 3D architectural vision)',
        kind: 'AI 3D Concept',
        pageUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
        aiConcept: true,
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Signature Bridges', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'prakasam',
    realDistrictHint: 'NTR',
    officialRefLabel: 'APCRDA Bridges',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.551,
    lon: 80.495,
    xPct: 58,
    yPct: 24,
    heightScore: 76,
    keywords: ['iconic bridge', 'cable', 'krishna', 'pavitra sangamam'],
  },
  {
    id: 'amv-railway-line',
    title: 'Errupalem–Amaravati–Namburu Rail Line (57 km + 3.2 km Rail Bridge)',
    category: 'Other Main',
    themeCity: 'Sports City',
    locationNode: 'Errupalem – Krishna Crossing – Mothadaka – Namburu',
    agency: 'South Coast Railway (SCoR) / Indian Railways',
    architect: '53-Span (61m) Open-Web Steel Girder Krishna Rail Bridge',
    contractors: '4 Railway EPC Packages (incl. ₹599 Cr Pkg-4 & ₹565 Cr Bridge)',
    costLabel: '₹2,047 – ₹2,245+ Cr Sanctioned Union Railway Project',
    progressPct: 16,
    stage: 'Tender / Land Pooling',
    targetWindow: '2026 – 2029',
    blueprintType: 'bridge',
    dimensions: {
      landOrSpan: '57 – 58.1 km New Broad-Gauge Track (4 Packages)',
      builtUpOrCapacity: '3.2 – 3.38 km Krishna Bridge (53 Spans × 61m Steel Girders)',
      floorsOrStructure: 'Double-D Well Foundations + Amaravati Multimodal Station',
      fundingSource: '100% Ministry of Railways (Union Cabinet Sanctioned)',
    },
    summary:
      'Sanctioned 57-km rail corridor linking Amaravati directly onto the Howrah–Chennai & Hyderabad–Vijayawada lines via a 3.2-km 53-span Krishna River bridge and ₹599.33 Cr Package 4 (Vaddamanu–Namburu).',
    doneItems: [
      'Union Cabinet sanction (₹2,047–2,245+ Cr) & 4 EPC packages launched',
      'Land acquisition/LPS around Mothadaka + Package 4 (28.35 km) & Krishna Bridge tendered',
    ],
    leftItems: [
      'Double-D well foundations across the 3.2-km Krishna River bridge',
      'Track earthwork, electrification & Amaravati Central multimodal rail station',
    ],
    subPackages: [
      { name: 'Pkg 1–3 & 3.2 km Krishna Bridge (₹565+ Cr)', pct: 18, note: 'Land & bridge tender stages' },
      { name: 'Pkg 4 Vaddamanu–Namburu (28.35 km · ₹599 Cr)', pct: 14, note: 'EPC tender rollout late 2026' },
    ],
    designVision: 'High-speed electrified rail spine routing Vande Bharat & intercity services directly into Amaravati.',
    conceptImage: '/media/ap-vizag-coast.webp',
    leadPhotoUrl: WIKI_PRAKASAM,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_PRAKASAM,
        caption: 'Krishna River Crossing Corridor between NTR & Guntur Districts (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2',
      },
    ],
    designGalleryLinks: [
      { label: 'PIB Union Cabinet Railway Sanction', url: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2' },
    ],
    realPhotoPreset: 'amaravatiFuture',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'PIB Railways',
    officialRefUrl: 'https://www.pib.gov.in/index.aspx?reg=48&lang=2',
    lat: 16.544,
    lon: 80.436,
    xPct: 23,
    yPct: 37,
    heightScore: 52,
    keywords: ['railway', 'errupalem', 'namburu', '57 km', '3.2 km', 'scor'],
  },
  {
    id: 'amv-karakatta-spine',
    title: 'Karakatta Riverfront Bund & 5.5 km Blue-Green Linear Park',
    category: 'Civic & Heritage',
    themeCity: 'Tourism City',
    locationNode: 'Prakasam Barrage – Rayapudi Riverbank',
    agency: 'APCRDA / ADCL',
    architect: '60% Blue-Green Spine Urban Landscape',
    contractors: 'Riverbank Protection & Urban Forestry Packages',
    costLabel: 'Civic Landscape & Embankment Package',
    progressPct: 35,
    stage: 'Active Execution',
    targetWindow: '2026 – 2028',
    blueprintType: 'corridor',
    dimensions: {
      landOrSpan: '5.5 km × 1 km Central Green Spine + Riverfront Bund',
      builtUpOrCapacity: '60%+ Dedicated Blue-Green Park & Ecological Flood Buffer',
      floorsOrStructure: 'Widened Flood Bund + Cycle Loops + Sakhamuru Botanical Gardens',
      fundingSource: 'GoAP + Urban Greening Grants',
    },
    summary:
      'Strengthening & widening the Krishna Karakatta flood embankment alongside Amaravati’s signature 5.5 km × 1 km central park, cycle paths, and Sakhamuru urban botanical gardens.',
    doneItems: [
      'Central Green Spine demarcation & 250+ acre Sakhamuru central park layouts seeded',
      'Karakatta embankment widening & green nursery plantations active',
    ],
    leftItems: [
      'Continuous riverfront cycle promenade, ghats & public amphitheaters',
    ],
    subPackages: [
      { name: 'Karakatta Embankment Upgrade', pct: 42, note: 'Widening & reinforcement' },
      { name: 'Green Spine & Sakhamuru Parks', pct: 28, note: 'Plantations & walkways' },
    ],
    designVision: 'Continuous waterfront linear park shielding the capital from floods while offering free riverfront trails.',
    conceptImage: '/media/ap-amaravati-future.webp',
    leadPhotoUrl: WIKI_PRAKASAM,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_PRAKASAM,
        caption: 'Krishna Riverfront at Prakasam Barrage Anchor (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Prakasam_Barrage_from_Vijayawada_to_Guntur_2_(November_2018).jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APCRDA Blue-Green Masterplan', url: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx' },
    ],
    realPhotoPreset: 'prakasam',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APCRDA Green Infra',
    officialRefUrl: 'https://crda.ap.gov.in/apcrdav2/views/home.aspx',
    lat: 16.529,
    lon: 80.542,
    xPct: 65,
    yPct: 29,
    heightScore: 38,
    keywords: ['karakatta', 'riverfront', 'green spine', 'sakhamuru', 'park'],
  },
  {
    id: 'amv-heritage-buddhist',
    title: 'Dhyana Buddha Statue, Mahachaitya Stupa & Undavalli Heritage Circuit',
    category: 'Civic & Heritage',
    themeCity: 'Tourism City',
    locationNode: 'Amaravathi Town – Undavalli – Krishna Bank',
    agency: 'APTDC & ASI (Archaeological Survey of India)',
    architect: 'Ancient Satavahana & Vishnukundina Heritage Conservation',
    contractors: 'ASI & APTDC Heritage Works',
    costLabel: 'Heritage & Tourism Circuit Package',
    progressPct: 82,
    stage: 'Operational',
    targetWindow: 'Operational · Boat & Light Trail Expanding',
    blueprintType: 'heritage',
    dimensions: {
      landOrSpan: '2,200-Year Dhanyakataka Capital Heritage Axis',
      builtUpOrCapacity: '125-ft Dhyana Buddha + ASI Museum + 4th-Century Undavalli Caves',
      floorsOrStructure: '8-Pillar Lotus Pedestal Stature + 4-Storey Monolithic Rock Caves',
      fundingSource: 'APTDC / Swadesh Darshan & ASI',
    },
    summary:
      'Preserving 2,200-year Buddhist Dhanyakataka heritage—anchored by the 125-ft Dhyana Buddha statue, ASI Amaravati Stupa museum, and 4th-century Undavalli monolithic caves.',
    doneItems: [
      '125-ft Dhyana Buddha museum complex & Undavalli ASI site open daily',
      'Integrated into official APTDC tourism.ap.gov.in river & heritage itineraries',
    ],
    leftItems: [
      'Evening cultural light-and-sound show & Krishna ferry dock links',
    ],
    subPackages: [
      { name: 'Dhyana Buddha & ASI Stupa Museum', pct: 95, note: 'Operational daily' },
      { name: 'Undavalli & Ferry Trail Upgrades', pct: 68, note: 'APTDC tourism upgrades' },
    ],
    designVision: 'Connects 2,200-year Satavahana Buddhist architecture directly with the modern Capital’s stupa-inspired High Court.',
    conceptImage: '/media/ap-lepakshi-heritage.webp',
    leadPhotoUrl: WIKI_BUDDHA,
    leadPhotoIsReal: true,
    mediaGallery: [
      {
        url: WIKI_BUDDHA,
        caption: '125-ft Dhyana Buddha Statue overlooking the Krishna River, Amaravathi (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Dhyaan_buddha_Amaravthi.jpg',
      },
      {
        url: WIKI_UNDAVALLI,
        caption: '4th-Century Undavalli Monolithic Rock-Cut Caves, Amaravati Circuit (Wikimedia Commons)',
        kind: 'Real Site Photo',
        pageUrl: 'https://commons.wikimedia.org/wiki/File:Undavalli_Caves,_Vijayawada,_Guntur,_Andhra_Pradesh,_India_(2018)_1.jpg',
      },
    ],
    designGalleryLinks: [
      { label: 'APTDC Official Portal (tourism.ap.gov.in)', url: 'https://tourism.ap.gov.in/home' },
      { label: 'Dhyana Buddha Wikimedia Archive', url: 'https://commons.wikimedia.org/wiki/File:Dhyaan_buddha_Amaravthi.jpg' },
    ],
    realPhotoPreset: 'amaravatiStupa',
    realDistrictHint: 'Guntur',
    officialRefLabel: 'APTDC Heritage',
    officialRefUrl: 'https://tourism.ap.gov.in/home',
    lat: 16.572,
    lon: 80.358,
    xPct: 16,
    yPct: 48,
    heightScore: 60,
    keywords: ['buddha', 'stupa', 'undavalli', 'heritage', 'aptdc'],
  },
];

export const AMARAVATI_TRACKING_CADENCE: AmaravatiWeeklyCadenceItem[] = [
  {
    cadence: 'Daily Live',
    title: 'Live Amaravati Media & Official Pulse',
    detail:
      'Automatically fetches Google News RSS every 15 minutes for Amaravati CRDA tenders, Assembly/Secretariat/High Court pours, Quantum Valley, ORR, and Happy Nest updates at $0.',
    source: '/api/amaravati-tracker → Google News RSS',
  },
  {
    cadence: 'Daily Live',
    title: '08:00 AM IST Official APCRDA Portal Monitor',
    detail:
      'GitHub Actions daily collector wakes Render API to snapshot crda.ap.gov.in, ap.gov.in, apiic.in & pib.gov.in into Supabase Postgres and surfaces new official tender/GO links.',
    source: '.github/workflows/daily-apdi-collector.yml',
  },
  {
    cadence: 'Weekly Review',
    title: 'Package-by-Package Milestone & % Audit',
    detail:
      'Compare Done vs Remaining checklists across Government (10), Private/Institutional (6), and Civic/Other (6) packages, inspect architectural blueprints, or export CSV/Print Dossiers.',
    source: 'APCRDA / PIB / Admin Review Queue (/admin)',
  },
];

export const AMARAVATI_TIMELINE_PHASES: AmaravatiTimelinePhase[] = [
  {
    id: 'tl-2015',
    window: '2014 – 2016',
    title: '29-Village Land Pooling & Foster + Partners Masterplan',
    milestonePct: 12,
    summary:
      'India’s largest voluntary farmer Land Pooling Scheme (~53,748+ acres across 29 villages/habitations) established the 217 sq km capital blueprint and interim Velagapudi Secretariat.',
    keyOutputs: ['33,000+ acres pooled voluntarily from farmers', 'Foster + Partners 9 Theme Cities masterplan unveiled', 'Interim Velagapudi Secretariat built in record time'],
  },
  {
    id: 'tl-2018',
    window: '2017 – 2019',
    title: 'Foundations, E3 Seed Road & University Openings',
    milestonePct: 30,
    summary:
      'Deep raft foundations for Assembly, High Court & 5 Secretariat towers, High Court building commissioning, Undavalli 5,250-cusec flood pumps, plus VIT-AP, SRM-AP & NID AP openings.',
    keyOutputs: ['High Court functioning at Nelapadu', 'VIT-AP, SRM-AP & NID campuses admit first batches', 'MLA Quarters & E3 Seed Access Road largely built'],
  },
  {
    id: 'tl-2021',
    window: '2019 – 2024',
    title: 'Execution Pause, Cost Escalations & Judicial Continuity',
    milestonePct: 32,
    summary:
      'Core capital contracts paused during three-capital policy litigation while existing institutions (AIIMS Mangalagiri, VIT-AP, SRM-AP, High Court) continued operating and growing.',
    keyOutputs: ['High Court upheld Amaravati masterplan orders', 'AIIMS Mangalagiri 960-bed campus operationalized', 'Happy Nest & Secretariat towers placed on hold'],
  },
  {
    id: 'tl-2025',
    window: '2024 – 2026',
    title: 'Grand Relaunch, ₹41k+ Cr Credit Lines & Quantum Foundation',
    milestonePct: 50,
    summary:
      '119 capital works (~₹64k–66.8k Cr scope) revived with World Bank, ADB, HUDCO & NABARD financing; MLA Quarters handed over (100%); Quantum Valley (IBM 156-qubit + L&T Twin Towers) kicked off Feb 2026.',
    keyOutputs: ['MLA Quarters 288 flats handed over (100%)', '₹3,673 Cr 5-Secretariat civil awards to NCC/Shapoorji/L&T', 'Quantum Valley Twin Towers ₹1,002 Cr awarded to L&T'],
  },
  {
    id: 'tl-2028',
    window: '2027 – 2028 Target',
    title: 'Trunk Grid, High Court (52 Halls), Secretariat & LPS Completion',
    milestonePct: 88,
    summary:
      'Staged target completion of the 350-km arterial road grid (Mar–Apr 2027), Permanent High Court, Secretariat HoD Towers, 8,400-cusec flood grid, LPS Zones & Happy Nest handover.',
    keyOutputs: ['350-km E/N Trunk Grid substantial completion (2027)', 'Happy Nest 1,200 flats & AIS Villas handover', '69 Kondaveeti/Pala Vagu bridges + Railway & ORR advance'],
  },
];

export const AMARAVATI_POOLED_VILLAGES: AmaravatiPooledVillage[] = [
  { id: 'v-01', name: 'Velagapudi', mandal: 'Thullur', lpsZone: 'Zone 1 / Core Axis', themeCity: 'Government City', highlight: 'Legislative Assembly, Interim Secretariat & 5 Secretariat Towers spine' },
  { id: 'v-02', name: 'Nelapadu', mandal: 'Thullur', lpsZone: 'Zone 2 / Justice', themeCity: 'Justice City', highlight: 'Permanent High Court (52 halls), MLA Quarters & Happy Nest (12 towers)' },
  { id: 'v-03', name: 'Rayapudi', mandal: 'Thullur', lpsZone: 'Zone 3 / Riverfront', themeCity: 'Government City', highlight: 'AIS / IAS Officers Quarters, Principal Secretary Villas & Karakatta riverfront' },
  { id: 'v-04', name: 'Mandadam', mandal: 'Thullur', lpsZone: 'Zone 4 / Finance', themeCity: 'Finance City', highlight: 'Secretariat central spine, BFSI plots & Quantum corridor link' },
  { id: 'v-05', name: 'Thullur (HQ)', mandal: 'Thullur', lpsZone: 'Zone 5 / Hub', themeCity: 'Finance City', highlight: 'Mandal headquarters, APCRDA field offices & commercial hub' },
  { id: 'v-06', name: 'Inavolu (Ainavolu)', mandal: 'Thullur', lpsZone: 'Zone 6 / Knowledge', themeCity: 'Knowledge City', highlight: 'VIT-AP University 100+ acre campus & E-grid arterials' },
  { id: 'v-07', name: 'Sakhamuru', mandal: 'Thullur', lpsZone: 'Zone 7 / Park', themeCity: 'Knowledge City', highlight: 'NID Andhra Pradesh permanent campus & Sakhamuru 250-acre Central Park' },
  { id: 'v-08', name: 'Uddandarayunipalem', mandal: 'Thullur', lpsZone: 'Zone 1 / Foundation', themeCity: 'Government City', highlight: '2015 Capital Foundation Pavilion & Krishna riverfront zone' },
  { id: 'v-09', name: 'Lingayapalem', mandal: 'Thullur', lpsZone: 'Zone 2 / River', themeCity: 'Sports City', highlight: 'Seed Access corridor & riverfront athletic hub' },
  { id: 'v-10', name: 'Malkapuram', mandal: 'Thullur', lpsZone: 'Zone 8 / LPS', themeCity: 'Finance City', highlight: 'LPS returnable farmer residential & commercial layouts' },
  { id: 'v-11', name: 'Venkatapalem', mandal: 'Thullur', lpsZone: 'Zone 9 / East Gate', themeCity: 'Tourism City', highlight: 'Seed Access Road entry & Sri Venkateswara Temple (TTD)' },
  { id: 'v-12', name: 'Ananthavaram', mandal: 'Thullur', lpsZone: 'Zone 10 / Media', themeCity: 'Media City', highlight: 'Creative/media city reserve & hilltop green belt' },
  { id: 'v-13', name: 'Abbarajupalem', mandal: 'Thullur', lpsZone: 'Zone 8 / West', themeCity: 'Sports City', highlight: 'North-western trunk road & LPS layouts' },
  { id: 'v-14', name: 'Borupalem', mandal: 'Thullur', lpsZone: 'Zone 8 / West', themeCity: 'Sports City', highlight: 'Sports & riverfront eco-park reserves' },
  { id: 'v-15', name: 'Dondapadu', mandal: 'Thullur', lpsZone: 'Zone 9 / West', themeCity: 'Sports City', highlight: 'Amaravati western ring & LPS neighborhood grids' },
  { id: 'v-16', name: 'Kondamarajupalem', mandal: 'Thullur', lpsZone: 'Zone 10 / South', themeCity: 'Media City', highlight: 'Residential LPS grid & Kondaveeti canal alignment' },
  { id: 'v-17', name: 'Nekkallu', mandal: 'Thullur', lpsZone: 'Zone 11 / South', themeCity: 'Media City', highlight: 'Institutional buffer & E-grid southern link' },
  { id: 'v-18', name: 'Pichukalapalem', mandal: 'Thullur', lpsZone: 'Zone 11 / South', themeCity: 'Electronics City', highlight: 'Southern highway interface & industrial residential plots' },
  { id: 'v-19', name: 'Neerukonda', mandal: 'Mangalagiri', lpsZone: 'Zone 12 / Edu', themeCity: 'Knowledge City', highlight: 'SRM University-AP (200 acres), Kondaveeti reservoir & hill park' },
  { id: 'v-20', name: 'Kuragallu', mandal: 'Mangalagiri', lpsZone: 'Zone 12 / Edu', themeCity: 'Knowledge City', highlight: 'Amrita Vishwa Vidyapeetham & university corridor' },
  { id: 'v-21', name: 'Krishnayapalem', mandal: 'Mangalagiri', lpsZone: 'Zone 12A / East', themeCity: 'Electronics City', highlight: 'Kondaveeti Vagu drainage corridor & Seed Access intersection' },
  { id: 'v-22', name: 'Nidamarru', mandal: 'Mangalagiri', lpsZone: 'Zone 12A / Tech', themeCity: 'Health City', highlight: 'AIIMS Mangalagiri corridor & NH-16 southern gateway' },
  { id: 'v-23', name: 'Nowluru', mandal: 'Mangalagiri', lpsZone: 'Zone 12A / Health', themeCity: 'Health City', highlight: 'High-density medical, residential & IT office zones' },
  { id: 'v-24', name: 'Yerrabalem', mandal: 'Mangalagiri', lpsZone: 'Zone 12A / Health', themeCity: 'Health City', highlight: 'Mangalagiri–Vijayawada highway urban expansion node' },
  { id: 'v-25', name: 'Bethapudi', mandal: 'Mangalagiri', lpsZone: 'Zone 12A / Tech', themeCity: 'Electronics City', highlight: 'Electronics & logistics park zone near NH-16' },
  { id: 'v-26', name: 'Undavalli', mandal: 'Tadepalle', lpsZone: 'River Gate / East', themeCity: 'Tourism City', highlight: '4th-century Undavalli Caves, 5,250-cusec Flood Pumps & Prakasam Barrage link' },
  { id: 'v-27', name: 'Penumaka', mandal: 'Tadepalle', lpsZone: 'River Gate / East', themeCity: 'Tourism City', highlight: 'Karakatta riverfront road & Vijayawada entry bridge corridor' },
  { id: 'v-28', name: 'Tadepalle Buffer', mandal: 'Tadepalle', lpsZone: 'Eastern Gateway', themeCity: 'Tourism City', highlight: 'Kanakadurga Varadhi / NH-16 entry into Capital Region' },
  { id: 'v-29', name: 'Mothadaka / Transit Node', mandal: 'Tadepalle', lpsZone: 'Rail & ORR Belt', themeCity: 'Electronics City', highlight: 'Amaravati Broad-Gauge Rail alignment & ORR interchange reserve' },
];
