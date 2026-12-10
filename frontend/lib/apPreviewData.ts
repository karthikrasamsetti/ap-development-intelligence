export const projects = [
  { id: 'solar', title: 'Coastal Solar Components Park', company: 'Coastal Volt Industries', district: 'Prakasam', site: 'Illustrative industrial area near Ongole', sector: 'Clean energy', kind: 'investment', stage: 'Grounded', investment: 640, expected: 1200, actual: null, date: '16 Nov 2026', status: 'Reviewed example', impact: 'The proposal includes an apprenticeship programme for local electrical and fabrication trainees. Participant numbers have yet to be supplied.', milestones: [['12 May 2026', 'Proposal announced'], ['3 Aug 2026', 'MoU signed'], ['16 Nov 2026', 'Site preparation reported']], source: 'Sample construction progress note', quote: 'Site preparation began on 16 November. The developer projects 1,200 roles once operations are established.' },
  { id: 'cold-chain', title: 'Godavari Cold Chain Hub', company: 'Delta Fresh Logistics', district: 'Kakinada', site: 'District-level location', sector: 'Logistics', kind: 'infrastructure', stage: 'Operational', investment: 115, expected: 240, actual: 86, date: '11 Nov 2026', status: 'Reviewed example', impact: 'A sample operations report describes refrigeration capacity for fisheries cooperatives and records 86 direct roles. Indirect employment is unavailable.', milestones: [['4 Feb 2026', 'Project approved'], ['9 Apr 2026', 'Construction started'], ['11 Nov 2026', 'Operations began']], source: 'Sample operations report', quote: 'The hub opened on 11 November with 86 direct roles recorded in the operations report.' },
  { id: 'bus', title: 'Nandyal Regional Bus Interchange', company: 'Regional Transport Programme', district: 'Nandyal', site: 'District-level location', sector: 'Public transport', kind: 'infrastructure', stage: 'Announced', investment: 78, expected: null, actual: null, date: '8 Nov 2026', status: 'Unreviewed example', impact: 'The announcement describes a potential transfer hub for nearby villages. Service schedules and beneficiary counts are unavailable.', milestones: [['8 Nov 2026', 'Proposal announced']], source: 'Sample concept announcement', quote: 'The proposed interchange would provide a common transfer point for regional bus routes.' },
  { id: 'electronics', title: 'Coastal Electronics Assembly Campus', company: 'Example Circuit Works', district: 'Visakhapatnam', site: 'District-level location', sector: 'Electronics', kind: 'investment', stage: 'MoU signed', investment: 320, expected: 460, actual: null, date: '5 Nov 2026', status: 'Conflicting evidence example', impact: 'Two sample documents give different expected employment numbers. The difference is flagged for review.', milestones: [['5 Nov 2026', 'MoU signed']], source: 'Sample MoU summary', quote: 'The summary estimates 460 positions. A separate sample announcement estimates 520 positions.' },
] as const;

export const modules = [
  ['investments', 'Investments & MoUs', 'Compare companies, commitments and delivery stages.'],
  ['infrastructure', 'Infrastructure & Projects', 'Follow roads, ports, transport, and public works.'],
  ['schemes', 'Government Schemes', 'Find programmes, benefits and how to apply.'],
  ['impact', 'Public Impact', 'Explore jobs, access to services and local effects.'],
  ['district', 'District Intelligence', 'Open a district and see what is changing.'],
  ['future', 'Future AP', 'Browse proposals, targets and upcoming milestones.'],
  ['opportunities', 'Policies & Opportunities', 'Explore tenders, incentives and policy changes.'],
  ['briefing', 'Daily AP Briefing', 'Read a dated, source-linked daily edition.'],
] as const;

export const schemes = [
  { title: 'Rural Skills Fellowship', audience: 'Students', benefit: 'Training stipend and placement support', eligibility: 'Sample criteria: ages 18–25, resident of a participating district', district: 'Prakasam', steps: 'Check eligibility at a district skills centre, then submit the sample application checklist.' },
  { title: 'Cooperative Cold Storage Grant', audience: 'Farmers', benefit: 'Illustrative grant toward shared refrigeration', eligibility: 'Sample criteria: registered producer or fisheries cooperative', district: 'Kakinada', steps: 'Prepare registration and a project estimate for the district programme office.' },
  { title: 'Small Business Equipment Support', audience: 'Businesses', benefit: 'Illustrative equipment purchase support', eligibility: 'Sample criteria: eligible district enterprise with basic registration', district: 'Nandyal', steps: 'Compile registration and equipment quotations for the sample review process.' },
];

export const opportunities = [
  { title: 'Solar component supplier registration', type: 'Industrial incentive', issuer: 'Sample industry office', deadline: '18 Dec 2026', detail: 'Illustrative supplier eligibility, procurement notice, and incentive information.' },
  { title: 'Regional transit design study', type: 'Tender', issuer: 'Sample transport office', deadline: '9 Dec 2026', detail: 'Illustrative design-study opportunity with an example submission checklist.' },
  { title: 'Coastal enterprise policy update', type: 'Policy', issuer: 'Sample economic development office', deadline: 'No fixed deadline', detail: 'Illustrative policy summary covering eligible sectors and application requirements.' },
];

export type PreviewProject = typeof projects[number];
