'use client';

import { useMemo, useState } from 'react';
import { DISTRICT_COORDS, SATELLITE_PINS } from '../lib/apGeoPins';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';
import { useDistrictFilter } from './DistrictContext';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function TransitCalculator() {
  const { selectedDistrict } = useDistrictFilter();
  const [fromDist, setFromDist] = useState(selectedDistrict || 'Visakhapatnam');
  const [toDist, setToDist] = useState('Guntur');

  const calc = useMemo(() => {
    const c1 = DISTRICT_COORDS[fromDist] || DISTRICT_COORDS.Visakhapatnam;
    const c2 = DISTRICT_COORDS[toDist] || DISTRICT_COORDS.Guntur;
    const airKm = Math.round(haversineKm(c1.lat, c1.lon, c2.lat, c2.lon));
    const roadKm = Math.round(airKm * 1.18);
    const highwayHrs = +(roadKm / 58).toFixed(1);
    const vandeBharatHrs = +(roadKm / 82).toFixed(1);

    const findNearest = (lat: number, lon: number, category: 'airport' | 'port') => {
      return SATELLITE_PINS.filter((p) => p.category === category)
        .map((p) => ({ ...p, km: Math.round(haversineKm(lat, lon, p.lat, p.lon) * 1.15) }))
        .sort((a, b) => a.km - b.km)[0];
    };

    return {
      airKm,
      roadKm,
      highwayHrs,
      vandeBharatHrs,
      originAirport: findNearest(c1.lat, c1.lon, 'airport'),
      originPort: findNearest(c1.lat, c1.lon, 'port'),
      destAirport: findNearest(c2.lat, c2.lon, 'airport'),
      destPort: findNearest(c2.lat, c2.lon, 'port'),
    };
  }, [fromDist, toDist]);

  return (
    <section className="ap-card" style={{ padding: 22, display: 'grid', gap: 16 }}>
      <div>
        <span className="ap-card-meta">INTER-DISTRICT LOGISTICS &amp; CORRIDOR CALCULATOR</span>
        <h2 style={{ margin: '6px 0 4px', fontSize: 22 }}>Road, Rail, Airport &amp; Seaport Proximity Estimator</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-muted)' }}>
          Compute straight-line/highway distances, Vande Bharat / Express Rail travel estimates, and closest deepwater port or airport for any two AP districts.
        </p>
      </div>

      <div className="ap-grid-2">
        <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
          Origin District HQ
          <select aria-label="Transit Origin District" value={fromDist} onChange={(e) => setFromDist(e.target.value)} className="ap-select">
            {DISTRICT_DOSSIERS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name} ({d.hq})
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: 'grid', gap: 5, fontSize: 12.5, fontWeight: 700 }}>
          Destination District HQ
          <select aria-label="Transit Destination District" value={toDist} onChange={(e) => setToDist(e.target.value)} className="ap-select">
            {DISTRICT_DOSSIERS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name} ({d.hq})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="ap-kpi-strip" style={{ marginBottom: 0 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Highway Estimate</div>
          <div className="ap-kpi-value">{calc.roadKm} km</div>
          <div className="ap-kpi-sub">Aerial: {calc.airKm} km · Drive ~{calc.highwayHrs} hrs</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Express / SCoR Rail</div>
          <div className="ap-kpi-value">~{calc.vandeBharatHrs} hrs</div>
          <div className="ap-kpi-sub">Based on AP trunk rail corridor speeds</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">{fromDist} Gateways</div>
          <div className="ap-kpi-value" style={{ fontSize: 15 }}>
            ✈ {calc.originAirport?.name.split('(')[0].trim()} ({calc.originAirport?.km} km)
          </div>
          <div className="ap-kpi-sub">
            ⚓ {calc.originPort?.name} ({calc.originPort?.km} km)
          </div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">{toDist} Gateways</div>
          <div className="ap-kpi-value" style={{ fontSize: 15 }}>
            ✈ {calc.destAirport?.name.split('(')[0].trim()} ({calc.destAirport?.km} km)
          </div>
          <div className="ap-kpi-sub">
            ⚓ {calc.destPort?.name} ({calc.destPort?.km} km)
          </div>
        </div>
      </div>
    </section>
  );
}
