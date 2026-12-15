export interface PioneerEntry {
  id: string;
  name: string;
  era: string;
  district: string;
  domain: 'Freedom & Statehood' | 'Literature & Arts' | 'Science & Space' | 'Governance & Reform';
  contribution: string;
}

export interface UniversityEntry {
  id: string;
  name: string;
  district: string;
  city: string;
  kind: 'Institute of National Importance' | 'Central / State University' | 'Private Research University' | 'IIIT / Technical';
  focus: string;
}

export interface FoodCraftEntry {
  id: string;
  name: string;
  kind: 'GI Craft & Handloom' | 'Culinary Icon';
  district: string;
  origin: string;
  note: string;
}

export interface GanttProject {
  id: string;
  title: string;
  district: string;
  window: string;
  progressPct: number;
  status: string;
  milestone: string;
}

export const AP_PIONEERS: PioneerEntry[] = [
  { id: 'pio-sriramulu', name: 'Amarajeevi Potti Sriramulu', era: '1901 – 1952', district: 'Sri Potti Sriramulu Nellore', domain: 'Freedom & Statehood', contribution: 'Sacrificed his life through a 56-day fast, leading to the creation of Andhra State on 1 October 1953—India’s first linguistic state.' },
  { id: 'pio-pingali', name: 'Pingali Venkayya', era: '1876 – 1963', district: 'Krishna', domain: 'Freedom & Statehood', contribution: 'Freedom fighter and geographer from Bhatlapenumarru who designed the foundational Indian National Flag presented in Vijayawada (1921).' },
  { id: 'pio-alluri', name: 'Alluri Sitarama Raju', era: '1897 – 1924', district: 'Alluri Sitharama Raju', domain: 'Freedom & Statehood', contribution: 'Led the armed 1922–24 Rampa Rebellion across the Eastern Ghats defending tribal forest rights against British colonial rule.' },
  { id: 'pio-prakasam', name: 'Tanguturi Prakasam Pantulu (“Andhra Kesari”)', era: '1872 – 1957', district: 'Prakasam', domain: 'Governance & Reform', contribution: 'Fearless Simon Commission protester and first Chief Minister of Andhra State (1953) with Kurnool as capital.' },
  { id: 'pio-kandukuri', name: 'Kandukuri Veeresalingam Pantulu', era: '1848 – 1919', district: 'East Godavari', domain: 'Governance & Reform', contribution: 'Father of the Telugu Renaissance in Rajahmundry—championed women’s education, widow remarriage, and modern Telugu prose.' },
  { id: 'pio-gurajada', name: 'Gurajada Apparao', era: '1862 – 1915', district: 'Vizianagaram', domain: 'Literature & Arts', contribution: 'Author of landmark social play Kanyasulkam and “Desamunu Preminchumanna”, pioneering spoken-word Telugu literature.' },
  { id: 'pio-annamayya', name: 'Tallapaka Annamacharya', era: '1408 – 1503', district: 'Annamayya', domain: 'Literature & Arts', contribution: 'Padakavita Pitamaha—composed 32,000+ sankirtanas in praise of Lord Venkateswara of Tirumala.' },
  { id: 'pio-nannaya', name: 'Adi Kavi Nannaya Bhattaraka', era: '11th Century CE', district: 'East Godavari', domain: 'Literature & Arts', contribution: 'Court poet of Eastern Chalukya king Rajaraja Narendra who began the Andhra Mahabharatamu, earning the title Adi Kavi.' },
  { id: 'pio-subbarow', name: 'Dr. Yellapragada Subbarow', era: '1895 – 1948', district: 'West Godavari', domain: 'Science & Space', contribution: 'Biochemist born in Bhimavaram who discovered ATP’s role as cellular energy, folic acid, and methotrexate.' },
  { id: 'pio-crrao', name: 'Prof. C. R. Rao (Calyampudi Radhakrishna Rao)', era: '1920 – 2023', district: 'NTR', domain: 'Science & Space', contribution: 'Legendary statistician behind the Cramér–Rao bound and Rao–Blackwell theorem; educated at Andhra University.' },
  { id: 'pio-shar', name: 'Satish Dhawan & Sriharikota Pioneers', era: '1971 – Present', district: 'Tirupati', domain: 'Science & Space', contribution: 'Transformed Sriharikota barrier island (SDSC SHAR) into India’s orbital spaceport launching Chandrayaan, Mangalyaan, and Aditya-L1.' },
  { id: 'pio-ntr', name: 'Nandamuri Taraka Rama Rao (NTR)', era: '1923 – 1996', district: 'Krishna', domain: 'Governance & Reform', contribution: 'Iconic Telugu cultural figure and three-time Chief Minister who championed regional self-respect and welfare reforms.' },
];

