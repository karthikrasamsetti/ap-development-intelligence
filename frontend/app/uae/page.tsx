'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import SourceBadge from '../../components/SourceBadge';
import { downloadInfographicPng } from '../../lib/apExportCard';
import { DISTRICT_DOSSIERS } from '../../lib/apKnowledge';
import { AP_UAE_BENCHMARKS, AP_UAE_CORRIDORS, UAE_EMIRATES, type UAEEmirateProfile } from '../../lib/apUaeData';

type LiveEmirateWeather = {
  id: string;
  tempC: number | null;
  windKmh: number | null;
  aqi: number | null;
};

type UAETab = 'corridor' | 'emirates' | 'compare';

// UAE region Esri World Imagery z=7 Mercator tile window covering Abu Dhabi -> Fujairah
const UAE_BOUNDS = {
  latMin: 23.4,
  latMax: 26.2,
  lonMin: 52.8,
  lonMax: 56.6,
};

function latLonToMercatorPct(lat: number, lon: number): { xPct: number; yPct: number } {
  const toMercY = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return Math.log(Math.tan(Math.PI / 4 + rad / 2));
  };
  const xPct = ((lon - UAE_BOUNDS.lonMin) / (UAE_BOUNDS.lonMax - UAE_BOUNDS.lonMin)) * 100;
  const yMax = toMercY(UAE_BOUNDS.latMax);
  const yMin = toMercY(UAE_BOUNDS.latMin);
  const yCur = toMercY(lat);
  const yPct = ((yMax - yCur) / (yMax - yMin)) * 100;
  return {
    xPct: Math.min(95, Math.max(5, xPct)),
    yPct: Math.min(93, Math.max(7, yPct)),
  };
}

function tileForCoords(lat: number, lon: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const tx = Math.floor(((lon + 180) / 360) * n);
  const rad = (lat * Math.PI) / 180;
  const ty = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n);
  return { tx, ty };
}

