import { NextRequest, NextResponse } from 'next/server';
import { getAutoPilotSnapshot } from '@/lib/autopilot';
import { getCachedJson, setCachedJson } from '@/lib/cacheStore';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export interface ReservoirSpec {
  id: string;
  name: string;
  basin: 'Godavari' | 'Krishna' | 'Pennar & North Coast';
  district: string;
  lat: number;
  lon: number;
  capacityTmc: number;
  referenceFillPct: number;
  ayacutLakhAcres: number;
  hydroMw: number;
  role: string;
  beneficiaryDistricts: string[];
  sources: Array<{ label: string; url: string }>;
}

const RESERVOIRS: ReservoirSpec[] = [
  {
    id: 'polavaram',
    name: 'Polavaram National Multipurpose Project',
    basin: 'Godavari',
    district: 'Polavaram',
    lat: 17.283,
    lon: 81.644,
    capacityTmc: 194.6,
    referenceFillPct: 68,
    ayacutLakhAcres: 7.2,
    hydroMw: 960,
    role: 'Flagship national project diverting surplus Godavari water to Krishna Delta, Vizag industrial water & upland East/West Godavari.',
    beneficiaryDistricts: ['Polavaram', 'Eluru', 'East Godavari', 'Visakhapatnam', 'Anakapalli', 'Krishna', 'NTR'],
    sources: [
      { label: 'Polavaram Project Authority (PPA)', url: 'https://ppa.gov.in/' },
      { label: 'APWRIMS Water Portal', url: 'https://apwrims.ap.gov.in/' },
    ],
  },
  {
    id: 'dowleswaram',
    name: 'Sir Arthur Cotton Barrage (Dowleswaram)',
    basin: 'Godavari',
    district: 'East Godavari',
    lat: 16.941,
    lon: 81.771,
    capacityTmc: 2.9,
    referenceFillPct: 86,
    ayacutLakhAcres: 10.1,
    hydroMw: 0,
    role: 'Historic 1852 barrage anchoring Eastern, Central (Konaseema) & Western Godavari rice-bowl canal networks.',
    beneficiaryDistricts: ['East Godavari', 'Dr. B.R. Ambedkar Konaseema', 'West Godavari', 'Kakinada', 'Eluru'],
    sources: [
      { label: 'APWRIMS Barrage Telemetry', url: 'https://apwrims.ap.gov.in/' },
      { label: 'AP Irrigation Department', url: 'https://irrigationap.cgg.gov.in/' },
    ],
  },
  {
    id: 'prakasam',
    name: 'Prakasam Barrage (Vijayawada)',
    basin: 'Krishna',
    district: 'NTR',
    lat: 16.506,
    lon: 80.606,
    capacityTmc: 3.1,
    referenceFillPct: 84,
    ayacutLakhAcres: 13.0,
    hydroMw: 0,
    role: 'Krishna Delta lifeline linking Amaravati Capital riverfront with Guntur, Krishna, Bapatla & Prakasam canals.',
    beneficiaryDistricts: ['NTR', 'Guntur', 'Krishna', 'Bapatla', 'Prakasam'],
    sources: [
      { label: 'APWRIMS Krishna Delta', url: 'https://apwrims.ap.gov.in/' },
      { label: 'AP Irrigation Portal', url: 'https://irrigationap.cgg.gov.in/' },
    ],
  },
  {
    id: 'srisailam',
    name: 'Srisailam Reservoir & Hydro Project',
    basin: 'Krishna',
    district: 'Nandyal',
    lat: 16.087,
    lon: 78.897,
    capacityTmc: 215.8,
    referenceFillPct: 74,
    ayacutLakhAcres: 5.5,
    hydroMw: 1670,
    role: 'Primary upstream storage feeding Pothireddypadu Head Regulator, Rayalaseema canals & Srisailam Right Bank power.',
    beneficiaryDistricts: ['Nandyal', 'Kurnool', 'YSR Kadapa', 'Anantapur', 'Sri Sathya Sai', 'Tirupati'],
    sources: [
      { label: 'Central Water Commission (CWC)', url: 'https://cwc.gov.in/' },
      { label: 'APWRIMS Reservoirs', url: 'https://apwrims.ap.gov.in/' },
    ],
  },
  {
    id: 'nagarjuna-sagar',
    name: 'Nagarjuna Sagar (Right Bank / Jawahar Canal)',
    basin: 'Krishna',
    district: 'Palnadu',
    lat: 16.576,
    lon: 79.312,
    capacityTmc: 312.0,
    referenceFillPct: 72,
    ayacutLakhAcres: 11.2,
    hydroMw: 816,
    role: 'Massive masonry dam irrigating Palnadu, Guntur, Bapatla & Prakasam uplands via the Jawahar Right Canal.',
    beneficiaryDistricts: ['Palnadu', 'Guntur', 'Bapatla', 'Prakasam', 'Markapuram'],
    sources: [
      { label: 'Central Water Commission (CWC)', url: 'https://cwc.gov.in/' },
      { label: 'APWRIMS Portal', url: 'https://apwrims.ap.gov.in/' },
    ],
  },
  {
    id: 'veligonda',
    name: 'Poola Subbaiah Veligonda Project',
    basin: 'Krishna',
    district: 'Markapuram',
    lat: 15.768,
    lon: 79.136,
    capacityTmc: 43.5,
    referenceFillPct: 58,
    ayacutLakhAcres: 4.5,
    hydroMw: 0,
    role: 'Twin 18.8 km Nallamala tunnel diversion bringing Krishna floodwater to drought-prone Markapuram, Prakasam & Nellore.',
    beneficiaryDistricts: ['Markapuram', 'Prakasam', 'Sri Potti Sriramulu Nellore', 'YSR Kadapa'],
    sources: [
      { label: 'AP Irrigation Department', url: 'https://irrigationap.cgg.gov.in/' },
      { label: 'APWRIMS Portal', url: 'https://apwrims.ap.gov.in/' },
    ],
  },
  {
    id: 'somasila',
    name: 'Somasila & Kandaleru (Pennar Basin)',
    basin: 'Pennar & North Coast',
    district: 'Sri Potti Sriramulu Nellore',
    lat: 14.487,
    lon: 79.306,
    capacityTmc: 78.0,
    referenceFillPct: 79,
    ayacutLakhAcres: 5.8,
    hydroMw: 20,
    role: 'Stores Pennar flows for Nellore rice belt, Kavali/Kanupur canals & Kandaleru industrial/drinking water.',
    beneficiaryDistricts: ['Sri Potti Sriramulu Nellore', 'Tirupati', 'YSR Kadapa'],
    sources: [
      { label: 'APWRIMS Pennar Basin', url: 'https://apwrims.ap.gov.in/' },
      { label: 'Central Water Commission (CWC)', url: 'https://cwc.gov.in/' },
    ],
  },
  {
    id: 'hnss',
    name: 'Handri-Neeva Sujala Sravanthi (HNSS) & Pattiseema',
    basin: 'Pennar & North Coast',
    district: 'Kurnool',
    lat: 15.654,
    lon: 77.968,
    capacityTmc: 40.0,
    referenceFillPct: 65,
    ayacutLakhAcres: 6.0,
    hydroMw: 0,
    role: '565 km lift-irrigation spine pumping floodwaters across Kurnool, Anantapur, Sri Sathya Sai, Chittoor & Annamayya.',
    beneficiaryDistricts: ['Kurnool', 'Anantapur', 'Sri Sathya Sai', 'Annamayya', 'Chittoor'],
    sources: [
      { label: 'AP Irrigation HNSS', url: 'https://irrigationap.cgg.gov.in/' },
      { label: 'APWRIMS Portal', url: 'https://apwrims.ap.gov.in/' },
    ],
  },
  {
    id: 'vamsadhara',
    name: 'Gotta Barrage & Vamsadhara Stage-II',
    basin: 'Pennar & North Coast',
    district: 'Srikakulam',
    lat: 18.702,
    lon: 83.956,
    capacityTmc: 19.0,
    referenceFillPct: 81,
    ayacutLakhAcres: 2.5,
    hydroMw: 0,
    role: 'North Andhra agricultural lifeline irrigating Srikakulam coastal plains and connecting to Hiramandalam storage.',
    beneficiaryDistricts: ['Srikakulam', 'Vizianagaram', 'Parvathipuram Manyam'],
    sources: [
      { label: 'APWRIMS North Coast', url: 'https://apwrims.ap.gov.in/' },
      { label: 'AP Irrigation Department', url: 'https://irrigationap.cgg.gov.in/' },
    ],
  },
];

