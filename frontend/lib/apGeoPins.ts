export type PinCategory = 'airport' | 'port' | 'future' | 'tourism';

export interface SatellitePin {
  id: string;
  name: string;
  category: PinCategory;
  district: string;
  lon: number;
  lat: number;
  summary: string;
  badge: string;
  href: string;
}

export const DISTRICT_COORDS: Record<string, { lat: number; lon: number }> = {
  'Alluri Sitharama Raju': { lat: 18.083, lon: 82.662 },
  Anakapalli: { lat: 17.691, lon: 83.003 },
  Anantapur: { lat: 14.682, lon: 77.601 },
  Annamayya: { lat: 13.55, lon: 78.503 },
  Bapatla: { lat: 15.904, lon: 80.467 },
  Chittoor: { lat: 13.217, lon: 79.100 },
  'Dr. B.R. Ambedkar Konaseema': { lat: 16.578, lon: 82.006 },
  'East Godavari': { lat: 17.000, lon: 81.804 },
  Eluru: { lat: 16.710, lon: 81.095 },
  Guntur: { lat: 16.306, lon: 80.436 },
  Kakinada: { lat: 16.989, lon: 82.247 },
  Krishna: { lat: 16.187, lon: 81.138 },
  Kurnool: { lat: 15.828, lon: 78.037 },
  Markapuram: { lat: 15.735, lon: 79.270 },
  NTR: { lat: 16.506, lon: 80.648 },
  Nandyal: { lat: 15.477, lon: 78.483 },
  Palnadu: { lat: 16.235, lon: 80.054 },
  'Parvathipuram Manyam': { lat: 18.783, lon: 83.425 },
  Polavaram: { lat: 17.440, lon: 81.777 },
  Prakasam: { lat: 15.505, lon: 80.049 },
  'Sri Potti Sriramulu Nellore': { lat: 14.442, lon: 79.986 },
  'Sri Sathya Sai': { lat: 14.165, lon: 77.811 },
  Srikakulam: { lat: 18.294, lon: 83.893 },
  Tirupati: { lat: 13.628, lon: 79.419 },
  Visakhapatnam: { lat: 17.686, lon: 83.218 },
  Vizianagaram: { lat: 18.106, lon: 83.395 },
  'West Godavari': { lat: 16.544, lon: 81.521 },
  'YSR Kadapa': { lat: 14.467, lon: 78.824 },
};

