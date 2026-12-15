export interface StateSymbolItem {
  category: string;
  name: string;
  teluguName: string;
  scientificOrOrigin: string;
  significance: string;
}

export interface HighwayCorridorItem {
  code: string;
  name: string;
  category: 'National Highway' | 'Expressway' | 'Railway Zone' | 'Metro Rail';
  districts: string[];
  routeSummary: string;
  status: string;
}

export interface SpiritualCircuitSite {
  name: string;
  tradition: 'Hindu Temple' | 'Buddhist Heritage' | 'Islamic Shrine' | 'Christian Pilgrimage';
  district: string;
  deityOrTradition: string;
  significance: string;
  wikiTopic: string;
}

export interface DistrictTownAtlas {
  district: string;
  hq: string;
  pinPrefix: string;
  revenueDivisions: string[];
  majorTownsAndMandals: string[];
  nearestRail: string;
  highways: string[];
}

export const AP_STATE_SYMBOLS: StateSymbolItem[] = [
  { category: 'State Emblem', name: 'Purna Ghataka (Vase of Plenty)', teluguName: 'పూర్ణకుంభం (ధరణికోట)', scientificOrOrigin: '2nd Century BCE Amaravati Stupa Sculpture', significance: 'Symbolizes abundance, auspiciousness, and Amaravati Satavahana artistic heritage.' },
  { category: 'State Song', name: 'Maa Telugu Thalliki Mallepoodanda', teluguName: 'మా తెలుగు తల్లికి మల్లెపూదండ', scientificOrOrigin: 'Sankarambadi Sundarachari · Tanguturi Suryakumari', significance: 'Honors Telugu linguistic identity, Godavari–Krishna rivers, and Amaravati–Hampi glory.' },
  { category: 'State Animal', name: 'Blackbuck (Krishna Jinka)', teluguName: 'కృష్ణ జింక', scientificOrOrigin: 'Antilope cervicapra', significance: 'Protected grassland antelope native to Rollapadu and Rayalaseema plains.' },
  { category: 'State Bird', name: 'Rose-ringed Parakeet', teluguName: 'రామచిలుక', scientificOrOrigin: 'Psittacula krameri', significance: 'Iconic green parakeet celebrated in Telugu poetry and coastal groves.' },
  { category: 'State Tree', name: 'Neem Tree', teluguName: 'వేప చెట్టు', scientificOrOrigin: 'Azadirachta indica', significance: 'Resilient medicinal tree central to Telugu Ugadi Pachadi and dryland agroforestry.' },
  { category: 'State Flower', name: 'Jasmine (Mallepuvvu)', teluguName: 'మల్లెపువ్వు', scientificOrOrigin: 'Jasminum officinale', significance: 'Referenced in the opening line of Maa Telugu Thalliki and coastal floriculture.' },
  { category: 'State Fruit', name: 'Banginapalli / Mango', teluguName: 'మామిడి పండు', scientificOrOrigin: 'Mangifera indica (Nandyal GI)', significance: 'AP ranks among India’s top mango producers (Chittoor, Nuzvid, Banaganapalle).' },
  { category: 'State Classical Dance', name: 'Kuchipudi', teluguName: 'కూచిపూడి నాట్యం', scientificOrOrigin: 'Siddhendra Yogi · Kuchipudi (Krishna District)', significance: 'Dance-drama classical tradition blending graceful Lasya and Yakshagana storytelling.' },
  { category: 'State Sport', name: 'Kabaddi (Chedugudu)', teluguName: 'కబడ్డీ (చెడుగుడు)', scientificOrOrigin: 'Indigenous rural team sport', significance: 'Mass participation sport across coastal and Rayalaseema village tournaments.' },
];