export const AP_UNIVERSITIES: UniversityEntry[] = [
  { id: 'uni-iittp', name: 'IIT Tirupati', district: 'Tirupati', city: 'Yerpedu / Tirupati', kind: 'Institute of National Importance', focus: 'Engineering, AI, Semiconductors & Space Systems' },
  { id: 'uni-iisertp', name: 'IISER Tirupati', district: 'Tirupati', city: 'Tirupati', kind: 'Institute of National Importance', focus: 'Pure Sciences, Biology, Physics & Quantum Research' },
  { id: 'uni-iimv', name: 'IIM Visakhapatnam', district: 'Visakhapatnam', city: 'Gambheeram', kind: 'Institute of National Importance', focus: 'Management, Digital Analytics & Public Policy' },
  { id: 'uni-aiims', name: 'AIIMS Mangalagiri', district: 'Guntur', city: 'Mangalagiri', kind: 'Institute of National Importance', focus: 'Tertiary Healthcare, Medical Research & Nursing' },
  { id: 'uni-nitap', name: 'NIT Andhra Pradesh', district: 'West Godavari', city: 'Tadepalligudem', kind: 'Institute of National Importance', focus: 'Core Engineering & Industrial Tech' },
  { id: 'uni-iiitdm', name: 'IIITDM Kurnool', district: 'Kurnool', city: 'Jagannathagattu', kind: 'Institute of National Importance', focus: 'Design, Manufacturing, Drones & Robotics' },
  { id: 'uni-au', name: 'Andhra University (Est. 1926)', district: 'Visakhapatnam', city: 'Visakhapatnam', kind: 'Central / State University', focus: 'Marine Sciences, Engineering, Law & Sciences' },
  { id: 'uni-svu', name: 'Sri Venkateswara University', district: 'Tirupati', city: 'Tirupati', kind: 'Central / State University', focus: 'Sciences, Humanities & Atmospheric Studies' },
  { id: 'uni-anu', name: 'Acharya Nagarjuna University', district: 'Guntur', city: 'Guntur / Amaravati', kind: 'Central / State University', focus: 'Arts, Sciences, Pharmacy & Buddhist Studies' },
  { id: 'uni-jntuk', name: 'JNTU Kakinada', district: 'Kakinada', city: 'Kakinada', kind: 'Central / State University', focus: 'Engineering, Petroleum & Coastal Tech' },
  { id: 'uni-jntua', name: 'JNTU Anantapur', district: 'Anantapur', city: 'Anantapur', kind: 'Central / State University', focus: 'Engineering, Renewable Energy & Manufacturing' },
  { id: 'uni-cuap', name: 'Central University of Andhra Pradesh', district: 'Anantapur', city: 'Anantapur', kind: 'Central / State University', focus: 'Economics, Data Science & Humanities' },
  { id: 'uni-iiitsc', name: 'IIIT Sri City', district: 'Tirupati', city: 'Sri City', kind: 'IIIT / Technical', focus: 'Computer Science, AI & Electronics' },
  { id: 'uni-rgukt-nuz', name: 'RGUKT IIIT Nuzvid & RK Valley', district: 'Eluru', city: 'Nuzvid / Idupulapaya', kind: 'IIIT / Technical', focus: '6-Year Integrated Rural Tech Talent Pipeline' },
  { id: 'uni-vit-srm', name: 'VIT-AP & SRM University-AP', district: 'Guntur', city: 'Amaravati', kind: 'Private Research University', focus: 'AI, Quantum Computing, Startups & Global Research' },
];

