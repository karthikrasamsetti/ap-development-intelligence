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
  '/amaravati': '/media/amaravati-secretariat-render.webp',
  '/projects': '/media/amaravati-assembly-render.webp',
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

/**
 * Identifies locally generated AI illustrations under /media/*.webp so UI components
 * automatically display an explicit "AI Visual" badge whenever a generated asset is shown.
 */
export function isAiGeneratedMedia(url?: string | null): boolean {
  if (!url) return false;
  return /\/media\/(ap-|atlas-|amaravati-)[\w-]+\.webp$/i.test(url.trim());
}

/**
 * Maps local AP_MEDIA asset paths back to real Wikimedia/Wikipedia preset keys
 * so <APSmartImage /> can upgrade any card banner to real open photography automatically.
 */
export function getPresetKeyForMedia(url?: string | null): string {
  switch (url) {
    case AP_MEDIA.vizagCoast:
      return 'vizagCoast';
    case AP_MEDIA.amaravatiFuture:
      return 'amaravatiFuture';
    case AP_MEDIA.arakuValley:
      return 'arakuValley';
    case AP_MEDIA.quantumHydrogen:
      return 'quantumHydrogen';
    case AP_MEDIA.gandikotaCanyon:
      return 'gandikotaCanyon';
    case AP_MEDIA.tirumalaSunrise:
      return 'tirumalaSunrise';
    case AP_MEDIA.konaseemaDelta:
      return 'konaseemaDelta';
    case AP_MEDIA.lepakshiHeritage:
      return 'lepakshiHeritage';
    default:
      return '';
  }
}

export type LivePhotoItem = {
  id: string;
  url: string;
  pageUrl: string;
  title: string;
  source: 'Wikimedia Commons' | 'Wikipedia' | 'Openverse' | 'APDI Local Visual';
  license: string;
  artist: string;
  district?: string;
};

export const DISTRICT_PHOTO_QUERY_MAP: Record<string, { query: string; wikiTitle: string }> = {
  Visakhapatnam: { query: 'Visakhapatnam beach Kailasagiri port Andhra Pradesh', wikiTitle: 'Visakhapatnam' },
  Anakapalli: { query: 'Bojjannakonda Anakapalli temple Andhra Pradesh', wikiTitle: 'Bojjannakonda' },
  Vizianagaram: { query: 'Vizianagaram fort temple Andhra Pradesh', wikiTitle: 'Vizianagaram' },
  Srikakulam: { query: 'Arasavalli Sun Temple Srikakulam Andhra Pradesh', wikiTitle: 'Arasavalli_Sun_Temple' },
  'Parvathipuram Manyam': { query: 'Parvathipuram Manyam Eastern Ghats hills Andhra Pradesh', wikiTitle: 'Parvathipuram_Manyam_district' },
  'Alluri Sitharama Raju': { query: 'Araku Valley Borra Caves waterfalls Andhra Pradesh', wikiTitle: 'Araku_Valley' },
  Kakinada: { query: 'Coringa Wildlife Sanctuary Kakinada Hope Island Andhra Pradesh', wikiTitle: 'Coringa_Wildlife_Sanctuary' },
  'East Godavari': { query: 'Godavari bridge Rajahmundry Havelock Andhra Pradesh', wikiTitle: 'Rajahmundry' },
  'Dr. B.R. Ambedkar Konaseema': { query: 'Konaseema Godavari coconut delta Andhra Pradesh', wikiTitle: 'Konaseema' },
  'West Godavari': { query: 'Bhimavaram Kolleru lake Andhra Pradesh', wikiTitle: 'West_Godavari_district' },
  Eluru: { query: 'Kolleru Lake Eluru Buddhist Andhra Pradesh', wikiTitle: 'Kolleru_Lake' },
  Polavaram: { query: 'Polavaram dam Godavari river Andhra Pradesh', wikiTitle: 'Polavaram_Project' },
  NTR: { query: 'Kanaka Durga Temple Prakasam Barrage Vijayawada', wikiTitle: 'Prakasam_Barrage' },
  Guntur: { query: 'Amaravati Undavalli caves Guntur Andhra Pradesh', wikiTitle: 'Undavalli_caves' },
  Palnadu: { query: 'Nagarjuna Sagar Kondaveedu fort Palnadu Andhra Pradesh', wikiTitle: 'Nagarjuna_Sagar_Dam' },
  Krishna: { query: 'Machilipatnam Bandar Manginapudi beach Kuchipudi', wikiTitle: 'Machilipatnam' },
  Bapatla: { query: 'Suryalanka beach Bapatla Bhavanarayana temple', wikiTitle: 'Bapatla' },
  Prakasam: { query: 'Ongole Kothapatnam beach Prakasam Andhra Pradesh', wikiTitle: 'Prakasam_district' },
  Markapuram: { query: 'Nallamala forest Cumbum lake Markapuram Andhra Pradesh', wikiTitle: 'Cumbum_Tank' },
  'Sri Potti Sriramulu Nellore': { query: 'Pulicat Lake Sriharikota Nellore Penna river', wikiTitle: 'Pulicat_Lake' },
  Tirupati: { query: 'Tirumala Venkateswara Temple Sri City Tirupati', wikiTitle: 'Venkateswara_Temple,_Tirumala' },
  Chittoor: { query: 'Horsley Hills Chittoor Kanipakam temple Andhra Pradesh', wikiTitle: 'Kanipakam_Vinayaka_Temple' },
  Annamayya: { query: 'Horsley Hills Talakona waterfall Rayachoti Annamayya', wikiTitle: 'Horsley_Hills' },
  'YSR Kadapa': { query: 'Gandikota fort gorge Ontimitta Kadapa Andhra Pradesh', wikiTitle: 'Gandikota' },
  Nandyal: { query: 'Srisailam Mallikarjuna Temple Mahanandi Belum Caves', wikiTitle: 'Srisailam_Dam' },
  Kurnool: { query: 'Konda Reddy Buruju Kurnool Orvakal rock garden', wikiTitle: 'Konda_Reddy_Fort' },
  Anantapur: { query: 'Gooty fort Penukonda Tardpatri temple Anantapur', wikiTitle: 'Tadipatri' },
  'Sri Sathya Sai': { query: 'Lepakshi temple Nandi Puttaparthi Sri Sathya Sai', wikiTitle: 'Lepakshi' },
};

export function resolvePhotoQuery(district?: string, topic?: string): { query: string; wikiTitle: string } {
  const cleanDistrict = (district || '').trim();
  const cleanTopic = (topic || '').trim();
  const mapped = DISTRICT_PHOTO_QUERY_MAP[cleanDistrict];
  if (cleanTopic && cleanDistrict) {
    return {
      query: `${cleanTopic} ${cleanDistrict} Andhra Pradesh`,
      wikiTitle: mapped?.wikiTitle || cleanDistrict.replace(/\s+/g, '_'),
    };
  }
  if (cleanTopic) {
    return {
      query: `${cleanTopic} Andhra Pradesh`,
      wikiTitle: cleanTopic.replace(/\s+/g, '_'),
    };
  }
  if (mapped) return mapped;
  return {
    query: cleanDistrict ? `${cleanDistrict} Andhra Pradesh` : 'Andhra Pradesh temple coast heritage Eastern Ghats',
    wikiTitle: cleanDistrict ? cleanDistrict.replace(/\s+/g, '_') : 'Andhra_Pradesh',
  };
}

