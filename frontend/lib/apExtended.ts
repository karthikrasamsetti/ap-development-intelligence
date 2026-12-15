export interface CitizenScheme {
  id: string;
  name: string;
  nameTe: string;
  audience: 'Farmers' | 'Students & Youth' | 'Women' | 'MSMEs & Industry' | 'Households & Seniors';
  benefit: string;
  eligibility: string;
  steps: string[];
  portalUrl: string;
  districts: 'Statewide' | string[];
}

export interface FestivalEvent {
  id: string;
  name: string;
  month: string;
  district: string;
  category: 'Spiritual' | 'Cultural' | 'Eco & Nature' | 'Harvest';
  description: string;
  officialUrl: string;
}

export const AP_CITIZEN_SCHEMES: CitizenScheme[] = [
  {
    id: 'sch-annadata',
    name: 'Annadata Sukhibhava (Farmer Investment Support)',
    nameTe: 'అన్నదాత సుఖీభవ',
    audience: 'Farmers',
    benefit: 'Direct seasonal input & cultivation financial support integrated with PM-KISAN.',
    eligibility: 'Eligible landholding & tenant farmer families registered under AP Agriculture e-Crop/Webland.',
    steps: ['Verify Aadhaar & Webland/e-Crop KYC at Rythu Seva Kendra', 'Confirm bank NPCI linkage', 'Track disbursement status on official AP portal'],
    portalUrl: 'https://ap.gov.in/',
    districts: 'Statewide',
  },
  {
    id: 'sch-talliki',
    name: 'Talliki Vandanam (Education Support)',
    nameTe: 'తల్లికి వందనం',
    audience: 'Students & Youth',
    benefit: 'Annual financial assistance per school-going child (Classes 1–12) to prevent dropouts.',
    eligibility: 'Families meeting income & attendance criteria with children enrolled in recognized AP schools.',
    steps: ['Verify student APAAR/UID & school attendance record', 'Submit household verification at Grama/Ward Sachivalayam'],
    portalUrl: 'https://ap.gov.in/',
    districts: 'Statewide',
  },
  {
    id: 'sch-deepam',
    name: 'Deepam 2.0 (Free LPG Cylinders)',
    nameTe: 'దీపం 2.0 ఉచిత గ్యాస్',
    audience: 'Women',
    benefit: 'Three free domestic LPG cylinder refills per year with direct DBT subsidy reimbursement.',
    eligibility: 'Eligible AP white ration card households with active domestic LPG connection and e-KYC.',
    steps: ['Complete LPG e-KYC with gas distributor', 'Book refill normally; subsidy credits within 48 hours of delivery'],
    portalUrl: 'https://ap.gov.in/',
    districts: 'Statewide',
  },
  {
    id: 'sch-ntr-bharosa',
    name: 'NTR Bharosa Social Security Pensions',
    nameTe: 'ఎన్టీఆర్ భరోసా పింఛన్లు',
    audience: 'Households & Seniors',
    benefit: 'Enhanced monthly pension (₹4,000 for elderly/widows/toddy tappers/weavers; ₹6,000–₹15,000 for PwD & chronic care).',
    eligibility: 'Senior citizens (60+), persons with disabilities, widows, and vulnerable occupational categories.',
    steps: ['Apply through Grama/Ward Sachivalayam with Aadhaar & income/disability certificate', 'Doorstep disbursement on the 1st of every month'],
    portalUrl: 'https://ap.gov.in/',
    districts: 'Statewide',
  },
  {
    id: 'sch-stree-shakti',
    name: 'SHG & Women Entrepreneurship Micro-Credit (MEPMA / SERP)',
    nameTe: 'మహిళా స్వయం సహాయక సంఘాల రుణాలు',
    audience: 'Women',
    benefit: 'Zero/low-interest bank linkage, Lakhpati Didi enterprise support & DWCRA product marketing.',
    eligibility: 'Registered women Self-Help Groups (SERP rural / MEPMA urban) across all 28 AP districts.',
    steps: ['Enroll in local VO/SHG cluster', 'Submit micro-enterprise DPR via Mandal Mahila Samakhya'],
    portalUrl: 'https://ap.gov.in/',
    districts: 'Statewide',
  },
  {
    id: 'sch-industrial-msme',
    name: 'AP Industrial Development & MSME Policy 4.0 (2024–29)',
    nameTe: 'ఏపీ పారిశ్రామిక & ఎంఎస్ఎంఈ పాలసీ 4.0',
    audience: 'MSMEs & Industry',
    benefit: 'Capital subsidies, power reimbursement, SGST incentives, and plug-and-play APIIC plots across 175 constituency parks.',
    eligibility: 'New MSMEs, startups, clean-tech, food-processing, and large manufacturing investors in AP.',
    steps: ['Register on AP Single Desk Portal', 'Select APIIC industrial park or constituency park plot', 'Apply for stage-linked incentives'],
    portalUrl: 'https://apiic.in/',
    districts: 'Statewide',
  },
];