export const AP_TRANSPORT_CORRIDORS: HighwayCorridorItem[] = [
  { code: 'NH-16', name: 'Kolkata–Chennai Golden Quadrilateral Coast Highway', category: 'National Highway', districts: ['Srikakulam', 'Vizianagaram', 'Visakhapatnam', 'Anakapalli', 'Kakinada', 'East Godavari', 'Eluru', 'NTR', 'Guntur', 'Bapatla', 'Prakasam', 'Sri Potti Sriramulu Nellore', 'Tirupati'], routeSummary: 'Ichchapuram → Vizag → Rajamahendravaram → Vijayawada → Ongole → Nellore → Tada (974 km in AP)', status: '6-laning & port-spur upgrades active' },
  { code: 'NH-44', name: 'Hyderabad–Kurnool–Anantapur–Bengaluru Corridor', category: 'National Highway', districts: ['Kurnool', 'Nandyal', 'Anantapur', 'Sri Sathya Sai'], routeSummary: 'Kurnool → Dhone → Gooty → Anantapur → Penukonda → Kodikonda checkpost', status: 'Operational 4/6-lane arterial + Kia/Aerospace spine' },
  { code: 'NH-65', name: 'Pune–Hyderabad–Vijayawada–Machilipatnam Highway', category: 'National Highway', districts: ['NTR', 'Krishna'], routeSummary: 'Nandigama → Ibrahimpatnam → Vijayawada → Vuyyuru → Machilipatnam Port', status: '4/6-lane expansion & port link' },
  { code: 'NH-40 & NH-71', name: 'Kurnool–Nandyal–Kadapa–Tirupati–Chittoor Spine', category: 'National Highway', districts: ['Kurnool', 'Nandyal', 'YSR Kadapa', 'Annamayya', 'Tirupati', 'Chittoor'], routeSummary: 'Connects Rayalaseema interiors with Tirupati Temple & Krishnapatnam Port', status: 'Upgraded 4-lane Rayalaseema backbone' },
  { code: 'NH-216', name: 'Coastal Godavari–Krishna Delta Highway', category: 'National Highway', districts: ['Kakinada', 'Dr. B.R. Ambedkar Konaseema', 'West Godavari', 'Krishna', 'Bapatla', 'Prakasam'], routeSummary: 'Kathipudi → Amalapuram → Narsapur → Machilipatnam → Repalle → Chirala → Ongole', status: 'Coastal fishery & port tourism belt' },
  { code: 'BKEW-EXP', name: 'Bengaluru–Kadapa–Vijayawada Greenfield Expressway', category: 'Expressway', districts: ['Sri Sathya Sai', 'YSR Kadapa', 'Markapuram', 'Prakasam', 'Bapatla', 'Guntur'], routeSummary: 'Greenfield high-speed corridor cutting Bengaluru–Amaravati drive to ~6 hours', status: 'Under construction (NHAI Bharatmala/NHDP)' },
  { code: 'SCoR-ZONE', name: 'South Coast Railway (SCoR) Zone', category: 'Railway Zone', districts: ['Visakhapatnam', 'NTR', 'Guntur', 'Tirupati', 'Kurnool'], routeSummary: 'Headquartered at Visakhapatnam uniting Vijayawada, Guntur, Guntakal & Waltair divisions', status: 'Foundation stone laid; HQ & coaching yards advancing' },
  { code: 'AP-METRO', name: 'Visakhapatnam & Vijayawada–Amaravati Metro Corridors', category: 'Metro Rail', districts: ['Visakhapatnam', 'NTR', 'Guntur'], routeSummary: 'Steel Plant–Kommadi–Bhogapuram DPR (Vizag) & PNBS–Gannavaram / Penamaluru (Vijayawada)', status: 'DPR & Phase-1 approvals progressing' },
];