export const SATELLITE_PINS: SatellitePin[] = [
  // Airports (7)
  { id: 'air-bhogapuram', name: 'Bhogapuram International Airport', category: 'airport', district: 'Vizianagaram', lon: 83.497, lat: 18.027, summary: 'Greenfield Alluri Sitarama Raju International Airport (3,800m Code 4E runway, MRO & Aero-City).', badge: 'INTL AIRPORT', href: '/future-ap' },
  { id: 'air-vizag', name: 'Visakhapatnam Airport (VTZ)', category: 'airport', district: 'Visakhapatnam', lon: 83.224, lat: 17.721, summary: 'Major coastal aviation gateway serving North Andhra.', badge: 'AIRPORT · VTZ', href: '/districts' },
  { id: 'air-vijayawada', name: 'Vijayawada Airport (VGA)', category: 'airport', district: 'Krishna', lon: 80.796, lat: 16.530, summary: 'Gannavaram gateway serving Amaravati Capital & Krishna Delta.', badge: 'INTL · VGA', href: '/districts' },
  { id: 'air-tirupati', name: 'Tirupati International Airport (TIR)', category: 'airport', district: 'Tirupati', lon: 79.543, lat: 13.632, summary: 'Renigunta aviation & electronics hub serving Tirumala and Sri City.', badge: 'INTL · TIR', href: '/tourism' },
  { id: 'air-rja', name: 'Rajahmundry Airport (RJA)', category: 'airport', district: 'East Godavari', lon: 81.818, lat: 17.110, summary: 'Godavari delta commercial airport serving Kakinada & Konaseema.', badge: 'AIRPORT · RJA', href: '/districts' },
  { id: 'air-kadapa', name: 'Kadapa Airport (CDP)', category: 'airport', district: 'YSR Kadapa', lon: 78.772, lat: 14.510, summary: 'Regional airport serving Kopparthy Smart City & Gandikota.', badge: 'AIRPORT · CDP', href: '/districts' },
  { id: 'air-kurnool', name: 'Orvakal Kurnool Airport (KJB)', category: 'airport', district: 'Kurnool', lon: 78.180, lat: 15.713, summary: 'Adjacent to Orvakal NICDC Smart Industrial & Drone City.', badge: 'AIRPORT · KJB', href: '/future-ap' },

  // Seaports (8)
  { id: 'port-vizag', name: 'Visakhapatnam Major Port', category: 'port', district: 'Visakhapatnam', lon: 83.285, lat: 17.690, summary: 'One of India’s premier deep-water East Coast major ports.', badge: 'MAJOR PORT', href: '/economy' },
  { id: 'port-gangavaram', name: 'Gangavaram Deep-Water Port', category: 'port', district: 'Visakhapatnam', lon: 83.235, lat: 17.624, summary: 'Deepest all-weather port capable of Capesize vessels.', badge: 'DEEP PORT', href: '/economy' },
  { id: 'port-mulapeta', name: 'Mulapeta Greenfield Port', category: 'port', district: 'Srikakulam', lon: 84.336, lat: 18.545, summary: 'North Coastal greenfield maritime gateway under construction.', badge: 'GREENFIELD PORT', href: '/future-ap' },
  { id: 'port-kakinada', name: 'Kakinada Deep Water & Gateway Port', category: 'port', district: 'Kakinada', lon: 82.282, lat: 16.960, summary: 'KG Basin offshore support, agro exports & green ammonia export hub.', badge: 'DEEP PORT', href: '/economy' },
  { id: 'port-machilipatnam', name: 'Machilipatnam Greenfield Port', category: 'port', district: 'Krishna', lon: 81.195, lat: 16.143, summary: 'Central coastal deep-water port reviving historic Maisolia trade.', badge: 'GREENFIELD PORT', href: '/future-ap' },
  { id: 'port-ramayapatnam', name: 'Ramayapatnam Greenfield Port', category: 'port', district: 'Sri Potti Sriramulu Nellore', lon: 80.068, lat: 15.043, summary: 'South coastal deep-water industrial & energy port.', badge: 'GREENFIELD PORT', href: '/future-ap' },
  { id: 'port-krishnapatnam', name: 'Krishnapatnam Port', category: 'port', district: 'Sri Potti Sriramulu Nellore', lon: 80.128, lat: 14.252, summary: 'Modern deep-water container & bulk cargo hub near Sri City.', badge: 'DEEP PORT', href: '/economy' },

  // Future Mega / Space / Energy Hubs (10)
  { id: 'fut-google-ai', name: 'Google $15B Vizag AI Data Center Hub', category: 'future', district: 'Visakhapatnam', lon: 83.345, lat: 17.812, summary: '600-acre gigawatt AI compute campus & America-India Connect subsea cable gateway.', badge: '$15B AI HUB', href: '/future-ap' },
  { id: 'fut-quantum', name: 'Amaravati Quantum Valley & Capital Spine', category: 'future', district: 'Guntur', lon: 80.515, lat: 16.515, summary: 'IBM 156-qubit Quantum System Two, TCS & L&T Twin Towers inside Blue-Green Amaravati.', badge: 'QUANTUM VALLEY', href: '/amaravati' },
  { id: 'fut-amv-agc', name: 'Amaravati Assembly (250m) & 5 Secretariat Towers', category: 'future', district: 'Guntur', lon: 80.506, lat: 16.526, summary: 'Foster + Partners Government Complex: 50F GAD + 4 HoD Towers (NCC, Shapoorji, L&T) & 250m Assembly Spire.', badge: 'CAPITAL CORE', href: '/amaravati' },
  { id: 'fut-amv-highcourt', name: 'Amaravati High Court (52 Halls) & Happy Nest', category: 'future', district: 'Guntur', lon: 80.478, lat: 16.516, summary: 'Stepped stupa judicial complex (NCC) alongside 12-tower Happy Nest & MLA/AIS quarters.', badge: 'JUSTICE CITY', href: '/amaravati' },
  { id: 'fut-amv-knowledge', name: 'Amaravati Knowledge Belt (VIT-AP, SRM-AP, NID, AIIMS)', category: 'future', district: 'Guntur', lon: 80.499, lat: 16.479, summary: 'Operational university & medical cluster including VIT-AP, SRM-AP (Perkins&Will), NID AP & AIIMS Mangalagiri.', badge: 'KNOWLEDGE CITY', href: '/amaravati' },
  { id: 'fut-hydrogen', name: 'NTPC Pudimadaka Green Hydrogen Hub', category: 'future', district: 'Anakapalli', lon: 82.990, lat: 17.488, summary: 'Anchor of AP’s ₹2.2L Cr Green Hydrogen Valley & 48.8 GW corridor.', badge: 'GREEN H2 HUB', href: '/future-ap' },
  { id: 'fut-polavaram', name: 'Polavaram National Project', category: 'future', district: 'Polavaram', lon: 81.648, lat: 17.278, summary: '960 MW hydropower + 2.91L hectare multipurpose Godavari irrigation dam.', badge: 'NATIONAL DAM', href: '/future-ap' },
  { id: 'fut-shar', name: 'ISRO SDSC SHAR Spaceport', category: 'future', district: 'Tirupati', lon: 80.230, lat: 13.719, summary: 'India’s primary orbital rocket launchpad at Sriharikota.', badge: 'SPACEPORT', href: '/economy' },
  { id: 'fut-kopparthy', name: 'Kopparthy Smart Industrial City', category: 'future', district: 'YSR Kadapa', lon: 78.735, lat: 14.545, summary: 'NICDC mega plug-and-play industrial manufacturing city.', badge: 'SMART IND CITY', href: '/future-ap' },
  { id: 'fut-orvakal', name: 'Orvakal Drone & Industrial Hub', category: 'future', district: 'Kurnool', lon: 78.152, lat: 15.692, summary: 'NICDC smart node & India’s dedicated Drone City.', badge: 'DRONE CITY', href: '/future-ap' },

  // Tourism Icons (8)
  { id: 'tour-tirumala', name: 'Tirumala Sacred Hills', category: 'tourism', district: 'Tirupati', lon: 79.347, lat: 13.683, summary: 'Sri Venkateswara Swamy Temple atop the Seshachalam hills.', badge: 'PILGRIMAGE', href: '/tourism' },
  { id: 'tour-araku', name: 'Araku Valley & Borra Caves', category: 'tourism', district: 'Alluri Sitharama Raju', lon: 82.877, lat: 18.327, summary: 'Eastern Ghats GI coffee valley & 150M-year limestone caves.', badge: 'ECO HILLS', href: '/tourism' },
  { id: 'tour-gandikota', name: 'Gandikota Canyon', category: 'tourism', district: 'YSR Kadapa', lon: 78.286, lat: 14.815, summary: 'Pennar River red sandstone gorge — Grand Canyon of India.', badge: 'CANYON', href: '/tourism' },
  { id: 'tour-lepakshi', name: 'Lepakshi Temple', category: 'tourism', district: 'Sri Sathya Sai', lon: 77.609, lat: 13.803, summary: '16th-century Vijayanagara hanging pillar & monolithic Nandi.', badge: 'HERITAGE', href: '/tourism' },
  { id: 'tour-srisailam', name: 'Srisailam Jyotirlinga & Dam', category: 'tourism', district: 'Nandyal', lon: 78.868, lat: 16.074, summary: 'Mallikarjuna Jyotirlinga & Nallamala Tiger Reserve.', badge: 'JYOTIRLINGA', href: '/tourism' },
  { id: 'tour-dindi', name: 'Dindi & Konaseema Backwaters', category: 'tourism', district: 'Dr. B.R. Ambedkar Konaseema', lon: 81.773, lat: 16.453, summary: 'Coconut palm backwaters & APTDC Haritha river resort.', badge: 'BACKWATERS', href: '/tourism' },
  { id: 'tour-suryalanka', name: 'Suryalanka Beach', category: 'tourism', district: 'Bapatla', lon: 80.502, lat: 15.838, summary: 'Golden Bay of Bengal beach & APTDC Haritha resort.', badge: 'BEACH', href: '/tourism' },
  { id: 'tour-coringa', name: 'Coringa Mangrove Sanctuary', category: 'tourism', district: 'Kakinada', lon: 82.340, lat: 16.827, summary: 'India’s second-largest coastal mangrove ecosystem.', badge: 'WILDLIFE', href: '/tourism' },
];
