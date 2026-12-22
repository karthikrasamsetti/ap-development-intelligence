'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useDistrictFilter } from './DistrictContext';

type PillWeather = {
  district: string;
  live: boolean;
  temperatureC: number | null;
  usAqi: number | null;
  condition: string;
};

export default function TopbarWeatherPill() {
  const { selectedDistrict } = useDistrictFilter();
  const target = selectedDistrict || 'Kakinada';
  const [data, setData] = useState<PillWeather | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/ap-weather?district=${encodeURIComponent(target)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json) setData(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [target]);

  return (
    <Link
      href="/weather"
      className="ap-weather-pill"
      title={data ? `${data.district}: ${data.condition} (Click for 28-district Weather Radar)` : 'Open AP Weather & Climate Radar'}
    >
      <span aria-hidden="true">⛅</span>
      {data && data.live && data.temperatureC != null ? (
        <span>
          {data.district.split(' ')[0]} {Math.round(data.temperatureC)}°C
          {data.usAqi != null ? ` · AQI ${data.usAqi}` : ''}
        </span>
      ) : (
        <span>Weather Radar</span>
      )}
    </Link>
  );
}