export const AP_SPIRITUAL_CIRCUITS: SpiritualCircuitSite[] = [
  { name: 'Tirumala Sri Venkateswara Temple', tradition: 'Hindu Temple', district: 'Tirupati', deityOrTradition: 'Lord Venkateswara (Balaji)', significance: 'One of the world’s most visited sacred hill shrines in Seshachalam range.', wikiTopic: 'Venkateswara_Temple,_Tirumala' },
  { name: 'Srisailam Mallikarjuna Swamy (Jyotirlinga & Shaktipeetha)', tradition: 'Hindu Temple', district: 'Nandyal', deityOrTradition: 'Lord Shiva & Bhramaramba', significance: 'Only site hosting both a Dwadasha Jyotirlinga and an Ashta Dasha Shaktipeetha in Nallamala hills.', wikiTopic: 'Mallikarjuna_Temple,_Srisailam' },
  { name: 'Kanaka Durga Temple, Indrakeeladri', tradition: 'Hindu Temple', district: 'NTR', deityOrTradition: 'Goddess Kanaka Durga', significance: 'Iconic hill shrine overlooking Krishna River and Prakasam Barrage in Vijayawada.', wikiTopic: 'Kanaka_Durga_Temple' },
  { name: 'Simhachalam Varaha Lakshmi Narasimha Temple', tradition: 'Hindu Temple', district: 'Visakhapatnam', deityOrTradition: 'Lord Narasimha', significance: '11th-century Kalinga-Dravidian hill temple famed for Chandanotsavam.', wikiTopic: 'Simhachalam' },
  { name: 'Arasavalli Surya Narayana Swamy Temple', tradition: 'Hindu Temple', district: 'Srikakulam', deityOrTradition: 'Sun God (Surya)', significance: 'Rare 7th-century Eastern Ganga Sun Temple where equinox rays touch the sanctum.', wikiTopic: 'Arasavalli_Sun_Temple' },
  { name: 'Lepakshi Veerabhadra Temple', tradition: 'Hindu Temple', district: 'Sri Sathya Sai', deityOrTradition: 'Vijayanagara Architecture', significance: 'Hanging pillar marvel, ceiling frescoes & colossal monolithic Nandi.', wikiTopic: 'Lepakshi' },
  { name: 'Ahobilam Nava Narasimha Kshetra', tradition: 'Hindu Temple', district: 'Nandyal', deityOrTradition: 'Nine Narasimha Shrines', significance: 'Trekking and pilgrimage sacred canyon inside Nallamala forests.', wikiTopic: 'Ahobilam' },
  { name: 'Amaravati Mahachaitya & Nagarjunakonda', tradition: 'Buddhist Heritage', district: 'Guntur', deityOrTradition: 'Theravada & Mahayana Buddhism', significance: 'Ancient Satavahana stupa & Acharya Nagarjuna’s center of Madhyamika philosophy.', wikiTopic: 'Amaravati_Stupa' },
  { name: 'Bojjannakonda & Bavikonda Monastic Hills', tradition: 'Buddhist Heritage', district: 'Anakapalli', deityOrTradition: 'Rock-cut Viharas (4th–9th CE)', significance: 'Coastal Buddhist meditation caves and brick stupas near Anakapalli & Vizag.', wikiTopic: 'Bojjannakonda' },
  { name: 'Ameen Peer Dargah (Pedda Dargah)', tradition: 'Islamic Shrine', district: 'YSR Kadapa', deityOrTradition: 'Sufi Harmony Center', significance: 'Historic 17th-century Sufi shrine revered across communities in Kadapa.', wikiTopic: 'Ameen_Peer_Dargah' },
  { name: 'Gunadala Matha Shrine (Mary Matha Church)', tradition: 'Christian Pilgrimage', district: 'NTR', deityOrTradition: 'Our Lady of Lourdes', significance: 'Hilltop cathedral in Vijayawada hosting the major annual Gunadala festival.', wikiTopic: 'Gunadala_Matha_Shrine' },
];