export const AP_ECONOMY_METRICS = {
  gsdpSectors: [
    { sector: 'Agriculture, Aquaculture & Allied', sharePct: 34, note: '#1 in India in Aquaculture, Chilli, Mango & Micro-irrigation' },
    { sector: 'Services, IT, Tourism & Trade', sharePct: 43, note: 'Vizag AI/IT, Tirupati hospitality, ports & rail logistics' },
    { sector: 'Industry, Pharma, Auto & Energy', sharePct: 23, note: 'Vizag-Anakapalli pharma, Sri City electronics, Kia auto, Green H2' },
  ],
  corridors: [
    { name: 'Visakhapatnam–Chennai Industrial Corridor (VCIC)', nodes: ['Visakhapatnam', 'Anakapalli', 'Kakinada', 'Guntur', 'Tirupati'], focus: 'Pharma, Petrochemicals, Electronics & Maritime' },
    { name: 'Chennai–Bengaluru Industrial Corridor (CBIC)', nodes: ['Tirupati', 'Sri Potti Sriramulu Nellore', 'Chittoor'], focus: 'EVs, Aerospace, Sri City SEZ & Krishnapatnam Port' },
    { name: 'Hyderabad–Bengaluru Industrial Corridor (HBIC)', nodes: ['Kurnool', 'Nandyal', 'Anantapur', 'Sri Sathya Sai'], focus: 'Orvakal Drone City, Solar/Pumped Hydro & Auto' },
  ],
  irrigationProjects: [
    { name: 'Polavaram Multipurpose Project', river: 'Godavari', districts: ['Polavaram', 'Eluru', 'East Godavari', 'Visakhapatnam'], impact: '2.91L hectares irrigation + 960 MW power + Vizag water supply' },
    { name: 'Poola Subbaiah Veligonda Project', river: 'Krishna', districts: ['Markapuram', 'Prakasam', 'Sri Potti Sriramulu Nellore'], impact: '4.47L acres drought-prone upland irrigation across Markapuram & Prakasam' },
    { name: 'Handri-Neeva & Galeru-Nagari Sujala Sravanthi', river: 'Krishna', districts: ['Kurnool', 'Anantapur', 'Sri Sathya Sai', 'YSR Kadapa', 'Chittoor'], impact: 'Rayalaseema drinking water & micro-irrigation network' },
  ],
  cleanEnergyTargets: [
    { label: 'Green Hydrogen Commitments', value: '₹2.2L Cr', detail: '1.26 MMTPA target · ~92,000 projected jobs' },
    { label: 'Green Energy Corridor', value: '48.8 GW', detail: 'Solar, wind & pumped-storage hydro across Rayalaseema & coast' },
    { label: 'Electrolyser Manufacturing', value: '2 GW', detail: 'Linked to Pudimadaka, Kakinada & coastal export ports' },
    { label: 'Swarna Andhra 2047 Goal', value: '$2.4T GSDP', detail: '15% annual growth trajectory via P4 model' },
  ],
};

export const AP_FESTIVALS: FestivalEvent[] = [
  { id: 'fest-sankranti', name: 'Makar Sankranti & Prabhalu Teertham', month: 'January', district: 'Dr. B.R. Ambedkar Konaseema', category: 'Harvest', description: 'Iconic 3-day harvest celebration featuring Jaggannathota Prabhalu processions across Konaseema coconut groves and Bhogi-Kanuma traditions statewide.', officialUrl: 'https://tourism.ap.gov.in/home' },
  { id: 'fest-flamingo', name: 'Pulicat Flamingo Festival', month: 'January', district: 'Tirupati', category: 'Eco & Nature', description: 'Annual birding & cultural festival celebrating thousands of migratory flamingos at Pulicat Lake and Nelapattu Sanctuary.', officialUrl: 'https://tourism.ap.gov.in/home' },
  { id: 'fest-ugadi', name: 'Telugu Ugadi (New Year)', month: 'March / April', district: 'Guntur', category: 'Cultural', description: 'Traditional Panchanga Sravanam, Ugadi Pachadi, and literary kavi sammelanams celebrated across all 28 districts.', officialUrl: 'https://tourism.ap.gov.in/home' },
  { id: 'fest-brahmotsavam', name: 'Tirumala Sri Vari Brahmotsavams', month: 'September / October', district: 'Tirupati', category: 'Spiritual', description: 'Nine-day grand Garuda Seva and chariot festival drawing pilgrims worldwide to Tirumala hills.', officialUrl: 'https://tourism.ap.gov.in/home' },
  { id: 'fest-karthika', name: 'Karthika Maasam Pancharamalu', month: 'November', district: 'Kakinada', category: 'Spiritual', description: 'Sacred month of Shiva pilgrimage across the five Pancharama Kshetras and Godavari/Krishna river lamps.', officialUrl: 'https://tourism.ap.gov.in/home' },
  { id: 'fest-visakha', name: 'Visakha Utsav & Araku Balloon/Coffee Fest', month: 'December / January', district: 'Visakhapatnam', category: 'Cultural', description: 'Beach carnivals on RK Beach paired with tribal Dhimsa dance and coffee showcases in Araku Valley.', officialUrl: 'https://tourism.ap.gov.in/home' },
];