export default function UAEExperimentPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [tab, setTab] = useState<UAETab>('corridor');
  const [selectedEmirate, setSelectedEmirate] = useState<UAEEmirateProfile>(UAE_EMIRATES[0]);
  const [customCompareDistrict, setCustomCompareDistrict] = useState<string>('Visakhapatnam');
  const [liveWeather, setLiveWeather] = useState<Record<string, LiveEmirateWeather>>({});
  const [weatherLoaded, setWeatherLoaded] = useState(false);

  const compareDistrict = selectedDistrict || customCompareDistrict;

  useEffect(() => {
    let cancelled = false;
    const lats = UAE_EMIRATES.map((e) => e.lat).join(',');
    const lons = UAE_EMIRATES.map((e) => e.lon).join(',');
    Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,wind_speed_10m`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=us_aqi`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([wList, aList]) => {
      if (cancelled) return;
      const wArr = Array.isArray(wList) ? wList : wList ? [wList] : [];
      const aArr = Array.isArray(aList) ? aList : aList ? [aList] : [];
      const mapped: Record<string, LiveEmirateWeather> = {};
      UAE_EMIRATES.forEach((em, idx) => {
        const w = wArr[idx]?.current;
        const a = aArr[idx]?.current;
        mapped[em.id] = {
          id: em.id,
          tempC: typeof w?.temperature_2m === 'number' ? Math.round(w.temperature_2m) : null,
          windKmh: typeof w?.wind_speed_10m === 'number' ? Math.round(w.wind_speed_10m) : null,
          aqi: typeof a?.us_aqi === 'number' ? Math.round(a.us_aqi) : null,
        };
      });
      setLiveWeather(mapped);
      setWeatherLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCorridors = useMemo(() => {
    if (!selectedDistrict) return AP_UAE_CORRIDORS;
    const q = selectedDistrict.toLowerCase();
    const matched = AP_UAE_CORRIDORS.filter((c) => c.apDistricts.some((d) => d.toLowerCase() === q));
    return matched.length > 0 ? matched : AP_UAE_CORRIDORS;
  }, [selectedDistrict]);

  const compareApDossier = useMemo(
    () => DISTRICT_DOSSIERS.find((d) => d.name === compareDistrict) || DISTRICT_DOSSIERS[0],
    [compareDistrict]
  );

  // Build 4x3 Esri World Imagery z=7 satellite canvas covering Abu Dhabi -> Fujairah
  const satTiles = useMemo(() => {
    const zoom = 7;
    const topLeft = tileForCoords(UAE_BOUNDS.latMax, UAE_BOUNDS.lonMin, zoom);
    const tiles: Array<{ key: string; url: string; col: number; row: number }> = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const tx = topLeft.tx + col;
        const ty = topLeft.ty + row;
        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`,
          col,
          row,
        });
      }
    }
    return tiles;
  }, []);

  const activeWeather = liveWeather[selectedEmirate.id];

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 22 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Live API" label="Open-Meteo 7-Emirates Telemetry" href="/sources" />
            <SourceBadge tier="Official Portal" label="CEPA · Ports · Clean Energy Benchmarks" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            EXPERIMENTAL LAB · AP ↔ UAE STRATEGIC CORRIDOR &amp; 7-EMIRATES TWIN
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(1.9rem, 4vw, 2.85rem)', margin: '8px 0 10px', color: '#fff' }}>
            AP ↔ UAE Corridor &amp; 7-Emirates Experimental Twin
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '66ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Explore bilateral maritime, green hydrogen, Gulf diaspora aviation, and smart-capital benchmarks between Andhra Pradesh and the United Arab Emirates — plus test APDI&apos;s satellite &amp; telemetry engine across all 7 Emirates.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() =>
                downloadInfographicPng({
                  filename: `ap-uae-${selectedEmirate.id}-twin.png`,
                  eyebrow: 'APDI EXPERIMENTAL CORRIDOR · INDIA–UAE',
                  title: `${compareApDossier.name} ↔ ${selectedEmirate.name}`,
                  subtitle: `${selectedEmirate.arabicName} · ${selectedEmirate.vision2031Focus.slice(0, 62)}`,
                  metrics: [
                    { label: 'AP Twin Focus', value: compareApDossier.keySectors.slice(0, 2).join(', ') },
                    { label: 'UAE Hub', value: selectedEmirate.majorPortOrHub.split('&')[0].trim() },
                    { label: 'UAE Population', value: selectedEmirate.populationLabel },
                    { label: 'UAE Live Temp', value: activeWeather?.tempC != null ? `${activeWeather.tempC}°C` : 'Open-Meteo Live' },
                    { label: 'Clean Power', value: selectedEmirate.cleanEnergyMw.split('(')[0].trim() },
                    { label: 'AP Coast / Grid', value: '974 km · 48.8 GW' },
                  ],
                  footer: 'Generated by APDI Experimental UAE Twin (/uae)',
                })
              }
              className="ap-btn ap-btn-teal"
            >
              ⬇ Export AP ↔ UAE PNG Card
            </button>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear AP Filter ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="ap-tabs" style={{ marginBottom: 20 }}>
        {(
          [
            ['corridor', '1. AP ↔ UAE Strategic Corridor'],
            ['emirates', '2. UAE 7-Emirates Satellite & Live Telemetry'],
            ['compare', '3. AP District ↔ Emirate Twin Comparator'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`ap-tab-btn ${tab === k ? 'active' : ''}`}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'corridor' && (
        <section style={{ display: 'grid', gap: 22 }}>
          <div className="ap-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div>
                <span className="ap-eyebrow">BILATERAL GROWTH CORRIDORS</span>
                <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>
                  {selectedDistrict ? `Corridors Connected to ${selectedDistrict}` : '5 Active AP ↔ UAE Strategic Pillars'}
                </h2>
              </div>
              <span className="ap-chip-pill">{filteredCorridors.length} Corridors Shown</span>
            </div>

            <div className="ap-grid-2">
              {filteredCorridors.map((c) => (
                <article key={c.id} className="ap-card" style={{ padding: 18, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="ap-card-meta">{c.pillar}</span>
                    <span className="ap-chip-pill">{c.metricBadge}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 17 }}>{c.title}</h3>
                  <div style={{ fontSize: 12.5, padding: '8px 10px', borderRadius: 10, background: 'rgba(13, 148, 136, 0.08)', border: '1px solid var(--ap-line)' }}>
                    <strong>AP Node:</strong> {c.apNode} ↔ <strong>UAE Node:</strong> {c.uaeNode}
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)' }}>{c.summary}</p>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ap-muted)' }}>
                    <strong>Actionable Leverage:</strong> {c.opportunityNote}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                    {c.apDistricts.slice(0, 4).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDistrict(d)}
                        className="ap-chip-btn"
                        style={{ padding: '3px 9px', fontSize: 11 }}
                      >
                        Scope: {d}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="ap-card" style={{ padding: 18 }}>
            <span className="ap-eyebrow">VISION SYNERGIES</span>
            <h2 style={{ margin: '4px 0 14px', fontSize: 20 }}>Swarna Andhra @ 2047 vs We the UAE 2031</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Dimension</th>
                    <th>Andhra Pradesh (2047)</th>
                    <th>United Arab Emirates (2031)</th>
                    <th>Transferable Pattern</th>
                  </tr>
                </thead>
                <tbody>
                  {AP_UAE_BENCHMARKS.map((row) => (
                    <tr key={row.metric}>
                      <td><strong>{row.metric}</strong></td>
                      <td>{row.andhraPradesh}</td>
                      <td>{row.uae}</td>
                      <td>{row.sharedLesson}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {tab === 'emirates' && (
        <section style={{ display: 'grid', gap: 22 }}>
          <div className="ap-grid-2" style={{ alignItems: 'start' }}>
            {/* Satellite UAE Canvas */}
            <div className="ap-card" style={{ padding: 16, display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <span className="ap-eyebrow">ESRI WORLD IMAGERY · 7 EMIRATES</span>
                  <h2 style={{ margin: '2px 0 0', fontSize: 18 }}>Click Any Emirate Pin</h2>
                </div>
                <span className="ap-chip-pill">{weatherLoaded ? 'Open-Meteo Live' : 'Fetching Live Weather…'}</span>
              </div>

              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '4 / 3',
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: '1px solid var(--ap-line-strong)',
                  background: '#04111d',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gridTemplateRows: 'repeat(3, 1fr)',
                  }}
                >
                  {satTiles.map((tile) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={tile.key}
                      src={tile.url}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: 0.9 }}
                    />
                  ))}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'radial-gradient(circle at 50% 50%, rgba(4,17,29,0.08), rgba(4,17,29,0.52))',
                    pointerEvents: 'none',
                  }}
                />

                {UAE_EMIRATES.map((em) => {
                  const pos = latLonToMercatorPct(em.lat, em.lon);
                  const active = selectedEmirate.id === em.id;
                  const lw = liveWeather[em.id];
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => setSelectedEmirate(em)}
                      style={{
                        position: 'absolute',
                        left: `${pos.xPct}%`,
                        top: `${pos.yPct}%`,
                        transform: 'translate(-50%, -50%)',
                        padding: '4px 9px',
                        borderRadius: 999,
                        border: active ? '2px solid #fff' : '1px solid rgba(94,234,212,0.55)',
                        background: active ? '#0d9488' : 'rgba(7, 20, 31, 0.86)',
                        color: '#fff',
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                        boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
                        whiteSpace: 'nowrap',
                        zIndex: active ? 4 : 2,
                      }}
                    >
                      {em.name}
                      {lw?.tempC != null ? ` · ${lw.tempC}°C` : ''}
                    </button>
                  );
                })}
              </div>
              <small style={{ color: 'var(--ap-muted)', fontSize: 11.5 }}>
                Esri World Imagery Mercator Mosaic + Live Open-Meteo temperature &amp; US AQI across all 7 Emirates.
              </small>
            </div>

            {/* Active Emirate Dossier */}
            <div className="ap-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <span className="ap-eyebrow">EMIRATE DOSSIER · {selectedEmirate.arabicName}</span>
                  <h2 style={{ margin: '2px 0 0', fontSize: 22 }}>{selectedEmirate.name}</h2>
                </div>
                <span className="ap-chip-pill">AP Twin: {selectedEmirate.apTwinDistrict}</span>
              </div>

              <div className="ap-kpi-strip" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                <div className="ap-kpi-card">
                  <div className="ap-kpi-label">Live Temp</div>
                  <div className="ap-kpi-value">{activeWeather?.tempC != null ? `${activeWeather.tempC}°C` : '—'}</div>
                  <div className="ap-kpi-sub">Wind {activeWeather?.windKmh ?? '—'} km/h</div>
                </div>
                <div className="ap-kpi-card">
                  <div className="ap-kpi-label">US AQI</div>
                  <div className="ap-kpi-value">{activeWeather?.aqi ?? '—'}</div>
                  <div className="ap-kpi-sub">Open-Meteo Air</div>
                </div>
                <div className="ap-kpi-card">
                  <div className="ap-kpi-label">Population</div>
                  <div className="ap-kpi-value">{selectedEmirate.populationLabel}</div>
                  <div className="ap-kpi-sub">{selectedEmirate.areaKm2.toLocaleString()} km²</div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 8, fontSize: 13.5 }}>
                <div>
                  <strong>Vision 2031 Pillar:</strong> {selectedEmirate.vision2031Focus}
                </div>
                <div>
                  <strong>Maritime / Air Gateway:</strong> {selectedEmirate.majorPortOrHub}
                </div>
                <div>
                  <strong>Clean Grid Asset:</strong> {selectedEmirate.cleanEnergyMw}
                </div>
                <div style={{ padding: 12, borderRadius: 12, background: 'rgba(13, 148, 136, 0.08)', border: '1px solid var(--ap-line)' }}>
                  <strong>Why Twin with {selectedEmirate.apTwinDistrict}?</strong>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ap-ink-soft)' }}>{selectedEmirate.twinRationale}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {selectedEmirate.keyDrivers.map((d) => (
                  <span key={d} className="ap-chip-pill">
                    {d}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDistrict(selectedEmirate.apTwinDistrict);
                    setCustomCompareDistrict(selectedEmirate.apTwinDistrict);
                    setTab('compare');
                  }}
                  className="ap-btn ap-btn-teal"
                >
                  Compare with {selectedEmirate.apTwinDistrict} →
                </button>
                <Link href="/districts" onClick={() => setSelectedDistrict(selectedEmirate.apTwinDistrict)} className="ap-chip-btn">
                  Open {selectedEmirate.apTwinDistrict} Dossier ↗
                </Link>
              </div>
            </div>
          </div>

          <div className="ap-grid-3">
            {UAE_EMIRATES.map((em) => {
              const lw = liveWeather[em.id];
              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => setSelectedEmirate(em)}
                  className="ap-card"
                  style={{
                    padding: 16,
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: selectedEmirate.id === em.id ? 'var(--ap-teal)' : undefined,
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 16 }}>
                      {em.name} <span style={{ fontSize: 12, color: 'var(--ap-muted)' }}>{em.arabicName}</span>
                    </strong>
                    <span className="ap-chip-pill">{lw?.tempC != null ? `${lw.tempC}°C` : em.populationLabel}</span>
                  </div>
                  <small style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}>Twin: {em.apTwinDistrict}</small>
                  <span style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)' }}>{em.vision2031Focus}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'compare' && (
        <section className="ap-card" style={{ padding: 20, display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span className="ap-eyebrow">SIDE-BY-SIDE BENCHMARK LAB</span>
              <h2 style={{ margin: '2px 0 0', fontSize: 20 }}>Compare Any AP District ↔ Any UAE Emirate</h2>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <select
                aria-label="Choose AP District to compare"
                value={compareApDossier.name}
                onChange={(e) => {
                  setCustomCompareDistrict(e.target.value);
                  if (selectedDistrict) setSelectedDistrict(e.target.value);
                }}
                className="ap-select"
              >
                {DISTRICT_DOSSIERS.map((d) => (
                  <option key={d.name} value={d.name}>
                    AP: {d.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Choose UAE Emirate to compare"
                value={selectedEmirate.id}
                onChange={(e) => {
                  const found = UAE_EMIRATES.find((em) => em.id === e.target.value);
                  if (found) setSelectedEmirate(found);
                }}
                className="ap-select"
              >
                {UAE_EMIRATES.map((em) => (
                  <option key={em.id} value={em.id}>
                    UAE: {em.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ap-grid-2">
            <article className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <span className="ap-card-meta">ANDHRA PRADESH DISTRICT · {compareApDossier.region}</span>
              <h3 style={{ margin: 0, fontSize: 20 }}>{compareApDossier.name}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)' }}>{compareApDossier.tagline}</p>
              <div style={{ fontSize: 13 }}>
                <strong>HQ:</strong> {compareApDossier.hq}
              </div>
              <div style={{ fontSize: 13 }}>
                <strong>Key Economic Sectors:</strong> {compareApDossier.keySectors.join(', ')}
              </div>
              <div style={{ fontSize: 13 }}>
                <strong>2047 Anchors:</strong> {compareApDossier.future}
              </div>
              <div style={{ fontSize: 13 }}>
                <strong>Tourism Draw:</strong> {compareApDossier.topTourism.slice(0, 3).join(', ')}
              </div>
            </article>

            <article className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <span className="ap-card-meta">UNITED ARAB EMIRATES · {selectedEmirate.arabicName}</span>
              <h3 style={{ margin: 0, fontSize: 20 }}>{selectedEmirate.name}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)' }}>{selectedEmirate.vision2031Focus}</p>
              <div style={{ fontSize: 13 }}>
                <strong>Capital &amp; Pop:</strong> {selectedEmirate.capital} · {selectedEmirate.populationLabel}
              </div>
              <div style={{ fontSize: 13 }}>
                <strong>Key Drivers:</strong> {selectedEmirate.keyDrivers.join(', ')}
              </div>
              <div style={{ fontSize: 13 }}>
                <strong>Gateway:</strong> {selectedEmirate.majorPortOrHub}
              </div>
              <div style={{ fontSize: 13 }}>
                <strong>Clean Power:</strong> {selectedEmirate.cleanEnergyMw}
              </div>
            </article>
          </div>
        </section>
      )}
    </main>
  );
}