export const AP_DISTRICT_TOWN_ATLAS: DistrictTownAtlas[] = [
  { district: 'Visakhapatnam', hq: 'Visakhapatnam', pinPrefix: '530', revenueDivisions: ['Visakhapatnam', 'Bheemunipatnam'], majorTownsAndMandals: ['MVP Colony', 'Gajuwaka', 'Madhurawada', 'Pendurthi', 'Rushikonda', 'Bheemunipatnam', 'Seethammadhara', 'Anandapuram'], nearestRail: 'Visakhapatnam Jn (VSKP)', highways: ['NH-16', 'Coastal Beach Rd'] },
  { district: 'Anakapalli', hq: 'Anakapalli', pinPrefix: '531', revenueDivisions: ['Anakapalli', 'Narsipatnam'], majorTownsAndMandals: ['Anakapalli', 'Narsipatnam', 'Yelamanchili', 'Chodavaram', 'Atchutapuram', 'Nakkapalli', 'Paravada', 'Payakaraopeta'], nearestRail: 'Anakapalli (AKP)', highways: ['NH-16', 'Atchutapuram SEZ Spine'] },
  { district: 'Vizianagaram', hq: 'Vizianagaram', pinPrefix: '535', revenueDivisions: ['Vizianagaram', 'Bobbili', 'Cheepurupalli'], majorTownsAndMandals: ['Vizianagaram', 'Bobbili', 'Bhogapuram', 'Gajapathinagaram', 'Cheepurupalli', 'Rajam', 'Nellimarla', 'Kothavalasa'], nearestRail: 'Vizianagaram Jn (VZM)', highways: ['NH-16', 'NH-26'] },
  { district: 'Srikakulam', hq: 'Srikakulam', pinPrefix: '532', revenueDivisions: ['Srikakulam', 'Tekkali', 'Palasa'], majorTownsAndMandals: ['Srikakulam', 'Palasa', 'Tekkali', 'Ichchapuram', 'Amadalavalasa', 'Narasannapeta', 'Sompeta', 'Etcherla'], nearestRail: 'Srikakulam Road (CHE)', highways: ['NH-16'] },
  { district: 'Parvathipuram Manyam', hq: 'Parvathipuram', pinPrefix: '535', revenueDivisions: ['Parvathipuram', 'Palakonda'], majorTownsAndMandals: ['Parvathipuram', 'Salur', 'Palakonda', 'Kurupam', 'Seethampeta', 'Veeraghattam', 'Gummalakshmipuram'], nearestRail: 'Parvathipuram (PVP)', highways: ['NH-26', 'NH-326A'] },
  { district: 'Alluri Sitharama Raju', hq: 'Paderu', pinPrefix: '531', revenueDivisions: ['Paderu'], majorTownsAndMandals: ['Paderu', 'Araku Valley', 'Ananthagiri', 'Chintapalli', 'Munchingiputtu', 'G. Madugula', 'Dumbriguda'], nearestRail: 'Araku (ARK)', highways: ['NH-516E'] },
  { district: 'Polavaram', hq: 'Rampachodavaram', pinPrefix: '533', revenueDivisions: ['Rampachodavaram', 'Chinturu'], majorTownsAndMandals: ['Polavaram', 'Rampachodavaram', 'Chinturu', 'Bhadrachalam Rd Agency', 'Yetapaka', 'Maredumilli', 'Devipatnam'], nearestRail: 'Rajahmundry / Kovvur', highways: ['NH-516E', 'NH-30'] },
  { district: 'Kakinada', hq: 'Kakinada', pinPrefix: '533', revenueDivisions: ['Kakinada', 'Peddapuram'], majorTownsAndMandals: ['Kakinada', 'Tuni', 'Pithapuram', 'Samalkot', 'Peddapuram', 'Uppada', 'Prathipadu', 'Tallarevu'], nearestRail: 'Samalkot Jn (SLO)', highways: ['NH-16', 'NH-216'] },
  { district: 'East Godavari', hq: 'Rajamahendravaram', pinPrefix: '533', revenueDivisions: ['Rajamahendravaram', 'Kovvur'], majorTownsAndMandals: ['Rajamahendravaram', 'Kovvur', 'Nidadavole', 'Kadiyam', 'Gokavaram', 'Rajanagaram', 'Devarapalli', 'Anaparthi'], nearestRail: 'Rajamahendravaram (RJY)', highways: ['NH-16', 'NH-516E'] },
  { district: 'Dr. B.R. Ambedkar Konaseema', hq: 'Amalapuram', pinPrefix: '533', revenueDivisions: ['Amalapuram', 'Kothapeta', 'Ramachandrapuram'], majorTownsAndMandals: ['Amalapuram', 'Ramachandrapuram', 'Ravulapalem', 'Razole', 'Mummidivaram', 'Mandapeta', 'Kothapeta', 'Uppalaguptam'], nearestRail: 'Kakinada / Rajahmundry', highways: ['NH-216'] },
  { district: 'West Godavari', hq: 'Bhimavaram', pinPrefix: '534', revenueDivisions: ['Bhimavaram', 'Narasapuram', 'Tadepalligudem'], majorTownsAndMandals: ['Bhimavaram', 'Tadepalligudem', 'Tanuku', 'Narasapuram', 'Palakollu', 'Akividu', 'Undi', 'Penugonda'], nearestRail: 'Bhimavaram Town (BVRT)', highways: ['NH-216', 'NH-165'] },
  { district: 'Eluru', hq: 'Eluru', pinPrefix: '534', revenueDivisions: ['Eluru', 'Nuzvid', 'Jangareddygudem'], majorTownsAndMandals: ['Eluru', 'Nuzvid', 'Jangareddygudem', 'Chintalapudi', 'Kaikaluru', 'Denduluru', 'Kamavarapukota', 'Bhimadole'], nearestRail: 'Eluru (EE)', highways: ['NH-16'] },
  { district: 'NTR', hq: 'Vijayawada', pinPrefix: '520 / 521', revenueDivisions: ['Vijayawada', 'Nandigama', 'Tiruvuru'], majorTownsAndMandals: ['Vijayawada', 'Ibrahimpatnam', 'Kondapalli', 'Nandigama', 'Jaggayyapeta', 'Mylavaram', 'Tiruvuru', 'Vissannapeta'], nearestRail: 'Vijayawada Jn (BZA)', highways: ['NH-16', 'NH-65', 'NH-30'] },
  { district: 'Krishna', hq: 'Machilipatnam', pinPrefix: '521', revenueDivisions: ['Machilipatnam', 'Gudivada', 'Vuyyuru'], majorTownsAndMandals: ['Machilipatnam', 'Gudivada', 'Vuyyuru', 'Gannavaram', 'Avanigadda', 'Pamarru', 'Pedana', 'Movva (Kuchipudi)'], nearestRail: 'Gudivada Jn (GDV)', highways: ['NH-65', 'NH-216'] },
  { district: 'Guntur', hq: 'Guntur', pinPrefix: '522', revenueDivisions: ['Guntur', 'Tenali'], majorTownsAndMandals: ['Guntur', 'Amaravati (Capital Core)', 'Mangalagiri', 'Tadepalle', 'Tenali', 'Ponnur', 'Tadikonda', 'Prathipadu'], nearestRail: 'Guntur Jn (GNT)', highways: ['NH-16', 'NH-544D'] },
  { district: 'Palnadu', hq: 'Narasaraopet', pinPrefix: '522', revenueDivisions: ['Narasaraopet', 'Sattenapalle', 'Gurazala'], majorTownsAndMandals: ['Narasaraopet', 'Sattenapalle', 'Chilakaluripet', 'Piduguralla', 'Macherla', 'Gurazala', 'Vinukonda', 'Amaravati Town'], nearestRail: 'Narasaraopet (NRT)', highways: ['NH-544D', 'NH-167A'] },
  { district: 'Bapatla', hq: 'Bapatla', pinPrefix: '522 / 523', revenueDivisions: ['Bapatla', 'Chirala', 'Repalle'], majorTownsAndMandals: ['Bapatla', 'Chirala', 'Repalle', 'Addanki', 'Parchur', 'Vemuru', 'Nizampatnam', 'Inkollu'], nearestRail: 'Chirala (CLX)', highways: ['NH-16', 'NH-216'] },
  { district: 'Prakasam', hq: 'Ongole', pinPrefix: '523', revenueDivisions: ['Ongole', 'Kandukur'], majorTownsAndMandals: ['Ongole', 'Kandukur', 'Chimakurthy', 'Tangutur', 'Singarayakonda', 'Darsi', 'Kondepi', 'Santhanuthalapadu'], nearestRail: 'Ongole (OGL)', highways: ['NH-16'] },
  { district: 'Markapuram', hq: 'Markapuram', pinPrefix: '523', revenueDivisions: ['Markapuram', 'Kanigiri'], majorTownsAndMandals: ['Markapuram', 'Cumbum', 'Giddalur', 'Kanigiri', 'Podili', 'Yerragondapalem', 'Dornala', 'Pamur'], nearestRail: 'Markapur Road (MRK)', highways: ['NH-544D', 'NH-565'] },
  { district: 'Sri Potti Sriramulu Nellore', hq: 'Nellore', pinPrefix: '524', revenueDivisions: ['Nellore', 'Kavali', 'Atmakur', 'Udayagiri'], majorTownsAndMandals: ['Nellore', 'Kavali', 'Kovur', 'Atmakur', 'Krishnapatnam', 'Udayagiri', 'Allur', 'Buchireddypalem'], nearestRail: 'Nellore (NLR)', highways: ['NH-16'] },
  { district: 'Tirupati', hq: 'Tirupati', pinPrefix: '517', revenueDivisions: ['Tirupati', 'Gudur', 'Sullurpeta', 'Srikalahasti'], majorTownsAndMandals: ['Tirupati', 'Tirumala', 'Chandragiri', 'Srikalahasti', 'Gudur', 'Sullurpeta (Sriharikota)', 'Tada (Sri City)', 'Venkatagiri'], nearestRail: 'Tirupati (TPTY) / Renigunta Jn', highways: ['NH-16', 'NH-71', 'NH-140'] },
  { district: 'Chittoor', hq: 'Chittoor', pinPrefix: '517', revenueDivisions: ['Chittoor', 'Palamaner', 'Kuppam', 'Nagari'], majorTownsAndMandals: ['Chittoor', 'Kuppam', 'Palamaner', 'Punganur', 'Nagari', 'Bangarupalem', 'Kanipakam', 'Gudipala'], nearestRail: 'Chittoor (CTO) / Kuppam', highways: ['NH-40', 'NH-69'] },
  { district: 'Annamayya', hq: 'Madanapalle', pinPrefix: '517 / 516', revenueDivisions: ['Madanapalle', 'Rayachoti', 'Rajampet'], majorTownsAndMandals: ['Madanapalle', 'Rayachoti', 'Rajampet', 'Pileru', 'Horsley Hills', 'Kalikiri', 'Lakkireddypalle', 'Tamballapalle'], nearestRail: 'Rajampet (RJP) / Madanapalle Rd', highways: ['NH-40', 'NH-716'] },
  { district: 'YSR Kadapa', hq: 'Kadapa', pinPrefix: '516', revenueDivisions: ['Kadapa', 'Jammalamadugu', 'Badvel', 'Pulivendula'], majorTownsAndMandals: ['Kadapa', 'Proddatur', 'Pulivendula', 'Jammalamadugu (Gandikota)', 'Badvel', 'Mydukur', 'Kamalapuram', 'Vempalle'], nearestRail: 'Kadapa (HX)', highways: ['NH-40', 'NH-67'] },
  { district: 'Nandyal', hq: 'Nandyal', pinPrefix: '518', revenueDivisions: ['Nandyal', 'Atmakur', 'Dhone'], majorTownsAndMandals: ['Nandyal', 'Srisailam', 'Allagadda (Ahobilam)', 'Dhone', 'Banaganapalle (Belum)', 'Nandikotkur', 'Atmakur', 'Betamcherla'], nearestRail: 'Nandyal (NDL)', highways: ['NH-40', 'NH-44'] },
  { district: 'Kurnool', hq: 'Kurnool', pinPrefix: '518', revenueDivisions: ['Kurnool', 'Adoni', 'Pattikonda'], majorTownsAndMandals: ['Kurnool', 'Orvakal', 'Adoni', 'Yemmiganur', 'Mantralayam', 'Alur', 'Pattikonda', 'Kodumur'], nearestRail: 'Kurnool City (KRNT) / Guntakal', highways: ['NH-44', 'NH-40', 'NH-167'] },
  { district: 'Anantapur', hq: 'Anantapur', pinPrefix: '515', revenueDivisions: ['Anantapur', 'Guntakal', 'Kalyandurg'], majorTownsAndMandals: ['Anantapur', 'Tadipatri', 'Guntakal', 'Gooty', 'Rayadurgam', 'Kalyandurg', 'Uravakonda', 'Singanamala'], nearestRail: 'Guntakal Jn (GTL) / Anantapur', highways: ['NH-44', 'NH-67'] },
  { district: 'Sri Sathya Sai', hq: 'Puttaparthi', pinPrefix: '515', revenueDivisions: ['Puttaparthi', 'Dharmavaram', 'Kadiri', 'Penukonda'], majorTownsAndMandals: ['Puttaparthi', 'Dharmavaram', 'Hindupur', 'Kadiri', 'Penukonda (Kia)', 'Lepakshi', 'Madakasira', 'Bukkapatnam'], nearestRail: 'Dharmavaram Jn (DMM) / Sri Sathya Sai Prasanthi Nilayam', highways: ['NH-44', 'NH-716G'] },
];

