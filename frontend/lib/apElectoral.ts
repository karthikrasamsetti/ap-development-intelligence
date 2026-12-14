export type PartyCode = 'TDP' | 'JSP' | 'BJP' | 'YSRCP';
export type ReservationType = 'GEN' | 'SC' | 'ST';

export interface LokSabhaSeat {
  no: number;
  name: string;
  reservation: ReservationType;
  districts: string[];
  winner: string;
  party: PartyCode;
  alliance: 'NDA' | 'YSRCP';
}

export interface AssemblyConstituency {
  name: string;
  district: string;
  lokSabha: string;
  reservation: ReservationType;
  winner: string;
  party: PartyCode;
  alliance: 'NDA' | 'YSRCP';
  note?: string;
}

export const AP_ELECTORAL_SUMMARY = {
  electionYear: '2024 General & Legislative Assembly Elections',
  pollingDate: '13 May 2024',
  resultDate: '4 June 2024',
  chiefMinister: { name: 'N. Chandrababu Naidu', party: 'TDP' as PartyCode, constituency: 'Kuppam' },
  deputyChiefMinister: { name: 'Pawan Kalyan', party: 'JSP' as PartyCode, constituency: 'Pithapuram' },
  assembly: {
    total: 175,
    majority: 88,
    ndaTotal: 164,
    parties: [
      { party: 'TDP' as PartyCode, name: 'Telugu Desam Party', seats: 135, alliance: 'NDA', color: '#f59e0b' },
      { party: 'JSP' as PartyCode, name: 'Jana Sena Party', seats: 21, alliance: 'NDA', color: '#ef4444' },
      { party: 'BJP' as PartyCode, name: 'Bharatiya Janata Party', seats: 8, alliance: 'NDA', color: '#f97316' },
      { party: 'YSRCP' as PartyCode, name: 'YSR Congress Party', seats: 11, alliance: 'Opposition', color: '#2563eb' },
    ],
  },
  lokSabha: {
    total: 25,
    ndaTotal: 21,
    parties: [
      { party: 'TDP' as PartyCode, seats: 16, color: '#f59e0b' },
      { party: 'BJP' as PartyCode, seats: 3, color: '#f97316' },
      { party: 'JSP' as PartyCode, seats: 2, color: '#ef4444' },
      { party: 'YSRCP' as PartyCode, seats: 4, color: '#2563eb' },
    ],
  },
  otherHouses: {
    rajyaSabha: 11,
    legislativeCouncil: 58,
  },
} as const;