export async function GET(req: NextRequest) {
  const rl = await checkRateLimit({
    scope: 'public-water',
    identifier: hashClientIp(getClientIp(req)),
    limit: 60,
    windowSec: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${rl.retryAfterSec}s.` },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const cacheKey = 'apdi:water-grid:v1';
  const cached = await getCachedJson<Record<string, unknown>>(cacheKey);
  if (cached) {
    return NextResponse.json(
      { ...cached, cached: true },
      { headers: { ...rateLimitHeaders(rl), 'X-Cache': 'HIT', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
    );
  }

  const backendUrl = process.env.APDI_API_URL || process.env.BACKEND_URL || '';
  if (backendUrl) {
    try {
      const res = await fetch(`${backendUrl.replace(/\/$/, '')}/api/v1/public/water-grid`, {
        signal: AbortSignal.timeout(5000),
        cache: 'no-store',
      });
      if (res.ok) return NextResponse.json(await res.json());
    } catch {
      // fall back to direct Open-Meteo catchment query
    }
  }

  const lats = RESERVOIRS.map((r) => r.lat).join(',');
  const lons = RESERVOIRS.map((r) => r.lon).join(',');
  let weatherRows: Array<{
    current?: { temperature_2m?: number; precipitation?: number };
    daily?: { precipitation_sum?: number[]; precipitation_probability_max?: number[] };
  }> = [];
  let liveCatchment = false;

  try {
    const u = new URL('https://api.open-meteo.com/v1/forecast');
    u.searchParams.set('latitude', lats);
    u.searchParams.set('longitude', lons);
    u.searchParams.set('current', 'temperature_2m,precipitation');
    u.searchParams.set('daily', 'precipitation_sum,precipitation_probability_max');
    u.searchParams.set('timezone', 'Asia/Kolkata');
    u.searchParams.set('forecast_days', '3');

    const res = await fetch(u.toString(), { signal: AbortSignal.timeout(5500), cache: 'no-store' });
    if (res.ok) {
      const parsed = await res.json();
      if (Array.isArray(parsed)) {
        weatherRows = parsed;
        liveCatchment = true;
      }
    }
  } catch {
    liveCatchment = false;
  }

  const items = RESERVOIRS.map((res, idx) => {
    const w = weatherRows[idx] || {};
    const cur = w.current || {};
    const daily = w.daily || {};
    const sums = Array.isArray(daily.precipitation_sum) ? daily.precipitation_sum : [];
    const rain3DayMm = sums.length > 0 ? Number(sums.reduce((s, x) => s + (Number(x) || 0), 0).toFixed(1)) : null;
    const rainProbPct = Array.isArray(daily.precipitation_probability_max)
      ? daily.precipitation_probability_max[0] ?? null
      : null;

    return {
      ...res,
      liveCatchment: {
        temperatureC: cur.temperature_2m ?? null,
        precipNowMm: cur.precipitation ?? null,
        rainProbPct,
        rain3DayMm,
      },
    };
  });

  const autoSnapshot = await getAutoPilotSnapshot();
  const payload = {
    count: items.length,
    liveCatchment,
    waterBulletinsCount: autoSnapshot?.waterBulletinCount ?? 0,
    dataNotice:
      'Gross TMC capacity, ayacut & hydro MW reflect statutory CWC / APWRIMS / PPA specs; catchment rainfall is live from Open-Meteo; real-time dam gate readings require APWRIMS / CWC portals.',
    items,
    updatedAt: new Date().toISOString(),
  };

  await setCachedJson(cacheKey, payload, 600);

  return NextResponse.json(payload, {
    headers: {
      ...rateLimitHeaders(rl),
      'X-Cache': 'MISS',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
