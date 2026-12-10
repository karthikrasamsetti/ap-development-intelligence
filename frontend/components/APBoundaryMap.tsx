'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import LiveIntelligenceDesk, { useIntelligence, type Developments } from './LiveIntelligenceDesk';

type Point = [number, number];
type Polygon = Point[][];
type Feature = {
  properties: { district?: string; DISTRICT?: string; name?: string; NAME_2?: string };
  geometry: { type: 'Polygon'; coordinates: Polygon } | { type: 'MultiPolygon'; coordinates: Polygon[] };
};
type Collection = { type: 'FeatureCollection'; features: Feature[] };

const polygons = (feature: Feature) => feature.geometry.type === 'Polygon'
  ? [feature.geometry.coordinates] : feature.geometry.coordinates;

const layers = [
  ['districts', 'District boundaries'],
  ['investment', 'Proposed investment'],
  ['infrastructure', 'Verified infrastructure'],
  ['schemes', 'Verified schemes'],
  ['jobs', 'Actual jobs created'],
] as const;
type Layer = typeof layers[number][0];
const layerLabel = Object.fromEntries(layers);

export default function APBoundaryMap({ embedded = false, renderDistrict, previewMetrics, initialDistrict = '' }: {
  embedded?: boolean;
  initialDistrict?: string;
  previewMetrics?: Pick<Developments['metrics'], 'proposed_investment_by_district' | 'verified_jobs_by_district' | 'verified_infrastructure_by_district' | 'verified_schemes_by_district'>;
  renderDistrict?: (district: string) => ReactNode;
}) {
  const [data, setData] = useState<Collection | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(initialDistrict);
  const [layer, setLayer] = useState<Layer>('districts');
  const result = useIntelligence<Developments>(previewMetrics ? null : '/api/live-intelligence?limit=1');
  const metrics = previewMetrics ?? result?.data?.metrics;
  const values = {
    districts: undefined,
    investment: metrics?.proposed_investment_by_district,
    infrastructure: metrics?.verified_infrastructure_by_district,
    schemes: metrics?.verified_schemes_by_district,
    jobs: metrics?.verified_jobs_by_district,
  }[layer] ?? {};
  const highest = Math.max(1, ...Object.values(values));
  const format = (value?: number) => value == null ? 'Unavailable'
    : layer === 'investment' ? `₹${value.toLocaleString('en-IN')} crore` : value.toLocaleString('en-IN');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/data/ap-districts.geojson', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error('Boundary data unavailable');
        const collection = await response.json() as Collection;
        if (collection.type !== 'FeatureCollection' || collection.features.length !== 26) throw Error('Invalid boundary dataset');
        if (!controller.signal.aborted) setData(collection);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, []);

  const features = useMemo(() => {
    if (!data) return [];
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const feature of data.features) {
      for (const [x, y] of polygons(feature).flat(1).flat()) {
        minX = Math.min(x, minX);
        maxX = Math.max(x, maxX);
        minY = Math.min(y, minY);
        maxY = Math.max(y, maxY);
      }
    }
    if (![minX, maxX, minY, maxY].every(Number.isFinite) || minX === maxX || minY === maxY) return [];
    const scale = Math.min(840 / (maxX - minX), 540 / (maxY - minY));
    const left = (920 - (maxX - minX) * scale) / 2;
    return data.features.map(feature => ({
      name: feature.properties.district || feature.properties.DISTRICT || feature.properties.name || feature.properties.NAME_2 || 'Unknown district',
      path: polygons(feature).map(polygon => polygon.map(ring => ring.map(([x, y], i) =>
        `${i === 0 ? 'M' : 'L'}${(left + (x - minX) * scale).toFixed(1)},${(28 + (maxY - y) * scale).toFixed(1)}`,
      ).join(' ') + ' Z').join(' ')).join(' '),
    }));
  }, [data]);

  return <section className={embedded ? 'atlas-map' : 'atlas-map atlas-map-page'}>
    {!embedded && <h1>Andhra Pradesh district map</h1>}
    <div className="atlas-map-layout">
      <div className="atlas-map-visual">
        <div className="atlas-map-controls">
          <label>Map layer <select value={layer} onChange={event => setLayer(event.target.value as Layer)}>
            {layers.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label>District <select value={selected} onChange={event => setSelected(event.target.value)}>
            <option value="">Choose a district</option>
            {features.map(feature => <option key={feature.name}>{feature.name}</option>)}
          </select></label>
        </div>
        {layer !== 'districts' && <p className="atlas-map-legend" role="status">
          {result?.error ? 'Map figures are temporarily unavailable.' : !metrics ? 'Loading map figures…'
            : Object.keys(values).length ? 'Brighter areas have higher values. Grey indicates missing data.'
            : 'No eligible figures for this layer.'}
          {layer === 'investment' && ' Proposed amounts come from unverified leads with supporting sources.'}
        </p>}
        {features.length > 0 ? <svg viewBox="0 0 920 600" role="group" aria-label="Andhra Pradesh district polygons">
          {features.map(feature => {
            const value = values[feature.name];
            const active = selected === feature.name;
            const fill = active ? '#b2f5c6' : layer === 'districts' ? '#246164' : value == null ? '#243440'
              : `hsl(163 61% ${28 + 39 * value / highest}%)`;
            return <path key={feature.name} d={feature.path} fill={fill} fillRule="evenodd"
              stroke={active ? '#edfff3' : '#6fa4a4'} strokeWidth={active ? 2.5 : 1.15}
              role="button" tabIndex={0} aria-label={feature.name} aria-pressed={active}
              onClick={() => setSelected(feature.name)} onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(feature.name);
                }
              }}><title>{feature.name}{layer !== 'districts' && ` · ${format(value)}`}</title></path>;
          })}
        </svg> : <p role="status">{error || data ? 'District boundaries are unavailable.' : 'Loading district boundaries…'}</p>}
        {selected && layer !== 'districts' && <p className="atlas-map-legend">{selected} · {layerLabel[layer]} · {format(values[selected])}</p>}
      </div>
      {renderDistrict && <div className="atlas-district-panel">{renderDistrict(selected)}</div>}
    </div>
    {!renderDistrict && selected && <LiveIntelligenceDesk district={selected} />}
    <a className="atlas-provenance" href="/data/ap-districts.metadata.json">Boundary data provenance and license ↗</a>
  </section>;
}
