export interface QuizQuestion {
  id: string;
  category: 'History' | 'Geography & Districts' | 'Electoral' | 'Tourism & GI' | 'Future AP 2047';
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const AP_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'History',
    question: 'Which ancient town on the Krishna River served as the eastern Satavahana capital associated with the Amaravati Stupa?',
    options: ['Dharanikota', 'Vengi', 'Chandragiri', 'Kondapalli'],
    answerIndex: 0,
    explanation: 'Dharanikota (modern Amaravati in Palnadu/Guntur) was the Satavahana river-port capital and center of the Amaravati School of Buddhist Art.',
  },
  {
    id: 'q2',
    category: 'Geography & Districts',
    question: 'Following administrative reorganization to 28 districts, what are the headquarters of the newly formed Polavaram and Markapuram districts?',
    options: [
      'Eluru & Ongole',
      'Rampachodavaram & Markapuram',
      'Paderu & Kandukur',
      'Rajamahendravaram & Darsi',
    ],
    answerIndex: 1,
    explanation: 'Polavaram district is headquartered at Rampachodavaram, and Markapuram district (carved from western Prakasam) is headquartered at Markapuram.',
  },
  {
    id: 'q3',
    category: 'Electoral',
    question: 'How many Assembly and Lok Sabha constituencies does Andhra Pradesh have, and what was the 2024 NDA total in the Assembly?',
    options: [
      '175 Assembly, 25 Lok Sabha · NDA won 164',
      '150 Assembly, 22 Lok Sabha · NDA won 140',
      '175 Assembly, 25 Lok Sabha · NDA won 135',
      '200 Assembly, 28 Lok Sabha · NDA won 164',
    ],
    answerIndex: 0,
    explanation: 'AP has 175 Assembly seats (2024: TDP 135 + JSP 21 + BJP 8 = 164 NDA, YSRCP 11) and 25 Lok Sabha seats (NDA 21, YSRCP 4).',
  },
  {
    id: 'q4',
    category: 'Future AP 2047',
    question: 'Which mega deep-tech project in Visakhapatnam carries a $15 billion (2026–2030) commitment alongside America-India Connect subsea cables?',
    options: [
      'Orvakal Drone City',
      'Google AI Data Center Hub',
      'Sri City EMC-2',
      'Pudimadaka Refinery',
    ],
    answerIndex: 1,
    explanation: 'Google committed $15 billion (2026–2030) for a 600-acre gigawatt-scale AI Data Center Hub in Visakhapatnam with AdaniConneX and Airtel Nxtra.',
  },
  {
    id: 'q5',
    category: 'Tourism & GI',
    question: 'Which district is home to both the Gandikota Gorge (“Grand Canyon of India”) and the Kopparthy Smart Industrial City?',
    options: ['Anantapur', 'Nandyal', 'YSR Kadapa', 'Kurnool'],
    answerIndex: 2,
    explanation: 'YSR Kadapa hosts the Pennar River gorge at Gandikota as well as the NICDC Kopparthy Smart Industrial City.',
  },
  {
    id: 'q6',
    category: 'History',
    question: 'On 1 October 1953, Andhra State became independent India’s first linguistic state. Who was its first Chief Minister and which city was its capital?',
    options: [
      'Potti Sriramulu · Vijayawada',
      'Tanguturi Prakasam Pantulu · Kurnool',
      'Kandukuri Veeresalingam · Rajahmundry',
      'Neelam Sanjiva Reddy · Tirupati',
    ],
    answerIndex: 1,
    explanation: 'Following Amarajeevi Potti Sriramulu’s fast, Andhra State was formed on 1 Oct 1953 with Kurnool as capital and Tanguturi Prakasam as Chief Minister.',
  },
  {
    id: 'q7',
    category: 'Tourism & GI',
    question: 'Which pair of Andhra Pradesh GI tags matches correctly with its origin district?',
    options: [
      'Etikoppaka Toys – Anakapalli & Pootharekulu – Konaseema',
      'Bobbili Veena – Guntur & Kondapalli Toys – Srikakulam',
      'Dharmavaram Silk – Kakinada & Araku Coffee – Nellore',
      'Mangalagiri Sarees – Kurnool & Bandar Laddu – Chittoor',
    ],
    answerIndex: 0,
    explanation: 'Etikoppaka lacquerware originates in Anakapalli district, and Atreyapuram Pootharekulu originates in Dr. B.R. Ambedkar Konaseema district.',
  },
  {
    id: 'q8',
    category: 'Future AP 2047',
    question: 'What is the target economic scale of “Swarna Andhra @ 2047” and its three mega growth hubs?',
    options: [
      '$1 Trillion · Kurnool, Nellore, Kakinada',
      '$2.4 Trillion · Visakhapatnam, Amaravati, Tirupati',
      '$5 Trillion · Vijayawada, Guntur, Rajahmundry',
      '$1.5 Trillion · Tirupati, Anantapur, Ongole',
    ],
    answerIndex: 1,
    explanation: 'Swarna Andhra @ 2047 (prepared with NITI Aayog) targets a $2.4 trillion economy anchored by Visakhapatnam, Amaravati, and Tirupati.',
  },
];