export const AP_FOOD_CRAFT_TRAIL: FoodCraftEntry[] = [
  { id: 'fc-pootha', name: 'Atreyapuram Pootharekulu (GI)', kind: 'Culinary Icon', district: 'Dr. B.R. Ambedkar Konaseema', origin: 'Atreyapuram', note: 'Wafer-thin rice starch paper folded with ghee, jaggery, and dry fruits.' },
  { id: 'fc-bandar', name: 'Bandar Laddu (GI)', kind: 'Culinary Icon', district: 'Krishna', origin: 'Machilipatnam', note: 'Melt-in-mouth besan & jaggery sweet originating in coastal Krishna.' },
  { id: 'fc-tirupati', name: 'Tirupati Laddu (GI)', kind: 'Culinary Icon', district: 'Tirupati', origin: 'Tirumala', note: 'Sacred prasadam of Sri Venkateswara Swamy Temple.' },
  { id: 'fc-guntur-chilli', name: 'Guntur Sannam Chilli (GI)', kind: 'Culinary Icon', district: 'Guntur', origin: 'Guntur Yard', note: 'World-renowned pungent red chilli driving Asian spice exports.' },
  { id: 'fc-araku-coffee', name: 'Araku Valley Arabica Coffee (GI)', kind: 'Culinary Icon', district: 'Alluri Sitharama Raju', origin: 'Araku & Chintapalli', note: 'Single-origin organic tribal shade-grown coffee.' },
  { id: 'fc-kondapalli', name: 'Kondapalli Wooden Toys (GI)', kind: 'GI Craft & Handloom', district: 'NTR', origin: 'Kondapalli', note: 'Hand-carved Tella Poniki wood figurines painted in natural dyes.' },
  { id: 'fc-etikoppaka', name: 'Etikoppaka Lacquerware (GI)', kind: 'GI Craft & Handloom', district: 'Anakapalli', origin: 'Etikoppaka', note: 'Turned Ankudu wood toys finished with natural vegetable lacquer.' },
  { id: 'fc-bobbili', name: 'Bobbili Veena (GI)', kind: 'GI Craft & Handloom', district: 'Vizianagaram', origin: 'Bobbili', note: 'Single-piece jackfruit wood Saraswati Veena crafted since the 17th century.' },
  { id: 'fc-dharmavaram', name: 'Dharmavaram Silk Sarees (GI)', kind: 'GI Craft & Handloom', district: 'Sri Sathya Sai', origin: 'Dharmavaram', note: 'Rich bridal mulberry silk weaves with broad temple borders.' },
  { id: 'fc-mangalagiri', name: 'Mangalagiri Sarees & Fabrics (GI)', kind: 'GI Craft & Handloom', district: 'Guntur', origin: 'Mangalagiri', note: 'Fine combed cotton with signature Nizam zari borders.' },
  { id: 'fc-uppada', name: 'Uppada Jamdani Silk (GI)', kind: 'GI Craft & Handloom', district: 'Kakinada', origin: 'Uppada', note: 'Gossamer handwoven silk-cotton muslin with inlaid geometric motifs.' },
  { id: 'fc-ponduru', name: 'Ponduru Fine Khadi', kind: 'GI Craft & Handloom', district: 'Srikakulam', origin: 'Ponduru', note: 'Ultra-fine hand-spun hill-cotton khadi admired by Mahatma Gandhi.' },
];

export const FUTURE_GANTT_MILESTONES: GanttProject[] = [
  { id: 'g-bhogapuram', title: 'Bhogapuram International Airport (Alluri Sitarama Raju)', district: 'Vizianagaram', window: '2025 – 2026', progressPct: 92, status: 'Inaugurated / Aero-City Scaling', milestone: '3,800m Code 4E runway operational; MRO & semiconductor corridor scaling.' },
  { id: 'g-quantum', title: 'Amaravati Quantum Valley Centre', district: 'Guntur', window: '2026 – 2028', progressPct: 38, status: 'Foundation Laid (Feb 2026)', milestone: 'IBM/TCS/L&T National Quantum Mission campus under construction.' },
  { id: 'g-amaravati', title: 'Amaravati Blue-Green Capital Phase-1 Trunk Infra', district: 'Guntur', window: '2025 – 2028', progressPct: 48, status: 'Active Construction', milestone: 'Secretariat, Judicial complex, arterial roads & Krishna riverfront.' },
  { id: 'g-google-ai', title: 'Google $15B Vizag AI Data Center & Subsea Hub', district: 'Visakhapatnam', window: '2026 – 2030', progressPct: 26, status: 'Approved / Land & Subsea Prep', milestone: '600-acre gigawatt AI hub + America-India Connect cable gateway.' },
  { id: 'g-polavaram', title: 'Polavaram Multipurpose National Project', district: 'Polavaram', window: '2025 – 2027', progressPct: 76, status: 'Diaphragm Wall & Spillway Phase', milestone: '960 MW hydropower + 2.91L hectare Godavari irrigation stabilization.' },
  { id: 'g-hydrogen', title: 'AP Green Hydrogen Valley & 48.8 GW Corridor', district: 'Anakapalli', window: '2025 – 2029', progressPct: 34, status: '₹2.2L Cr Commitments Grounding', milestone: 'NTPC Pudimadaka hub, 2 GW electrolyser unit & pumped hydro storage.' },
  { id: 'g-ports', title: 'Mulapeta, Machilipatnam & Ramayapatnam Greenfield Ports', district: 'Srikakulam', window: '2025 – 2028', progressPct: 58, status: 'Berth & Breakwater Works', milestone: 'Coastal export gateways integrated with green ammonia & industrial parks.' },
];

