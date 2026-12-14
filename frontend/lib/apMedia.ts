/**
 * Shared local AP WebP media mapper (verified assets under /public/media/)
 * so every screen—Districts, Modules, Reservoirs, Briefings—displays authentic AP imagery.
 */

export const AP_MEDIA = {
  vizagCoast: '/media/ap-vizag-coast.webp',
  amaravatiFuture: '/media/ap-amaravati-future.webp',
  arakuValley: '/media/ap-araku-valley.webp',
  quantumHydrogen: '/media/ap-quantum-hydrogen.webp',
  gandikotaCanyon: '/media/ap-gandikota-canyon.webp',
  tirumalaSunrise: '/media/ap-tirumala-sunrise.webp',
  konaseemaDelta: '/media/ap-konaseema-delta.webp',
  lepakshiHeritage: '/media/ap-lepakshi-heritage.webp',
} as const;

const DISTRICT_IMAGE_MAP: Record<string, string> = {
  Visakhapatnam: AP_MEDIA.vizagCoast,
  Anakapalli: AP_MEDIA.quantumHydrogen,
  Vizianagaram: AP_MEDIA.vizagCoast,
  Srikakulam: AP_MEDIA.arakuValley,
  'Parvathipuram Manyam': AP_MEDIA.arakuValley,
  'Alluri Sitharama Raju': AP_MEDIA.arakuValley,
  Kakinada: AP_MEDIA.quantumHydrogen,
  'East Godavari': AP_MEDIA.konaseemaDelta,
  'Dr. B.R. Ambedkar Konaseema': AP_MEDIA.konaseemaDelta,
  'West Godavari': AP_MEDIA.konaseemaDelta,
  Eluru: AP_MEDIA.konaseemaDelta,
  Polavaram: AP_MEDIA.konaseemaDelta,
  NTR: AP_MEDIA.amaravatiFuture,
  Guntur: AP_MEDIA.amaravatiFuture,
  Palnadu: AP_MEDIA.amaravatiFuture,
  Krishna: AP_MEDIA.konaseemaDelta,
  Bapatla: AP_MEDIA.vizagCoast,
  Prakasam: AP_MEDIA.vizagCoast,
  Markapuram: AP_MEDIA.gandikotaCanyon,
  'Sri Potti Sriramulu Nellore': AP_MEDIA.tirumalaSunrise,
  Tirupati: AP_MEDIA.tirumalaSunrise,
  Chittoor: AP_MEDIA.tirumalaSunrise,
  Annamayya: AP_MEDIA.tirumalaSunrise,
  'YSR Kadapa': AP_MEDIA.gandikotaCanyon,
  Nandyal: AP_MEDIA.gandikotaCanyon,
  Kurnool: AP_MEDIA.gandikotaCanyon,
  Anantapur: AP_MEDIA.lepakshiHeritage,
  'Sri Sathya Sai': AP_MEDIA.lepakshiHeritage,
};

export function getDistrictMedia(district: string, region?: string): string {
  if (DISTRICT_IMAGE_MAP[district]) return DISTRICT_IMAGE_MAP[district];
  if (region === 'Uttarandhra') return AP_MEDIA.arakuValley;
  if (region === 'Godavari Delta') return AP_MEDIA.konaseemaDelta;
  if (region === 'Rayalaseema') return AP_MEDIA.gandikotaCanyon;
  return AP_MEDIA.amaravatiFuture;
}

const MODULE_IMAGE_MAP: Record<string, string> = {
  '/encyclopedia': AP_MEDIA.lepakshiHeritage,
  '/analytics': AP_MEDIA.amaravatiFuture,
  '/constituencies': AP_MEDIA.tirumalaSunrise,
  '/tourism': AP_MEDIA.arakuValley,
  '/ai-agents': AP_MEDIA.quantumHydrogen,
  '/ai-lab': AP_MEDIA.amaravatiFuture,
  '/weather': AP_MEDIA.vizagCoast,
  '/horizon-3d': AP_MEDIA.vizagCoast,
  '/water-grid': AP_MEDIA.konaseemaDelta,
  '/economy': AP_MEDIA.quantumHydrogen,
  '/schemes': AP_MEDIA.tirumalaSunrise,
  '/future-ap': AP_MEDIA.amaravatiFuture,
  '/districts': AP_MEDIA.konaseemaDelta,
  '/ap-map': AP_MEDIA.gandikotaCanyon,
  '/compare': AP_MEDIA.lepakshiHeritage,
  '/news': AP_MEDIA.vizagCoast,
  '/sources': AP_MEDIA.quantumHydrogen,
  '/briefing-history': AP_MEDIA.amaravatiFuture,
};

export function getModuleMedia(href: string): string {
  return MODULE_IMAGE_MAP[href] || AP_MEDIA.vizagCoast;
}

export function getBasinMedia(basin: string, id?: string): string {
  if (id === 'polavaram' || basin === 'Godavari') return AP_MEDIA.konaseemaDelta;
  if (id === 'srisailam' || id === 'nagarjuna-sagar' || id === 'veligonda') return AP_MEDIA.gandikotaCanyon;
  if (id === 'prakasam') return AP_MEDIA.amaravatiFuture;
  return AP_MEDIA.arakuValley;
}