export interface SportsInnovationItem {
  name: string;
  domain: 'Sports Legend' | 'Telugu Cinema Hub' | 'Startups & Deep-Tech';
  district: string;
  milestone: string;
  detail: string;
}

export const AP_SPORTS_AND_INNOVATION: SportsInnovationItem[] = [
  { name: 'Karnam Malleswari', domain: 'Sports Legend', district: 'Srikakulam', milestone: 'First Indian Woman Olympic Medalist (Sydney 2000)', detail: 'Weightlifting pioneer born in Voosavanipeta, Amadalavalasa mandal (Srikakulam).' },
  { name: 'Satwiksairaj Rankireddy', domain: 'Sports Legend', district: 'Dr. B.R. Ambedkar Konaseema', milestone: 'Asian Games Gold & World #1 Men’s Doubles', detail: 'Badminton star from Amalapuram representing India’s fastest badminton smash record.' },
  { name: 'Kidambi Srikanth & P.V. Sindhu (AP Roots)', domain: 'Sports Legend', district: 'Guntur', milestone: 'World Championship Gold / Olympic Medalist Lineage', detail: 'Guntur & Vijayawada badminton-athletics tradition powering India’s shuttlers.' },
  { name: 'Nitish Kumar Reddy & K.S. Bharat', domain: 'Sports Legend', district: 'Visakhapatnam', milestone: 'Indian Test & International Cricket Stars', detail: 'Rising Visakhapatnam ACA-VDCA cricketing talents starring for India internationally.' },
  { name: 'Visakhapatnam Film City & Ramanaidu Studios', domain: 'Telugu Cinema Hub', district: 'Visakhapatnam', milestone: 'Coastal Tollywood Production Cluster', detail: 'Rushikonda hill studios & Araku–Konaseema scenic shoots anchoring AP’s coastal cinema sector.' },
  { name: 'Vizag Fintech Valley, Millennium Towers & AI Startups', domain: 'Startups & Deep-Tech', district: 'Visakhapatnam', milestone: 'Ratan Tata Innovation Hub & IT Exports', detail: 'Software, fintech, quantum-ready startups & 5 lakh+ sqm IT plug-and-play ecosystem.' },
  { name: 'Tirupati EMCs & Drone/EV Startups', domain: 'Startups & Deep-Tech', district: 'Tirupati', milestone: 'Mobile, Electronics & Orvakal–Sri City Links', detail: 'Hardware assembly, semiconductors, and IIT Tirupati deep-tech incubation startups.' },
  { name: 'Orvakal Drone City & Kurnool Clean-Tech', domain: 'Startups & Deep-Tech', district: 'Kurnool', milestone: 'India’s Dedicated 300-Acre Drone Testing Zone', detail: 'UAV testing corridors, solar R&D, and agro-tech startups near Kurnool Airport.' },
];