export const AP_RIVER_PATHS: Array<{ name: string; color: string; points: [number, number][] }> = [
  {
    name: 'Godavari River Basin',
    color: '#38bdf8',
    points: [
      [80.92, 17.66],
      [81.36, 17.46],
      [81.65, 17.28],
      [81.77, 17.01],
      [81.95, 16.73],
      [82.31, 16.64],
    ],
  },
  {
    name: 'Krishna River Basin',
    color: '#60a5fa',
    points: [
      [78.20, 15.98],
      [78.87, 16.08],
      [79.31, 16.57],
      [80.12, 16.62],
      [80.52, 16.52],
      [80.62, 16.50],
      [80.95, 15.96],
    ],
  },
  {
    name: 'Pennar River Basin',
    color: '#7dd3fc',
    points: [
      [77.52, 14.32],
      [77.98, 14.78],
      [78.29, 14.81],
      [78.82, 14.48],
      [79.48, 14.52],
      [80.15, 14.58],
    ],
  },
];

export const AP_CORRIDOR_PATHS: Array<{ name: string; color: string; points: [number, number][] }> = [
  {
    name: 'VCIC Coastal Corridor (NH-16)',
    color: '#f59e0b',
    points: [
      [84.33, 18.60],
      [83.49, 18.02],
      [83.22, 17.72],
      [82.99, 17.49],
      [82.25, 16.99],
      [81.80, 17.00],
      [80.65, 16.51],
      [80.44, 16.31],
      [80.05, 15.51],
      [79.99, 14.44],
      [79.98, 13.68],
    ],
  },
  {
    name: 'HBIC Rayalaseema Corridor',
    color: '#fb923c',
    points: [
      [78.04, 15.83],
      [78.15, 15.69],
      [77.60, 14.68],
      [77.81, 14.16],
      [77.49, 13.82],
    ],
  },
];

export const AP_RAIL_PATHS: Array<{ name: string; color: string; points: [number, number][] }> = [
  {
    name: 'South Coast Railway (SCoR) Coastal Mainline',
    color: '#c084fc',
    points: [
      [84.42, 18.78],
      [83.89, 18.29],
      [83.40, 18.11],
      [83.22, 17.69],
      [82.25, 16.99],
      [81.80, 17.00],
      [81.10, 16.71],
      [80.65, 16.51],
      [80.44, 16.31],
      [80.05, 15.51],
      [79.99, 14.44],
      [79.51, 13.65],
    ],
  },
  {
    name: 'Amaravati–Nandyal–Guntakal–Anantapur Rail Link',
    color: '#e879f9',
    points: [
      [80.65, 16.51],
      [80.44, 16.31],
      [80.05, 16.24],
      [79.27, 15.74],
      [78.48, 15.48],
      [77.60, 14.68],
    ],
  },
];

export const AP_FISCAL_BUDGET: Array<{ sector: string; sharePct: number; type: 'Capital & Infra' | 'Social & Welfare' | 'Human Capital'; note: string }> = [
  { sector: 'Irrigation, Polavaram & Rural Water', sharePct: 14, type: 'Capital & Infra', note: 'Polavaram spillways, Veligonda tunnels, HNSS & canal modernization' },
  { sector: 'Transport, Ports, Roads & Amaravati', sharePct: 16, type: 'Capital & Infra', note: 'Amaravati Capital trunk roads, greenfield ports, highways & Bhogapuram approaches' },
  { sector: 'Power, Clean Energy & Industrial Parks', sharePct: 11, type: 'Capital & Infra', note: 'Pumped hydro corridors, green substations & APIIC industrial nodes' },
  { sector: 'Education, Skilling & Universities', sharePct: 17, type: 'Human Capital', note: 'School infra, Talliki Vandanam & IIT/IIM/IIIT talent ecosystem' },
  { sector: 'Public Healthcare & Sanitation', sharePct: 10, type: 'Human Capital', note: 'Tertiary medical colleges, AIIMS support & district hospitals' },
  { sector: 'Farmer, Women, Pensions & DBT Safety Net', sharePct: 32, type: 'Social & Welfare', note: 'Annadata Sukhibhava, NTR Bharosa pensions, Deepam 2.0 & women SHG credit' },
];
