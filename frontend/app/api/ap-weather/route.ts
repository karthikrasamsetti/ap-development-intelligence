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

export async function GET(req: NextRequest) {
  const district = req.nextUrl.searchParams.get('district') || 'Amaravati';
  const resolvedName =
    Object.keys(DISTRICT_COORDS).find((k) => k.toLowerCase() === district.toLowerCase()) || 'Guntur';
  const coords = DISTRICT_COORDS[resolvedName] || { lat: 16.506, lon: 80.648 };

  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(coords.lat));
    url.searchParams.set('longitude', String(coords.lon));
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code');
    url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_probability_max');
    url.searchParams.set('timezone', 'Asia/Kolkata');
    url.searchParams.set('forecast_days', '3');

    const res = await fetch(url.toString(), {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error('Weather upstream unavailable');
    const data = await res.json();
    const cur = data.current || {};
    const code = Number(cur.weather_code ?? 0);

    return NextResponse.json({
      district: resolvedName,
      coords,
      live: true,
      temperatureC: cur.temperature_2m ?? null,
      humidityPct: cur.relative_humidity_2m ?? null,
      windKmh: cur.wind_speed_10m ?? null,
      condition: WEATHER_CODES[code] || 'Clear / Tropical',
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
      daily: null,
      updatedAt: new Date().toISOString(),
    });
  }
}