export const TELUGU_LABELS: Record<string, string> = {
  'AP Portal & Atlas': 'ఏపీ పోర్టల్ & అట్లాస్',
  'AP Encyclopedia': 'ఏపీ విజ్ఞాన సర్వస్వం',
  'Constituencies & Votes': 'నియోజకవర్గాలు & ఎన్నికలు',
  'AP Tourism (APTDC)': 'ఏపీ పర్యాటకం (APTDC)',
  'AI Agents Studio': 'ఏఐ ఏజెంట్ల స్టూడియో',
  'Districts (28)': '28 జిల్లాలు',
  'Satellite District Map': 'శాటిలైట్ జిల్లా మ్యాప్',
  'Compare Districts': 'జిల్లాల పోలిక',
  'Future AP 2047': 'స్వర్ణ ఆంధ్ర @ 2047',
  'Economy & Corridors': 'ఆర్థిక వ్యవస్థ & పోర్టులు',
  'Government Schemes': 'ప్రభుత్వ పథకాలు',
  'Investments & MoUs': 'పెట్టుబడులు & ఒప్పందాలు',
  'Infrastructure & Projects': 'మౌలిక సదుపాయాలు',
  'Public Impact': 'ప్రజా ప్రభావం',
  'Policies & Opportunities': 'విధానాలు & అవకాశాలు',
  'Latest News Pulse': 'తాజా వార్తలు',
  'Events & Summits': 'సదస్సులు & కార్యక్రమాలు',
  'Daily AP Briefing': 'రోజువారీ ఏపీ బ్రీఫింగ్',
  'Ask AP Search': 'ఏపీ శోధన',
  'Source Library': 'ఆధారాల గ్రంథాలయం',
  'Analytics Hub (7 Charts)': 'విశ్లేషణ హబ్ (7 చార్టులు)',
  '3D Horizon Skyline': '3D హోరిజోన్ స్కైలైన్',
  'Weather & Climate Radar': 'వాతావరణ & గాలి రాడార్',
  'Reservoirs & Water Grid': 'జలాశయాలు & నీటి గ్రిడ్',
  'AI Impact Lab & Quiz': 'ఏఐ ఇంపాక్ట్ ల్యాబ్ & క్విజ్',
  'Research Notebook': 'పరిశోధనా నోట్‌బుక్',
  'Data Sources & Flow': 'డేటా వనరులు & ప్రవాహం',
  'AP Visual Atlas': 'ఏపీ లైవ్ ఫోటో అట్లాస్',
  'APDI Highlights & Tour': 'ఏపీడీఐ ముఖ్యాంశాలు & టూర్',
  'AP Directory & Towns': 'ఏపీ పట్టణాలు, హైవేలు & చిహ్నాలు',
  '50% Delimitation (263/38)': '50% డీలిమిటేషన్ (263 MLA / 38 MP)',
  'History, Present & Future AP in one Atlas.': 'చరిత్ర, వర్తమానం & భవిష్యత్ ఆంధ్రప్రదేశ్.',
  'Real Satellite Map': 'లైవ్ శాటిలైట్ మ్యాప్',
  'All 28 Districts': 'అన్ని 28 జిల్లాలు',
  'District Crop, Soil & Allied Atlas': 'జిల్లాల పంటలు, నేలలు & అనుబంధ రంగం',
  'Live Photography': 'లైవ్ ఫోటోగ్రఫీ',
};

export const DISTRICT_TELUGU: Record<string, string> = {
  'Alluri Sitharama Raju': 'అల్లూరి సీతారామరాజు',
  Anakapalli: 'అనకాపల్లి',
  Anantapur: 'అనంతపురం',
  Annamayya: 'అన్నమయ్య',
  Bapatla: 'బాపట్ల',
  Chittoor: 'చిత్తూరు',
  'Dr. B.R. Ambedkar Konaseema': 'డా. బి.ఆర్. అంబేద్కర్ కోనసీమ',
  'East Godavari': 'తూర్పు గోదావరి',
  Eluru: 'ఏలూరు',
  Guntur: 'గుంటూరు',
  Kakinada: 'కాకినాడ',
  Krishna: 'కృష్ణా',
  Kurnool: 'కర్నూలు',
  Markapuram: 'మార్కాపురం',
  NTR: 'ఎన్టీఆర్',
  Nandyal: 'నంద్యాల',
  Palnadu: 'పల్నాడు',
  'Parvathipuram Manyam': 'పార్వతీపురం మన్యం',
  Polavaram: 'పోలవరం',
  Prakasam: 'ప్రకాశం',
  'Sri Potti Sriramulu Nellore': 'శ్రీ పొట్టి శ్రీరాములు నెల్లూరు',
  'Sri Sathya Sai': 'శ్రీ సత్యసాయి',
  Srikakulam: 'శ్రీకాకుళం',
  Tirupati: 'తిరుపతి',
  Visakhapatnam: 'విశాఖపట్నం',
  Vizianagaram: 'విజయనగరం',
  'West Godavari': 'పశ్చిమ గోదావరి',
  'YSR Kadapa': 'వైఎస్ఆర్ కడప',
};
