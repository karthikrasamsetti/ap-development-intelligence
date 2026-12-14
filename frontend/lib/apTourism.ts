export type TourismCategory = 'beach' | 'eco' | 'spiritual' | 'heritage' | 'adventure';

export interface TourismDestination {
  id: string;
  name: string;
  district: string;
  region: 'Uttarandhra' | 'Godavari Delta' | 'Coastal Andhra' | 'Rayalaseema';
  category: TourismCategory;
  tagline: string;
  description: string;
  bestSeason: string;
  highlights: string[];
  harithaStay: string;
  nearestHub: string;
  image: string;
  wikiQuery: string;
  officialUrl: string;
}

export interface TourismCircuit {
  id: string;
  title: string;
  duration: string;
  category: TourismCategory;
  route: string[];
  summary: string;
  aptdcPackageNote: string;
  image: string;
  officialUrl: string;
}

export const APTDC_PORTAL = {
  name: 'Andhra Pradesh Tourism Development Corporation (APTDC)',
  homeUrl: 'https://tourism.ap.gov.in/home',
  bookingNote:
    'Always verify Haritha hotel reservations, darshan-linked coach tours, and seasonal river cruises directly on the official APTDC portal (tourism.ap.gov.in).',
};

export const TOURISM_DESTINATIONS: TourismDestination[] = [
  {
    id: 'tirumala-tirupati',
    name: 'Tirumala & Tirupati',
    district: 'Tirupati',
    region: 'Rayalaseema',
    category: 'spiritual',
    tagline: 'Seven Hills Sacred Sanctuary & Dravidian Heritage',
    description:
      'One of the world’s most revered pilgrimage destinations atop the Seshachalam hills, paired with Chandragiri Fort, Kapila Theertham, and Talakona forest cascades.',
    bestSeason: 'September – March',
    highlights: ['Sri Venkateswara Swamy Temple', 'Chandragiri Raja Mahal Palace', 'Silathoranam Natural Arch', 'SV Museum'],
    harithaStay: 'Haritha Srinivasa / Tirupati APTDC Stay',
    nearestHub: 'Tirupati International Airport (TIR) · Tirupati Railway Station',
    image: '/media/ap-tirumala-sunrise.webp',
    wikiQuery: 'Tirumala Venkateswara Temple Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'araku-borra',
    name: 'Araku Valley & Borra Caves',
    district: 'Alluri Sitharama Raju',
    region: 'Uttarandhra',
    category: 'eco',
    tagline: 'Eastern Ghats Coffee Highlands & 150M-Year Limestone Caves',
    description:
      'Misty mountain valley at 910m elevation famous for tribal-grown GI Arabica coffee, Tribal Museum, Padmapuram Gardens, Chaparai waterfalls, and the spectacular karst Borra Caves.',
    bestSeason: 'October – March',
    highlights: ['Vistadome Train Journey', 'Borra Caves Stalactites', 'Coffee Museum & Estates', 'Galikonda Viewpoint'],
    harithaStay: 'Haritha Mayuri & Haritha Valley Resort, Araku',
    nearestHub: 'Visakhapatnam Airport & Rail (114 km via scenic ghats)',
    image: '/media/ap-araku-valley.webp',
    wikiQuery: 'Araku Valley Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'visakhapatnam-coast',
    name: 'Visakhapatnam Coast & Kailasagiri',
    district: 'Visakhapatnam',
    region: 'Uttarandhra',
    category: 'beach',
    tagline: 'Blue Flag Rushikonda, Submarine Museum & Coastal Hills',
    description:
      'India’s cleanest eastern port city where forested Eastern Ghats meet the Bay of Bengal—featuring RK Beach, INS Kurusura Submarine Museum, TU-142 Aircraft Museum, Rushikonda Blue Flag Beach, and Thotlakonda.',
    bestSeason: 'October – March',
    highlights: ['Rushikonda Blue Flag Beach', 'INS Kurusura Submarine Museum', 'Kailasagiri Ropeway', 'Yarada & Bheemili'],
    harithaStay: 'Haritha Beach Resort, Rushikonda & Appughar',
    nearestHub: 'Visakhapatnam / Bhogapuram International Airport',
    image: '/media/ap-vizag-coast.webp',
    wikiQuery: 'Visakhapatnam beach Rushikonda',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'gandikota-belum',
    name: 'Gandikota Gorge & Belum Caves',
    district: 'YSR Kadapa',
    region: 'Rayalaseema',
    category: 'adventure',
    tagline: '“Grand Canyon of India” & Subterranean Cave Network',
    description:
      'The Pennar River carves dramatic 300-foot red sandstone cliffs beneath the 12th-century Gandikota Fort—easily combined with nearby Belum Caves (3.2 km, India’s 2nd largest natural cave system).',
    bestSeason: 'November – February',
    highlights: ['Pennar Gorge Sunset Point', 'Madhavaraya & Ranganatha Temples', 'Belum Caves', 'Kayaking & Camping'],
    harithaStay: 'Haritha Resort, Gandikota & Haritha Belum Caves',
    nearestHub: 'Kadapa Airport (77 km) · Tadipatri / Muddanuru Rail',
    image: '/media/ap-gandikota-canyon.webp',
    wikiQuery: 'Gandikota gorge Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'konaseema-papikondalu',
    name: 'Konaseema Backwaters & Papikondalu',
    district: 'Dr. B.R. Ambedkar Konaseema',
    region: 'Godavari Delta',
    category: 'eco',
    tagline: 'Emerald Godavari Coconut Delta, Dindi & River Gorges',
    description:
      'Tranquil houseboats and palm-fringed canals at Dindi and Antarvedi meet dramatic Godavari canyon boat cruises through the Papikondalu hills and Perantapalli.',
    bestSeason: 'October – February',
    highlights: ['Dindi Coconut Backwaters', 'Antarvedi Lighthouse & Sangam', 'Papikondalu River Cruise', 'Atreyapuram Pootharekulu'],
    harithaStay: 'Haritha Coconut Country Resort, Dindi',
    nearestHub: 'Rajahmundry Airport (RJA) · Amalapuram / Palakollu',
    image: '/media/ap-konaseema-delta.webp',
    wikiQuery: 'Konaseema Godavari Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'lepakshi-heritage',
    name: 'Lepakshi Veerabhadra Heritage',
    district: 'Sri Sathya Sai',
    region: 'Rayalaseema',
    category: 'heritage',
    tagline: 'Vijayanagara Hanging Pillar, Frescoes & Monolithic Nandi',
    description:
      'A 16th-century masterpiece of Vijayanagara architecture showcasing 70 sculpted granite pillars (including the gravity-defying hanging pillar), ceiling murals, and a colossal granite Nandi.',
    bestSeason: 'October – March',
    highlights: ['Hanging Pillar of Lepakshi', 'Monolithic Nandi Sculpture', 'Vijayanagara Murals', 'Penukonda Fort nearby'],
    harithaStay: 'Haritha Hotel, Lepakshi & Puttaparthi',
    nearestHub: 'Kempegowda Bengaluru Airport (120 km) · Hindupur Rail',
    image: '/media/ap-lepakshi-heritage.webp',
    wikiQuery: 'Lepakshi temple Nandi Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'srisailam-nallamala',
    name: 'Srisailam & Nallamala Tiger Reserve',
    district: 'Nandyal',
    region: 'Rayalaseema',
    category: 'spiritual',
    tagline: 'Jyotirlinga, Shakti Peetha & Patalganga Ropeway',
    description:
      'Perched atop the Nallamala ranges overlooking the Krishna River, Srisailam unites one of the 12 sacred Jyotirlingas with wildlife safaris, Akkamahadevi Caves, and the Srisailam Dam.',
    bestSeason: 'October – March',
    highlights: ['Mallikarjuna Swamy Jyotirlinga', 'Patalganga Ropeway & Boating', 'Akkamahadevi Caves', 'Srisailam Tiger Reserve'],
    harithaStay: 'Haritha Srisailam Project Hotel',
    nearestHub: 'Kurnool Airport · Markapur / Ongole / Hyderabad access',
    image: '/media/ap-tirumala-sunrise.webp',
    wikiQuery: 'Srisailam temple Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'amaravati-undavalli',
    name: 'Amaravati Buddhist Trail & Undavalli',
    district: 'Palnadu',
    region: 'Coastal Andhra',
    category: 'heritage',
    tagline: '2,200-Year-Old Mahachaitya Stupa & Rock-Cut Caves',
    description:
      'Explore the cradle of Satavahana Buddhist art at Amaravati Stupa & Museum, four-storey rock-cut Undavalli Caves, Bhavani Island on the Krishna River, and Kanaka Durga Temple.',
    bestSeason: 'October – March',
    highlights: ['Amaravati Archaeological Museum', 'Undavalli Monolithic Caves', 'Bhavani Island Water Sports', 'Kondapalli Fort'],
    harithaStay: 'Haritha Berm Park & Bhavani Island Resort, Vijayawada',
    nearestHub: 'Vijayawada Airport (Gannavaram) · Vijayawada Junction',
    image: '/media/ap-amaravati-future.webp',
    wikiQuery: 'Undavalli caves Amaravati Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'lambasingi-maredumilli',
    name: 'Lambasingi & Maredumilli',
    district: 'Alluri Sitharama Raju',
    region: 'Uttarandhra',
    category: 'eco',
    tagline: '“Kashmir of Andhra” & Rainforest Waterfalls',
    description:
      'High-altitude mist valleys where winter temperatures dip near 0°C amid strawberry farms and pepper vines, paired with Maredumilli’s dense bamboo forests and Rampa falls.',
    bestSeason: 'November – February',
    highlights: ['Lambasingi Morning Mist', 'Kothapalli Waterfalls', 'Maredumilli Jungle Camp', 'Jalatarangini Falls'],
    harithaStay: 'APTDC Eco-Cottages & Vanavihari Maredumilli',
    nearestHub: 'Visakhapatnam / Rajahmundry Airports',
    image: '/media/ap-araku-valley.webp',
    wikiQuery: 'Lambasingi Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'suryalanka-coringa',
    name: 'Suryalanka Beach & Coringa Mangroves',
    district: 'Bapatla',
    region: 'Coastal Andhra',
    category: 'beach',
    tagline: 'Golden Sands, Coastal Sunrises & Mangrove Boardwalks',
    description:
      'Wide tranquil beaches along the Bapatla coast and India’s second-largest mangrove ecosystem at Coringa Wildlife Sanctuary near Kakinada & Hope Island.',
    bestSeason: 'November – February',
    highlights: ['Suryalanka Sunrise Coast', 'Coringa Elevated Mangrove Walk', 'Olive Ridley Turtle Nesting', 'Uppada Coast'],
    harithaStay: 'Haritha Beach Resort, Suryalanka',
    nearestHub: 'Bapatla Rail · Vijayawada / Rajahmundry Airports',
    image: '/media/ap-vizag-coast.webp',
    wikiQuery: 'Coringa Wildlife Sanctuary Andhra Pradesh',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
];

export const TOURISM_CIRCUITS: TourismCircuit[] = [
  {
    id: 'cir-vizag-araku',
    title: 'Eastern Ghats & Bay Trail: Vizag – Araku – Lambasingi',
    duration: '3 Days / 2 Nights',
    category: 'eco',
    route: ['Visakhapatnam', 'Borra Caves', 'Araku Valley', 'Lambasingi'],
    summary: 'Combine Rushikonda Blue Flag beaches and the Submarine Museum with the Vistadome rail ascent into Araku coffee estates and Borra limestone caverns.',
    aptdcPackageNote: 'APTDC operates daily AC coach & rail-cum-road packages from Visakhapatnam.',
    image: '/media/ap-araku-valley.webp',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'cir-pancharamalu',
    title: 'Pancharamalu & Godavari Delta Sacred Circuit',
    duration: '2 Days / 1 Night',
    category: 'spiritual',
    route: ['Amaravati (Amararama)', 'Bhimavaram (Somarama)', 'Palakollu (Ksheerarama)', 'Draksharama', 'Samarlakota (Kumararama)'],
    summary: 'Visit the five revered Pancharama Kshetras of Lord Shiva woven through lush Krishna and Godavari coconut deltas.',
    aptdcPackageNote: 'Special APTDC Pancharamalu packages operate during Karthika Maasam and weekends.',
    image: '/media/ap-konaseema-delta.webp',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'cir-rayalaseema-canyon',
    title: 'Rayalaseema Stone & Gorge Expedition: Lepakshi – Gandikota – Belum',
    duration: '3 Days / 2 Nights',
    category: 'adventure',
    route: ['Lepakshi', 'Gandikota Gorge', 'Belum Caves', 'Yaganti', 'Srisailam'],
    summary: 'Journey from Vijayanagara temple frescoes to the red canyon cliffs of Pennar River, subterranean Belum caverns, and Nallamala highlands.',
    aptdcPackageNote: 'Haritha resorts at Lepakshi, Gandikota, Belum, and Srisailam anchor this circuit.',
    image: '/media/ap-gandikota-canyon.webp',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
  {
    id: 'cir-buddhist-amaravati',
    title: '2,200-Year Buddhist & Coastal Heritage Trail',
    duration: '2 Days / 1 Night',
    category: 'heritage',
    route: ['Amaravati Mahachaitya', 'Undavalli Caves', 'Nagarjunakonda', 'Guntupalli', 'Thotlakonda'],
    summary: 'Trace ancient Andhra’s global Buddhist heritage across stupas, rock-cut caves, and river-island archaeological museums.',
    aptdcPackageNote: 'Supported via APTDC Vijayawada & Visakhapatnam heritage circuits.',
    image: '/media/ap-lepakshi-heritage.webp',
    officialUrl: 'https://tourism.ap.gov.in/home',
  },
];