export const LOK_SABHA_SEATS: LokSabhaSeat[] = [
  { no: 1, name: 'Araku', reservation: 'ST', districts: ['Alluri Sitharama Raju', 'Parvathipuram Manyam', 'Polavaram'], winner: 'Gumma Thanuja Rani', party: 'YSRCP', alliance: 'YSRCP' },
  { no: 2, name: 'Srikakulam', reservation: 'GEN', districts: ['Srikakulam'], winner: 'Kinjarapu Rammohan Naidu', party: 'TDP', alliance: 'NDA' },
  { no: 3, name: 'Vizianagaram', reservation: 'GEN', districts: ['Vizianagaram', 'Srikakulam'], winner: 'Appalanaidu Kalisetti', party: 'TDP', alliance: 'NDA' },
  { no: 4, name: 'Visakhapatnam', reservation: 'GEN', districts: ['Visakhapatnam'], winner: 'Sribharat Mathukumili', party: 'TDP', alliance: 'NDA' },
  { no: 5, name: 'Anakapalle', reservation: 'GEN', districts: ['Anakapalli', 'Visakhapatnam'], winner: 'C. M. Ramesh', party: 'BJP', alliance: 'NDA' },
  { no: 6, name: 'Kakinada', reservation: 'GEN', districts: ['Kakinada'], winner: 'Tangella Uday Srinivas', party: 'JSP', alliance: 'NDA' },
  { no: 7, name: 'Amalapuram', reservation: 'SC', districts: ['Dr. B.R. Ambedkar Konaseema'], winner: 'G. M. Harish (Balayogi)', party: 'TDP', alliance: 'NDA' },
  { no: 8, name: 'Rajahmundry', reservation: 'GEN', districts: ['East Godavari'], winner: 'Daggubati Purandeswari', party: 'BJP', alliance: 'NDA' },
  { no: 9, name: 'Narsapuram', reservation: 'GEN', districts: ['West Godavari'], winner: 'Bhupathi Raju Srinivasa Varma', party: 'BJP', alliance: 'NDA' },
  { no: 10, name: 'Eluru', reservation: 'GEN', districts: ['Eluru', 'Polavaram'], winner: 'Putta Mahesh Kumar', party: 'TDP', alliance: 'NDA' },
  { no: 11, name: 'Machilipatnam', reservation: 'GEN', districts: ['Krishna'], winner: 'Balashowry Vallabhaneni', party: 'JSP', alliance: 'NDA' },
  { no: 12, name: 'Vijayawada', reservation: 'GEN', districts: ['NTR'], winner: 'Kesineni Sivanath (Chinni)', party: 'TDP', alliance: 'NDA' },
  { no: 13, name: 'Guntur', reservation: 'GEN', districts: ['Guntur'], winner: 'Dr. Chandra Sekhar Pemmasani', party: 'TDP', alliance: 'NDA' },
  { no: 14, name: 'Narasaraopet', reservation: 'GEN', districts: ['Palnadu'], winner: 'Lavu Srikrishna Devarayalu', party: 'TDP', alliance: 'NDA' },
  { no: 15, name: 'Bapatla', reservation: 'SC', districts: ['Bapatla', 'Prakasam'], winner: 'Krishna Prasad Tenneti', party: 'TDP', alliance: 'NDA' },
  { no: 16, name: 'Ongole', reservation: 'GEN', districts: ['Prakasam', 'Markapuram'], winner: 'Magunta Sreenivasulu Reddy', party: 'TDP', alliance: 'NDA' },
  { no: 17, name: 'Nandyal', reservation: 'GEN', districts: ['Nandyal'], winner: 'Dr. Byreddy Shabari', party: 'TDP', alliance: 'NDA' },
  { no: 18, name: 'Kurnool', reservation: 'GEN', districts: ['Kurnool'], winner: 'Bastipati Nagaraju Panchalingala', party: 'TDP', alliance: 'NDA' },
  { no: 19, name: 'Ananthapur', reservation: 'GEN', districts: ['Anantapur'], winner: 'Ambica G. Lakshminarayana Valmiki', party: 'TDP', alliance: 'NDA' },
  { no: 20, name: 'Hindupur', reservation: 'GEN', districts: ['Sri Sathya Sai'], winner: 'B. K. Parthasarathi', party: 'TDP', alliance: 'NDA' },
  { no: 21, name: 'Kadapa', reservation: 'GEN', districts: ['YSR Kadapa'], winner: 'Y. S. Avinash Reddy', party: 'YSRCP', alliance: 'YSRCP' },
  { no: 22, name: 'Nellore', reservation: 'GEN', districts: ['Sri Potti Sriramulu Nellore', 'Prakasam'], winner: 'Prabhakar Reddy Vemireddy', party: 'TDP', alliance: 'NDA' },
  { no: 23, name: 'Tirupati', reservation: 'SC', districts: ['Tirupati', 'Sri Potti Sriramulu Nellore'], winner: 'Gurumoorthy Maddila', party: 'YSRCP', alliance: 'YSRCP' },
  { no: 24, name: 'Rajampet', reservation: 'GEN', districts: ['Annamayya', 'Chittoor', 'YSR Kadapa'], winner: 'P. V. Midhun Reddy', party: 'YSRCP', alliance: 'YSRCP' },
  { no: 25, name: 'Chittoor', reservation: 'SC', districts: ['Chittoor', 'Tirupati'], winner: 'Daggumalla Prasada Rao', party: 'TDP', alliance: 'NDA' },
];

const row = (
  name: string,
  district: string,
  lokSabha: string,
  reservation: ReservationType,
  winner: string,
  party: PartyCode,
  note?: string
): AssemblyConstituency => ({
  name,
  district,
  lokSabha,
  reservation,
  winner,
  party,
  alliance: party === 'YSRCP' ? 'YSRCP' : 'NDA',
  note,
});

