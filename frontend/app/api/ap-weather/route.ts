import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp, hashClientIp, rateLimitHeaders } from '@/lib/rateLimit';
import { DISTRICT_COORDS } from '@/lib/apGeoPins';
import { DISTRICT_DOSSIERS } from '@/lib/apKnowledge';

export const dynamic = 'force-dynamic';

const COASTAL_DISTRICTS = new Set([
  'Srikakulam',
  'Vizianagaram',
  'Visakhapatnam',
  'Anakapalli',
  'Kakinada',
  'Dr. B.R. Ambedkar Konaseema',
  'Krishna',
  'Bapatla',
  'Prakasam',
  'Sri Potti Sriramulu Nellore',
  'Tirupati',
]);

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Coastal / Valley Mist',
  48: 'Mist',
  51: 'Light Drizzle',
  53: 'Moderate Drizzle',
  61: 'Light Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  80: 'Tropical Showers',
  81: 'Heavy Showers',
  95: 'Thunderstorm',
};

const CACHE_TTL_MS = 10 * 60 * 1000;
const globalCache = globalThis as unknown as {
  __apWeatherCache?: Map<string, { ts: number; data: unknown }>;
};
if (!globalCache.__apWeatherCache) {
  globalCache.__apWeatherCache = new Map();
}

function aqiCategory(aqi: number | null): string {
  if (aqi == null) return 'Unavailable';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Sensitive';
  return 'Unhealthy';
}

function districtZone(name: string): string {
  return DISTRICT_DOSSIERS.find((d) => d.name === name)?.region || 'Coastal Andhra';
}

function computeClimateAdvisory(args: {
  tempC: number | null;
  windKmh: number | null;
  rainProb: number | null;
  aqi: number | null;
  coastal: boolean;
  zone: string;
}) {
  if (args.windKmh != null && args.windKmh >= 38 && args.coastal) {
    return {
      level: 'Alert',
      tag: 'Bay of Bengal Wind Watch',
      summary: `Strong coastal gusts (${Math.round(args.windKmh)} km/h). Monitor port marine advisories along ${args.zone}.`,
    };
  }
  if (args.rainProb != null && args.rainProb >= 70) {
    return {
      level: 'Watch',
      tag: 'Monsoon & Inflow Watch',
      summary: `High rain probability (${Math.round(args.rainProb)}%). Positive inflow outlook for Godavari/Krishna basins.`,
    };
  }
  if (args.tempC != null && args.tempC >= 39) {
    return {
      level: 'Alert',
      tag: 'Heatwave Advisory',
      summary: `Peak heat (${args.tempC.toFixed(1)}°C). Schedule outdoor civic and farm activity during cooler hours.`,
    };
  }
  if (args.aqi != null && args.aqi > 120) {
    return {
      level: 'Moderate',
      tag: 'Air Quality Care',
      summary: `Elevated particulates (AQI ${Math.round(args.aqi)}). Sensitive groups should limit highway corridor exposure.`,
    };
  }
  return {
    level: 'Normal',
    tag: 'Optimal Field Ops',
    summary: `Favorable weather across ${args.zone} for port logistics, infrastructure work, and APTDC travel.`,
  };
}

function backendBase(): string | null {
  const url = process.env.APDI_API_URL || process.env.BACKEND_URL || '';
  return url ? url.replace(/\/$/, '') : null;
}

