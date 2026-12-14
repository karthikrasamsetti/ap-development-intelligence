import { NextRequest, NextResponse } from 'next/server';
import { DISTRICT_COORDS } from '@/lib/apGeoPins';

export const dynamic = 'force-dynamic';

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Coastal / Valley Mist',
  48: 'Mist',
  51: 'Light Drizzle',
  61: 'Light Rain',
  63: 'Moderate Rain',
  80: 'Tropical Showers',
  95: 'Thunderstorm',
};

function aqiCategory(aqi: number | null): string {
  if (aqi == null) return 'Unavailable';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Sensitive';
  return 'Unhealthy';
}

export async function GET(req: NextRequest) {
  const district = req.nextUrl.searchParams.get('district') || 'Guntur';
  const resolvedName =
    Object.keys(DISTRICT_COORDS).find((k) => k.toLowerCase() === district.toLowerCase()) || 'Guntur';
  const coords = DISTRICT_COORDS[resolvedName] || { lat: 16.506, lon: 80.648 };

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
      fetch(forecastUrl.toString(), { next: { revalidate: 900 }, signal: AbortSignal.timeout(4000) }),
      fetch(aqiUrl.toString(), { next: { revalidate: 900 }, signal: AbortSignal.timeout(4000) }).catch(() => null),
    ]);

    if (!weatherRes.ok) throw new Error('Weather upstream unavailable');
    const data = await weatherRes.json();
    const cur = data.current || {};
    const code = Number(cur.weather_code ?? 0);

    const aqiData = aqiRes && aqiRes.ok ? await aqiRes.json() : null;
    const aqiCur = aqiData?.current || {};
    const usAqi = aqiCur.us_aqi ?? null;

    return NextResponse.json({
      district: resolvedName,
      coords,
      live: true,
      temperatureC: cur.temperature_2m ?? null,
      humidityPct: cur.relative_humidity_2m ?? null,
      windKmh: cur.wind_speed_10m ?? null,
      condition: WEATHER_CODES[code] || 'Clear / Tropical',
      usAqi,
      aqiLabel: aqiCategory(usAqi),
      pm25: aqiCur.pm2_5 ?? null,
      daily: data.daily || null,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      district: resolvedName,
      coords,
      live: false,
      temperatureC: null,
      humidityPct: null,
      windKmh: null,
      condition: 'Telemetry Offline (Open-Meteo)',
      usAqi: null,
      aqiLabel: 'Unavailable',
      pm25: null,
      daily: null,
      updatedAt: new Date().toISOString(),
    });
  }
}