export const ASSEMBLY_CONSTITUENCIES: AssemblyConstituency[] = [
  // Srikakulam
  row('Ichchapuram', 'Srikakulam', 'Srikakulam', 'GEN', 'Bendalam Ashok', 'TDP'),
  row('Palasa', 'Srikakulam', 'Srikakulam', 'GEN', 'Gouthu Sireesha', 'TDP'),
  row('Tekkali', 'Srikakulam', 'Srikakulam', 'GEN', 'Kinjarapu Atchannaidu', 'TDP'),
  row('Pathapatnam', 'Srikakulam', 'Srikakulam', 'GEN', 'Mamidi Govinda Rao', 'TDP'),
  row('Srikakulam', 'Srikakulam', 'Srikakulam', 'GEN', 'Gondu Shankar', 'TDP'),
  row('Amadalavalasa', 'Srikakulam', 'Srikakulam', 'GEN', 'Koona Ravi Kumar', 'TDP'),
  row('Narasannapeta', 'Srikakulam', 'Srikakulam', 'GEN', 'Baggu Ramanamurthy', 'TDP'),
  row('Etcherla', 'Srikakulam', 'Vizianagaram', 'GEN', 'Nadukuditi Eswara Rao', 'BJP'),
  // Parvathipuram Manyam
  row('Palakonda', 'Parvathipuram Manyam', 'Araku', 'ST', 'Nimmaka Jaya Krishna', 'JSP'),
  row('Kurupam', 'Parvathipuram Manyam', 'Araku', 'ST', 'Thoyaka Jagadeeswari', 'TDP'),
  row('Parvathipuram', 'Parvathipuram Manyam', 'Araku', 'SC', 'Bonela Vijaya Chandra', 'TDP'),
  row('Salur', 'Parvathipuram Manyam', 'Araku', 'ST', 'Gummidi Sandhyarani', 'TDP'),
  // Vizianagaram
  row('Rajam', 'Vizianagaram', 'Vizianagaram', 'SC', 'Kondru Murali Mohan', 'TDP'),
  row('Bobbili', 'Vizianagaram', 'Vizianagaram', 'GEN', 'R.V.S.K.K. Ranga Rao (Baby Nayana)', 'TDP'),
  row('Cheepurupalli', 'Vizianagaram', 'Vizianagaram', 'GEN', 'Kimidi Kalavenkata Rao', 'TDP'),
  row('Gajapathinagaram', 'Vizianagaram', 'Vizianagaram', 'GEN', 'Kondapalli Srinivas', 'TDP'),
  row('Nellimarla', 'Vizianagaram', 'Vizianagaram', 'GEN', 'Lokam Nagarjuna', 'JSP'),
  row('Vizianagaram', 'Vizianagaram', 'Vizianagaram', 'GEN', 'Pusapati Aditi Vijayalakshmi Gajapathi Raju', 'TDP'),
  row('Srungavarapukota', 'Vizianagaram', 'Visakhapatnam', 'GEN', 'Kolla Lalitha Kumari', 'TDP'),
  // Alluri Sitharama Raju & Polavaram
  row('Araku Valley', 'Alluri Sitharama Raju', 'Araku', 'ST', 'Regam Matyalingam', 'YSRCP'),
  row('Paderu', 'Alluri Sitharama Raju', 'Araku', 'ST', 'Matsyarasa Visweswara Raju', 'YSRCP'),
  row('Rampachodavaram', 'Polavaram', 'Araku', 'ST', 'Miriyala Sireesha Devi', 'TDP', 'Headquarters of Polavaram district'),
  // Visakhapatnam
  row('Bheemili', 'Visakhapatnam', 'Visakhapatnam', 'GEN', 'Ganta Srinivasa Rao', 'TDP'),
  row('Visakhapatnam East', 'Visakhapatnam', 'Visakhapatnam', 'GEN', 'Velagapudi Ramakrishna Babu', 'TDP'),
  row('Visakhapatnam South', 'Visakhapatnam', 'Visakhapatnam', 'GEN', 'Vamsi Krishna Srinivas Yadav', 'JSP'),
  row('Visakhapatnam North', 'Visakhapatnam', 'Visakhapatnam', 'GEN', 'P. Vishnu Kumar Raju', 'BJP'),
  row('Visakhapatnam West', 'Visakhapatnam', 'Visakhapatnam', 'GEN', 'P.G.V.R. Naidu (Gan Babu)', 'TDP'),
  row('Gajuwaka', 'Visakhapatnam', 'Visakhapatnam', 'GEN', 'Palla Srinivasa Rao', 'TDP'),
  // Anakapalli
  row('Chodavaram', 'Anakapalli', 'Anakapalle', 'GEN', 'Kalidindi Surya Naga Sanyasi Raju', 'TDP'),
  row('Madugula', 'Anakapalli', 'Anakapalle', 'GEN', 'Bandaru Satyanarayana Murthy', 'TDP'),
  row('Anakapalle', 'Anakapalli', 'Anakapalle', 'GEN', 'Konathala Ramakrishna', 'JSP'),
  row('Pendurthi', 'Anakapalli', 'Anakapalle', 'GEN', 'Panchakarla Ramesh Babu', 'JSP'),
  row('Elamanchili', 'Anakapalli', 'Anakapalle', 'GEN', 'Sundarapu Vijay Kumar', 'JSP'),
  row('Payakaraopet', 'Anakapalli', 'Anakapalle', 'SC', 'Vangalapudi Anitha', 'TDP'),
  row('Narsipatnam', 'Anakapalli', 'Anakapalle', 'GEN', 'Chintakayala Ayyannapatrudu', 'TDP', 'Assembly Speaker'),
  // Kakinada
  row('Tuni', 'Kakinada', 'Kakinada', 'GEN', 'Yanamala Divya', 'TDP'),
  row('Prathipadu (Kakinada)', 'Kakinada', 'Kakinada', 'GEN', 'Varupula Satya Prabha', 'TDP'),
  row('Pithapuram', 'Kakinada', 'Kakinada', 'GEN', 'Konidela Pawan Kalyan', 'JSP', 'Deputy Chief Minister'),
  row('Kakinada Rural', 'Kakinada', 'Kakinada', 'GEN', 'Pantham Venkateswara Rao', 'JSP'),
  row('Peddapuram', 'Kakinada', 'Kakinada', 'GEN', 'Nimmakayala Chinarajappa', 'TDP'),
  row('Kakinada City', 'Kakinada', 'Kakinada', 'GEN', 'Vanamadi Venkateswara Rao', 'TDP'),
  row('Jaggampeta', 'Kakinada', 'Kakinada', 'GEN', 'Jyothula Nehru', 'TDP'),
  // Dr. B.R. Ambedkar Konaseema
  row('Ramachandrapuram', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'GEN', 'Vasamsetti Subhash', 'TDP'),
  row('Mummidivaram', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'GEN', 'Datla Subba Raju', 'TDP'),
  row('Amalapuram', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'SC', 'Aithabathula Anandarao', 'TDP'),
  row('Razole', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'SC', 'Deva Varaprasad', 'JSP'),
  row('Gannavaram (Konaseema)', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'SC', 'Giddi Satyanarayana', 'JSP'),
  row('Kothapeta', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'GEN', 'Bandaru Satyananda Rao', 'TDP'),
  row('Mandapeta', 'Dr. B.R. Ambedkar Konaseema', 'Amalapuram', 'GEN', 'Vegulla Jogeswara Rao', 'TDP'),
  // East Godavari
  row('Anaparthy', 'East Godavari', 'Rajahmundry', 'GEN', 'Nallamilli Ramakrishna Reddy', 'BJP'),
  row('Rajahmundry City', 'East Godavari', 'Rajahmundry', 'GEN', 'Adireddy Srinivas', 'TDP'),
  row('Rajahmundry Rural', 'East Godavari', 'Rajahmundry', 'GEN', 'Gorantla Butchaiah Chowdary', 'TDP'),
  row('Rajanagaram', 'East Godavari', 'Rajahmundry', 'GEN', 'Bathula Balaramakrishna', 'JSP'),
  row('Kovvur', 'East Godavari', 'Rajahmundry', 'SC', 'Muppidi Venkateswara Rao', 'TDP'),
  row('Nidadavole', 'East Godavari', 'Rajahmundry', 'GEN', 'Kandula Durgesh', 'JSP'),
  row('Gopalapuram', 'East Godavari', 'Rajahmundry', 'SC', 'Maddipati Venkata Raju', 'TDP'),
  // West Godavari
  row('Achanta', 'West Godavari', 'Narsapuram', 'GEN', 'Pithani Satyanarayana', 'TDP'),
  row('Palacole', 'West Godavari', 'Narsapuram', 'GEN', 'Nimmala Ramanaidu', 'TDP'),
  row('Narasapuram', 'West Godavari', 'Narsapuram', 'GEN', 'Bommidi Nayakar', 'JSP'),
  row('Bhimavaram', 'West Godavari', 'Narsapuram', 'GEN', 'Pulaparthi Ramanjaneyulu', 'JSP'),
  row('Undi', 'West Godavari', 'Narsapuram', 'GEN', 'Kanumuru Raghu Rama Krishna Raju', 'TDP'),
  row('Tanuku', 'West Godavari', 'Narsapuram', 'GEN', 'Arimilli Radha Krishna', 'TDP'),
  row('Tadepalligudem', 'West Godavari', 'Narsapuram', 'GEN', 'Bolisetti Srinivas', 'JSP'),
  // Eluru & Polavaram
  row('Polavaram', 'Polavaram', 'Eluru', 'ST', 'Chirri Balaraju', 'JSP', 'Polavaram Project region'),
  row('Unguturu', 'Eluru', 'Eluru', 'GEN', 'Patsamatla Dharmaraju', 'JSP'),
  row('Denduluru', 'Eluru', 'Eluru', 'GEN', 'Chintamaneni Prabhakar', 'TDP'),
  row('Eluru', 'Eluru', 'Eluru', 'GEN', 'Badeti Radhakrishnaiah', 'TDP'),
  row('Chintalapudi', 'Eluru', 'Eluru', 'SC', 'Songa Roshan Kumar', 'TDP'),
  row('Nuzvid', 'Eluru', 'Eluru', 'GEN', 'Kolusu Parthasarathy', 'TDP'),
  row('Kaikalur', 'Eluru', 'Eluru', 'GEN', 'Kamineni Srinivas', 'BJP'),
  // Krishna
  row('Gannavaram', 'Krishna', 'Machilipatnam', 'GEN', 'Yarlagadda Venkata Rao', 'TDP'),
  row('Gudivada', 'Krishna', 'Machilipatnam', 'GEN', 'Venigandla Ramu', 'TDP'),
  row('Pedana', 'Krishna', 'Machilipatnam', 'GEN', 'Kagitha Krishna Prasad', 'TDP'),
  row('Machilipatnam', 'Krishna', 'Machilipatnam', 'GEN', 'Kollu Ravindra', 'TDP'),
  row('Avanigadda', 'Krishna', 'Machilipatnam', 'GEN', 'Mandali Buddha Prasad', 'JSP'),
  row('Pamarru', 'Krishna', 'Machilipatnam', 'SC', 'Varla Kumar Raja', 'TDP'),
  row('Penamaluru', 'Krishna', 'Machilipatnam', 'GEN', 'Bode Prasad', 'TDP'),
  // NTR
  row('Tiruvuru', 'NTR', 'Vijayawada', 'SC', 'Kolikapudi Srinivasa Rao', 'TDP'),
  row('Vijayawada West', 'NTR', 'Vijayawada', 'GEN', 'Y. S. Chowdary (Sujana)', 'BJP'),
  row('Vijayawada Central', 'NTR', 'Vijayawada', 'GEN', 'Bonda Umamaheswara Rao', 'TDP'),
  row('Vijayawada East', 'NTR', 'Vijayawada', 'GEN', 'Gadde Rammohan', 'TDP'),
  row('Mylavaram', 'NTR', 'Vijayawada', 'GEN', 'Vasantha Venkata Krishna Prasad', 'TDP'),
  row('Nandigama', 'NTR', 'Vijayawada', 'SC', 'Tangirala Sowmya', 'TDP'),
  row('Jaggayyapeta', 'NTR', 'Vijayawada', 'GEN', 'Sriram Rajagopal (Tataiah)', 'TDP'),
  // Guntur
  row('Tadikonda', 'Guntur', 'Guntur', 'SC', 'Tenali Sravan Kumar', 'TDP', 'Amaravati Capital Region'),
  row('Mangalagiri', 'Guntur', 'Guntur', 'GEN', 'Nara Lokesh', 'TDP', 'Amaravati Capital Region'),
  row('Ponnur', 'Guntur', 'Guntur', 'GEN', 'Dhulipalla Narendra Kumar', 'TDP'),
  row('Tenali', 'Guntur', 'Guntur', 'GEN', 'Nadendla Manohar', 'JSP'),
  row('Prathipadu (Guntur)', 'Guntur', 'Guntur', 'SC', 'Burla Ramanjaneyulu', 'TDP'),
  row('Guntur West', 'Guntur', 'Guntur', 'GEN', 'Galla Madhavi', 'TDP'),
  row('Guntur East', 'Guntur', 'Guntur', 'GEN', 'Mohammed Naseer Ahmed', 'TDP'),
  // Palnadu
  row('Pedakurapadu', 'Palnadu', 'Narasaraopet', 'GEN', 'Bhashyam Praveen', 'TDP'),
  row('Chilakaluripet', 'Palnadu', 'Narasaraopet', 'GEN', 'Prathipati Pulla Rao', 'TDP'),
  row('Narasaraopet', 'Palnadu', 'Narasaraopet', 'GEN', 'Chadalavada Aravinda Babu', 'TDP'),
  row('Sattenapalle', 'Palnadu', 'Narasaraopet', 'GEN', 'Kanna Lakshminarayana', 'TDP'),
  row('Vinukonda', 'Palnadu', 'Narasaraopet', 'GEN', 'Gonuguntla Venkata Siva Sitarama Anjaneyulu', 'TDP'),
  row('Gurajala', 'Palnadu', 'Narasaraopet', 'GEN', 'Yarapathineni Srinivasa Rao', 'TDP'),
  row('Macherla', 'Palnadu', 'Narasaraopet', 'GEN', 'Julakanti Brahmananda Reddy', 'TDP'),
  // Bapatla
  row('Vemuru', 'Bapatla', 'Bapatla', 'SC', 'Nakka Ananda Babu', 'TDP'),
  row('Repalle', 'Bapatla', 'Bapatla', 'GEN', 'Anagani Satya Prasad', 'TDP'),
  row('Bapatla', 'Bapatla', 'Bapatla', 'GEN', 'Vegesana Narendra Varma Raju', 'TDP'),
  row('Parchur', 'Bapatla', 'Bapatla', 'GEN', 'Yeluri Sambasiva Rao', 'TDP'),
  row('Addanki', 'Bapatla', 'Bapatla', 'GEN', 'Gottipati Ravi Kumar', 'TDP'),
  row('Chirala', 'Bapatla', 'Bapatla', 'GEN', 'Madduluri Malakondaiah Yadav', 'TDP'),
  // Prakasam & Markapuram
  row('Yerragondapalem', 'Markapuram', 'Ongole', 'SC', 'Tatiparthi Chandrasekhar', 'YSRCP', 'Western Prakasam / Markapuram belt'),
  row('Darsi', 'Prakasam', 'Ongole', 'GEN', 'Buchepalli Siva Prasad Reddy', 'YSRCP'),
  row('Santhanuthalapadu', 'Prakasam', 'Bapatla', 'SC', 'B. N. Vijay Kumar', 'TDP'),
  row('Ongole', 'Prakasam', 'Ongole', 'GEN', 'Damacharla Janardhana Rao', 'TDP'),
  row('Kandukur', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Inturi Nageswara Rao', 'TDP'),
  row('Kondapi', 'Prakasam', 'Ongole', 'SC', 'Dola Sree Bala Veeranjaneya Swamy', 'TDP'),
  row('Markapuram', 'Markapuram', 'Ongole', 'GEN', 'Kandula Narayana Reddy', 'TDP', 'Headquarters of Markapuram district'),
  row('Giddalur', 'Markapuram', 'Ongole', 'GEN', 'Muthumula Ashok Reddy', 'TDP'),
  row('Kanigiri', 'Markapuram', 'Ongole', 'GEN', 'Mukku Ugra Narasimha Reddy', 'TDP'),
  // Sri Potti Sriramulu Nellore
  row('Kavali', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Dagumati Venkata Krishna Reddy', 'TDP'),
  row('Atmakur', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Anam Ramanarayana Reddy', 'TDP'),
  row('Kovur', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Vemireddy Prashanthi Reddy', 'TDP'),
  row('Nellore City', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Ponguru Narayana', 'TDP'),
  row('Nellore Rural', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Kotamreddy Sridhar Reddy', 'TDP'),
  row('Sarvepalli', 'Sri Potti Sriramulu Nellore', 'Tirupati', 'GEN', 'Somireddy Chandramohan Reddy', 'TDP'),
  row('Udayagiri', 'Sri Potti Sriramulu Nellore', 'Nellore', 'GEN', 'Kakarla Suresh', 'TDP'),
  // Tirupati
  row('Gudur', 'Tirupati', 'Tirupati', 'SC', 'Pasam Sunil Kumar', 'TDP'),
  row('Sullurpeta', 'Tirupati', 'Tirupati', 'SC', 'Nelavala Vijayasree', 'TDP'),
  row('Venkatagiri', 'Tirupati', 'Tirupati', 'GEN', 'Kurugondla Ramakrishna', 'TDP'),
  row('Srikalahasti', 'Tirupati', 'Tirupati', 'GEN', 'Bojjala Venkata Sudhir Reddy', 'TDP'),
  row('Satyavedu', 'Tirupati', 'Tirupati', 'SC', 'Koneti Adimulam', 'TDP'),
  row('Tirupati', 'Tirupati', 'Tirupati', 'GEN', 'Arani Sreenivasulu', 'JSP'),
  row('Chandragiri', 'Tirupati', 'Chittoor', 'GEN', 'Pulivarthi Venkata Mani Prasad', 'TDP'),
  // Kurnool
  row('Kurnool', 'Kurnool', 'Kurnool', 'GEN', 'T. G. Bharath', 'TDP'),
  row('Pattikonda', 'Kurnool', 'Kurnool', 'GEN', 'K. E. Shyam Kumar', 'TDP'),
  row('Kodumur', 'Kurnool', 'Kurnool', 'SC', 'Boggula Dastagiri', 'TDP'),
  row('Yemmiganur', 'Kurnool', 'Kurnool', 'GEN', 'B. V. Jayanageswara Reddy', 'TDP'),
  row('Mantralayam', 'Kurnool', 'Kurnool', 'GEN', 'Y. Balanagi Reddy', 'YSRCP'),
  row('Adoni', 'Kurnool', 'Kurnool', 'GEN', 'Dr. P. V. Parthasarathi', 'BJP'),
  row('Alur', 'Kurnool', 'Kurnool', 'GEN', 'B. Virupakshi', 'YSRCP'),
  // Nandyal
  row('Allagadda', 'Nandyal', 'Nandyal', 'GEN', 'Bhuma Akhila Priya', 'TDP'),
  row('Srisailam', 'Nandyal', 'Nandyal', 'GEN', 'Budda Rajasekhara Reddy', 'TDP'),
  row('Nandikotkur', 'Nandyal', 'Nandyal', 'SC', 'Githa Jayasurya', 'TDP'),
  row('Panyam', 'Nandyal', 'Nandyal', 'GEN', 'Gowru Charitha Reddy', 'TDP'),
  row('Nandyal', 'Nandyal', 'Nandyal', 'GEN', 'N. M. D. Farooq', 'TDP'),
  row('Banaganapalle', 'Nandyal', 'Nandyal', 'GEN', 'B. C. Janardhan Reddy', 'TDP'),
  row('Dhone', 'Nandyal', 'Nandyal', 'GEN', 'Kotla Jaya Surya Prakasha Reddy', 'TDP'),
  // Anantapur
  row('Rayadurg', 'Anantapur', 'Ananthapur', 'GEN', 'Kalava Srinivasulu', 'TDP'),
  row('Uravakonda', 'Anantapur', 'Ananthapur', 'GEN', 'Payyavula Keshav', 'TDP'),
  row('Guntakal', 'Anantapur', 'Ananthapur', 'GEN', 'Gummanur Jayaram', 'TDP'),
  row('Tadipatri', 'Anantapur', 'Ananthapur', 'GEN', 'J. C. Ashmith Reddy', 'TDP'),
  row('Singanamala', 'Anantapur', 'Ananthapur', 'SC', 'Bandaru Sravani Sree', 'TDP'),
  row('Anantapur Urban', 'Anantapur', 'Ananthapur', 'GEN', 'Daggupati Venkateswara Prasad', 'TDP'),
  row('Kalyandurg', 'Anantapur', 'Ananthapur', 'GEN', 'Amilineni Surendra Babu', 'TDP'),
  row('Raptadu', 'Anantapur', 'Hindupur', 'GEN', 'Paritala Sunitha', 'TDP'),
  // Sri Sathya Sai
  row('Madakasira', 'Sri Sathya Sai', 'Hindupur', 'SC', 'M. S. Raju', 'TDP'),
  row('Hindupur', 'Sri Sathya Sai', 'Hindupur', 'GEN', 'Nandamuri Balakrishna', 'TDP'),
  row('Penukonda', 'Sri Sathya Sai', 'Hindupur', 'GEN', 'S. Savitha', 'TDP'),
  row('Puttaparthi', 'Sri Sathya Sai', 'Hindupur', 'GEN', 'Palle Sindhura Reddy', 'TDP'),
  row('Dharmavaram', 'Sri Sathya Sai', 'Hindupur', 'GEN', 'Y. Satya Kumar Yadav', 'BJP'),
  row('Kadiri', 'Sri Sathya Sai', 'Hindupur', 'GEN', 'Kandikunta Venkata Prasad', 'TDP'),
  // YSR Kadapa
  row('Badvel', 'YSR Kadapa', 'Kadapa', 'SC', 'Dr. Dasari Sudha', 'YSRCP'),
  row('Kadapa', 'YSR Kadapa', 'Kadapa', 'GEN', 'Reddeppagari Madhavi', 'TDP'),
  row('Pulivendla', 'YSR Kadapa', 'Kadapa', 'GEN', 'Y. S. Jagan Mohan Reddy', 'YSRCP'),
  row('Kamalapuram', 'YSR Kadapa', 'Kadapa', 'GEN', 'Putha Krishna Chaitanya Reddy', 'TDP'),
  row('Jammalamadugu', 'YSR Kadapa', 'Kadapa', 'GEN', 'C. Adinarayana Reddy', 'BJP'),
  row('Proddatur', 'YSR Kadapa', 'Kadapa', 'GEN', 'Nandyala Varada Rajula Reddy', 'TDP'),
  row('Mydukur', 'YSR Kadapa', 'Kadapa', 'GEN', 'Putta Sudhakar Yadav', 'TDP'),
  // Annamayya
  row('Rajampet', 'Annamayya', 'Rajampet', 'GEN', 'Akepati Amarnath Reddy', 'YSRCP'),
  row('Kodur', 'Annamayya', 'Rajampet', 'SC', 'Arava Sreedhar', 'JSP'),
  row('Rayachoti', 'Annamayya', 'Rajampet', 'GEN', 'Mandipalli Ramprasad Reddy', 'TDP'),
  row('Thamballapalle', 'Annamayya', 'Rajampet', 'GEN', 'Peddireddy Dwarakanath Reddy', 'YSRCP'),
  row('Pileru', 'Annamayya', 'Rajampet', 'GEN', 'Nallari Kishore Kumar Reddy', 'TDP'),
  row('Madanapalle', 'Annamayya', 'Rajampet', 'GEN', 'Shahjahan Basha', 'TDP', 'Headquarters of Annamayya district'),
  row('Punganur', 'Annamayya', 'Rajampet', 'GEN', 'Peddireddy Ramachandra Reddy', 'YSRCP'),
  // Chittoor
  row('Nagari', 'Chittoor', 'Chittoor', 'GEN', 'Gali Bhanu Prakash', 'TDP'),
  row('Gangadhara Nellore', 'Chittoor', 'Chittoor', 'SC', 'V. M. Thomas', 'TDP'),
  row('Chittoor', 'Chittoor', 'Chittoor', 'GEN', 'Gurajala Jagan Mohan', 'TDP'),
  row('Puthalapattu', 'Chittoor', 'Chittoor', 'SC', 'Kalikiri Murali Mohan', 'TDP'),
  row('Palamaner', 'Chittoor', 'Chittoor', 'GEN', 'N. Amaranatha Reddy', 'TDP'),
  row('Kuppam', 'Chittoor', 'Chittoor', 'GEN', 'N. Chandrababu Naidu', 'TDP', 'Chief Minister'),
];