export async function GET(req: NextRequest) {
  const rl = await checkRateLimit({
    scope: 'public-weather',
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

  const mode = req.nextUrl.searchParams.get('mode') || 'single';
  const cache = globalCache.__apWeatherCache!;

  if (mode === 'history') {
    const district = req.nextUrl.searchParams.get('district') || 'Kakinada';
    const resolvedName =
      Object.keys(DISTRICT_COORDS).find((k) => k.toLowerCase() === district.toLowerCase()) || 'Kakinada';
    const coords = DISTRICT_COORDS[resolvedName] || { lat: 16.989, lon: 82.247 };

    const cachedHist = cache.get(`hist:${resolvedName}`);
    if (cachedHist && Date.now() - cachedHist.ts < CACHE_TTL_MS) {
      return NextResponse.json({ ...(cachedHist.data as object), cached: true });
    }

    const api = backendBase();
    if (api) {
      try {
        const res = await fetch(
          `${api}/api/v1/public/weather/history?district=${encodeURIComponent(resolvedName)}`,
          { signal: AbortSignal.timeout(4500), cache: 'no-store' }
        );
        if (res.ok) {
          const payload = await res.json();
          if (Array.isArray(payload?.points) && payload.points.length > 0) {
            cache.set(`hist:${resolvedName}`, { ts: Date.now(), data: payload });
          }
          return NextResponse.json(payload);
        }
      } catch {
        // fallback to direct hourly
      }
    }

    try {
      const hUrl = new URL('https://api.open-meteo.com/v1/forecast');
      hUrl.searchParams.set('latitude', String(coords.lat));
      hUrl.searchParams.set('longitude', String(coords.lon));
      hUrl.searchParams.set('hourly', 'temperature_2m,wind_speed_10m');
      hUrl.searchParams.set('past_hours', '12');
      hUrl.searchParams.set('forecast_hours', '12');
      hUrl.searchParams.set('timezone', 'Asia/Kolkata');

      const res = await fetch(hUrl.toString(), { signal: AbortSignal.timeout(4500), cache: 'no-store' });
      if (!res.ok) throw new Error('Hourly failed');
      const data = await res.json();
      const hourly = data.hourly || {};
      const times: string[] = Array.isArray(hourly.time) ? hourly.time : [];
      const temps: number[] = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
      const winds: number[] = Array.isArray(hourly.wind_speed_10m) ? hourly.wind_speed_10m : [];
      const points = times.slice(0, 24).map((t, i) => ({
        time: t,
        temperatureC: temps[i] ?? null,
        windKmh: winds[i] ?? null,
        usAqi: null,
      }));
      const payload = { district: resolvedName, source: 'next-open-meteo-hourly', points };
      cache.set(`hist:${resolvedName}`, { ts: Date.now(), data: payload });
      return NextResponse.json(payload);
    } catch {
      return NextResponse.json({ district: resolvedName, source: 'offline', points: [] });
    }
  }

  if (mode === 'grid') {
    const cached = cache.get('grid:28');
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return NextResponse.json({ ...(cached.data as object), cached: true });
    }

    const api = backendBase();
    if (api) {
      try {
        const res = await fetch(`${api}/api/v1/public/weather/grid`, {
          signal: AbortSignal.timeout(6500),
          cache: 'no-store',
        });
        if (res.ok) {
          const payload = await res.json();
          if (payload?.live) cache.set('grid:28', { ts: Date.now(), data: payload });
          return NextResponse.json(payload);
        }
      } catch {
        // fall through to direct Open-Meteo batch
      }
    }

    const names = Object.keys(DISTRICT_COORDS);
    const lats = names.map((n) => DISTRICT_COORDS[n].lat).join(',');
    const lons = names.map((n) => DISTRICT_COORDS[n].lon).join(',');

    try {
      const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
      forecastUrl.searchParams.set('latitude', lats);
      forecastUrl.searchParams.set('longitude', lons);
      forecastUrl.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code');
      forecastUrl.searchParams.set('daily', 'precipitation_probability_max');
      forecastUrl.searchParams.set('timezone', 'Asia/Kolkata');
      forecastUrl.searchParams.set('forecast_days', '1');

      const aqiUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
      aqiUrl.searchParams.set('latitude', lats);
      aqiUrl.searchParams.set('longitude', lons);
      aqiUrl.searchParams.set('current', 'us_aqi,pm2_5');

      const [wRes, aRes] = await Promise.all([
        fetch(forecastUrl.toString(), { signal: AbortSignal.timeout(6500), cache: 'no-store' }),
        fetch(aqiUrl.toString(), { signal: AbortSignal.timeout(6500), cache: 'no-store' }).catch(() => null),
      ]);
      if (!wRes.ok) throw new Error('Grid upstream failed');
      const wList = await wRes.json();
      const aList = aRes && aRes.ok ? await aRes.json() : [];
      if (!Array.isArray(wList)) throw new Error('Expected array response');

      const items = names.map((name, idx) => {
        const coords = DISTRICT_COORDS[name];
        const zone = districtZone(name);
        const coastal = COASTAL_DISTRICTS.has(name);
        const wRow = wList[idx] || {};
        const aRow = Array.isArray(aList) ? aList[idx] || {} : {};
        const cur = wRow.current || {};
        const daily = wRow.daily || {};
        const aqiCur = aRow.current || {};
        const code = Number(cur.weather_code ?? 0);
        const tempC = cur.temperature_2m ?? null;
        const windKmh = cur.wind_speed_10m ?? null;
        const rainProbPct = Array.isArray(daily.precipitation_probability_max)
          ? daily.precipitation_probability_max[0] ?? null
          : null;
        const usAqi = aqiCur.us_aqi ?? null;

        return {
          district: name,
          zone,
          coastal,
          lat: coords.lat,
          lon: coords.lon,
          temperatureC: tempC,
          humidityPct: cur.relative_humidity_2m ?? null,
          windKmh,
          rainProbPct,
          condition: WEATHER_CODES[code] || 'Clear / Tropical',
          usAqi,
          aqiLabel: aqiCategory(usAqi),
          pm25: aqiCur.pm2_5 ?? null,
          advisory: computeClimateAdvisory({ tempC, windKmh, rainProb: rainProbPct, aqi: usAqi, coastal, zone }),
        };
      });

      const payload = {
        count: items.length,
        live: true,
        source: 'next-open-meteo-batch',
        cached: false,
        items,
        updatedAt: new Date().toISOString(),
      };
      cache.set('grid:28', { ts: Date.now(), data: payload });
      return NextResponse.json(payload);
    } catch {
      return NextResponse.json({
        count: names.length,
        live: false,
        source: 'next-offline',
        cached: false,
        items: names.map((name) => ({
          district: name,
          zone: districtZone(name),
          coastal: COASTAL_DISTRICTS.has(name),
          lat: DISTRICT_COORDS[name].lat,
          lon: DISTRICT_COORDS[name].lon,
          temperatureC: null,
          humidityPct: null,
          windKmh: null,
          rainProbPct: null,
          condition: 'Telemetry Offline',
          usAqi: null,
          aqiLabel: 'Unavailable',
          pm25: null,
          advisory: computeClimateAdvisory({
            tempC: null,
            windKmh: null,
            rainProb: null,
            aqi: null,
            coastal: COASTAL_DISTRICTS.has(name),
            zone: districtZone(name),
          }),
        })),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  const district = req.nextUrl.searchParams.get('district') || 'Kakinada';
  const resolvedName =
    Object.keys(DISTRICT_COORDS).find((k) => k.toLowerCase() === district.toLowerCase()) || 'Kakinada';
  const coords = DISTRICT_COORDS[resolvedName] || { lat: 16.989, lon: 82.247 };
  const zone = districtZone(resolvedName);
  const coastal = COASTAL_DISTRICTS.has(resolvedName);

  const cachedSingle = cache.get(`single:${resolvedName}`);
  if (cachedSingle && Date.now() - cachedSingle.ts < CACHE_TTL_MS) {
    return NextResponse.json({ ...(cachedSingle.data as object), cached: true });
  }

  const api = backendBase();
  if (api) {
    try {
      const res = await fetch(`${api}/api/v1/public/weather?district=${encodeURIComponent(resolvedName)}`, {
        signal: AbortSignal.timeout(4500),
        cache: 'no-store',
      });
      if (res.ok) {
        const payload = await res.json();
        if (payload?.live) cache.set(`single:${resolvedName}`, { ts: Date.now(), data: payload });
        return NextResponse.json(payload);
      }
    } catch {
      // fall through to direct Open-Meteo
    }
  }

  try {
    const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
    forecastUrl.searchParams.set('latitude', String(coords.lat));
    forecastUrl.searchParams.set('longitude', String(coords.lon));
    forecastUrl.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code');
    forecastUrl.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_probability_max');
    forecastUrl.searchParams.set('timezone', 'Asia/Kolkata');
    forecastUrl.searchParams.set('forecast_days', '5');

    const aqiUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
    aqiUrl.searchParams.set('latitude', String(coords.lat));
    aqiUrl.searchParams.set('longitude', String(coords.lon));
    aqiUrl.searchParams.set('current', 'us_aqi,pm2_5,pm10');

    const [weatherRes, aqiRes] = await Promise.all([
      fetch(forecastUrl.toString(), { signal: AbortSignal.timeout(4500), cache: 'no-store' }),
      fetch(aqiUrl.toString(), { signal: AbortSignal.timeout(4500), cache: 'no-store' }).catch(() => null),
    ]);

    if (!weatherRes.ok) throw new Error('Weather upstream unavailable');
    const data = await weatherRes.json();
    const cur = data.current || {};
    const code = Number(cur.weather_code ?? 0);

    const aqiData = aqiRes && aqiRes.ok ? await aqiRes.json() : null;
    const aqiCur = aqiData?.current || {};
    const usAqi = aqiCur.us_aqi ?? null;
    const tempC = cur.temperature_2m ?? null;
    const windKmh = cur.wind_speed_10m ?? null;
    const rainToday = Array.isArray(data.daily?.precipitation_probability_max)
      ? data.daily.precipitation_probability_max[0] ?? null
      : null;

    const payload = {
      district: resolvedName,
      zone,
      coastal,
      coords,
      live: true,
      source: 'next-open-meteo',
      cached: false,
      temperatureC: tempC,
      humidityPct: cur.relative_humidity_2m ?? null,
      windKmh,
      condition: WEATHER_CODES[code] || 'Clear / Tropical',
      usAqi,
      aqiLabel: aqiCategory(usAqi),
      pm25: aqiCur.pm2_5 ?? null,
      pm10: aqiCur.pm10 ?? null,
      daily: data.daily || null,
      advisory: computeClimateAdvisory({ tempC, windKmh, rainProb: rainToday, aqi: usAqi, coastal, zone }),
      updatedAt: new Date().toISOString(),
    };
    cache.set(`single:${resolvedName}`, { ts: Date.now(), data: payload });
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({
      district: resolvedName,
      zone,
      coastal,
      coords,
      live: false,
      source: 'next-offline',
      cached: false,
      temperatureC: null,
      humidityPct: null,
      windKmh: null,
      condition: 'Telemetry Offline (Open-Meteo)',
      usAqi: null,
      aqiLabel: 'Unavailable',
      pm25: null,
      pm10: null,
      daily: null,
      advisory: computeClimateAdvisory({ tempC: null, windKmh: null, rainProb: null, aqi: null, coastal, zone }),
      updatedAt: new Date().toISOString(),
    });
  }
}
