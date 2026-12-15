'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import AnimatedNumber from '../../components/AnimatedNumber';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import { getBasinMedia } from '../../lib/apMedia';
import { safeExternal } from '../../lib/liveFeed';

type Basin = 'All' | 'Godavari' | 'Krishna' | 'Pennar & North Coast';

type ReservoirApiNode = {
  id: string;
  name: string;
  basin: Exclude<Basin, 'All'>;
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
  liveCatchment: {
    temperatureC: number | null;
    precipNowMm: number | null;
    rainProbPct: number | null;
    rain3DayMm: number | null;
  };
};

export default function WaterGridPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [basin, setBasin] = useState<Basin>('All');
  const [monsoonBoost, setMonsoonBoost] = useState(0); // 0 = statutory baseline reference
  const [interlinkEfficiency, setInterlinkEfficiency] = useState(85);
  const [reservoirs, setReservoirs] = useState<ReservoirApiNode[]>([]);
  const [liveCatchment, setLiveCatchment] = useState(false);
  const [dataNotice, setDataNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/water-grid')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        setReservoirs(Array.isArray(json.items) ? json.items : []);
        setLiveCatchment(Boolean(json.liveCatchment));
        if (json.dataNotice) setDataNotice(json.dataNotice);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    return reservoirs
      .filter((r) => {
        if (basin !== 'All' && r.basin !== basin) return false;
        if (selectedDistrict) {
          return r.district === selectedDistrict || r.beneficiaryDistricts.includes(selectedDistrict);
        }
        return true;
      })
      .map((r) => {
        const simFill = Math.max(20, Math.min(99, Math.round(r.referenceFillPct + monsoonBoost * 0.7)));
        const simTmc = +((r.capacityTmc * simFill) / 100).toFixed(1);
        const effectiveAyacut = +((r.ayacutLakhAcres * simFill * (interlinkEfficiency / 100)) / 80).toFixed(2);
        return { ...r, simFill, simTmc, effectiveAyacut };
      });
  }, [reservoirs, basin, selectedDistrict, monsoonBoost, interlinkEfficiency]);

  const totals = useMemo(() => {
    const totalCap = visible.reduce((s, r) => s + r.capacityTmc, 0);
    const totalLive = visible.reduce((s, r) => s + r.simTmc, 0);
    const totalAyacut = visible.reduce((s, r) => s + r.effectiveAyacut, 0);
    const totalHydro = visible.reduce((s, r) => s + Math.round((r.hydroMw * r.simFill) / 100), 0);
    return {
      totalCap: totalCap.toFixed(1),
      totalLive: totalLive.toFixed(1),
      avgFill: totalCap > 0 ? Math.round((totalLive / totalCap) * 100) : 0,
      totalAyacut: totalAyacut.toFixed(1),
      totalHydro,
    };
  }, [visible]);

  const briefText = `Andhra Pradesh Water Grid for ${selectedDistrict || 'all basins'}: Total reference storage ${totals.totalLive} TMC out of ${totals.totalCap} TMC statutory capacity (${totals.avgFill} percent), supporting ${totals.totalAyacut} lakh acres and ${totals.totalHydro} megawatts of hydro generation.`;

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="APWRIMS, CWC & PPA Dam Specs" href="/sources" />
            <SourceBadge
              tier={liveCatchment ? 'Live API' : 'Illustrative Sim'}
              label={liveCatchment ? 'Live Catchment Rain (Open-Meteo)' : 'Interactive Monsoon Sim'}
              href="/sources"
            />
          </div>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            AP Reservoirs, Catchment Rain &amp; Irrigation Grid
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '76ch', margin: '0 0 14px', fontSize: 14.5 }}>
            {dataNotice ||
              'Combines statutory capacity & ayacut from CWC / APWRIMS / PPA with real-time Open-Meteo catchment rainfall at each dam site plus interactive inflow sliders.'}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <AudioBriefButton label="Listen Water Grid Brief" text={briefText} />
            <a
              href="https://apwrims.ap.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="ap-chip-btn"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(94,234,212,0.4)' }}
            >
              Open Live APWRIMS Portal ↗
            </a>
            <a
              href="https://cwc.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="ap-chip-btn"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(94,234,212,0.4)' }}
            >
              CWC Reservoir Bulletins ↗
            </a>
          </div>
        </div>
      </section>

      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">{monsoonBoost === 0 ? 'Reference Baseline Storage' : 'Simulated Scenario Storage'}</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={Number(totals.totalLive) || 0} decimals={1} suffix=" TMC" />
          </div>
          <div className="ap-kpi-sub">Out of {totals.totalCap} TMC statutory capacity ({totals.avgFill}%)</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Active Command Ayacut</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={Number(totals.totalAyacut) || 0} decimals={1} suffix="L Acres" />
          </div>
          <div className="ap-kpi-sub">Canal + Lift Irrigation coverage</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Hydro Power Potential</div>
          <div className="ap-kpi-value">
            <AnimatedNumber value={totals.totalHydro} suffix=" MW" />
          </div>
          <div className="ap-kpi-sub">Srisailam, Nagarjuna Sagar &amp; Polavaram</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Live Catchment Status</div>
          <div className="ap-kpi-value" style={{ fontSize: 18 }}>
            {liveCatchment ? 'Open-Meteo Synced' : 'Static Fallback'}
          </div>
          <div className="ap-kpi-sub">{visible.length} water nodes · Daily gate data via APWRIMS</div>
        </div>
      </section>

      {/* Simulation Controls */}
      <section className="ap-card" style={{ padding: 20, marginBottom: 24, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['All', 'Godavari', 'Krishna', 'Pennar & North Coast'] as const).map((b) => (
              <button
                key={b}
                type="button"
                className={`ap-tab-btn ${basin === b ? 'active' : ''}`}
                onClick={() => setBasin(b)}
              >
                {b}
              </button>
            ))}
          </div>
          {selectedDistrict && (
            <button type="button" className="ap-chip-btn" onClick={() => setSelectedDistrict('')}>
              Clear District Filter ({selectedDistrict}) ✕
            </button>
          )}
        </div>

        <div className="ap-grid-2">
          <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>Monsoon Inflow What-If Slider (0% = Reference Spec)</strong>
              <span>{monsoonBoost >= 0 ? `+${monsoonBoost}%` : `${monsoonBoost}%`}</span>
            </div>
            <input type="range" min={-25} max={25} step={1} value={monsoonBoost} onChange={(e) => setMonsoonBoost(Number(e.target.value))} />
          </label>
          <label style={{ display: 'grid', gap: 6, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>Canal &amp; River-Linking Conveyance Efficiency</strong>
              <span>{interlinkEfficiency}%</span>
            </div>
            <input type="range" min={60} max={100} step={5} value={interlinkEfficiency} onChange={(e) => setInterlinkEfficiency(Number(e.target.value))} />
          </label>
        </div>
      </section>

      {/* Reservoir Cards Grid */}
      {reservoirs.length === 0 ? (
        <section className="ap-grid-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="ap-skeleton" style={{ height: 220 }} />
          ))}
        </section>
      ) : (
        <section className="ap-grid-3">
        {visible.map((r) => (
          <article key={r.id} className="ap-card" style={{ display: 'grid', alignContent: 'start' }}>
            <div className="ap-card-media-sm">
              <Image
                src={getBasinMedia(r.basin, r.id)}
                alt={r.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                style={{ objectFit: 'cover' }}
              />
              <span className="ap-card-badge">{r.basin.toUpperCase()}</span>
            </div>
            <div style={{ padding: 18, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">{r.district} HQ</span>
                <span className="ap-chip-pill">{r.simFill}% {monsoonBoost === 0 ? 'Ref' : 'Sim'}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 18 }}>{r.name}</h3>
            <div style={{ height: 8, borderRadius: 999, background: 'var(--ap-line)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${r.simFill}%`,
                  height: '100%',
                  background: r.simFill >= 75 ? '#0d9488' : r.simFill >= 50 ? '#0284c7' : '#d97706',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
              <span>{r.simTmc} / {r.capacityTmc} TMC</span>
              <span>{r.effectiveAyacut}L Acres Ayacut</span>
            </div>

            {/* Live Catchment Rain Strip */}
            <div style={{ padding: 10, borderRadius: 10, border: '1px solid var(--ap-line)', fontSize: 12, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span>
                ☁ Catchment: <strong>{r.liveCatchment.temperatureC != null ? `${r.liveCatchment.temperatureC}°C` : '—'}</strong>
              </span>
              <span>
                ☂ 3-Day Rain: <strong>{r.liveCatchment.rain3DayMm != null ? `${r.liveCatchment.rain3DayMm} mm` : '—'}</strong>
                {r.liveCatchment.rainProbPct != null ? ` (${r.liveCatchment.rainProbPct}%)` : ''}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.5 }}>{r.role}</p>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {r.beneficiaryDistricts.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  onClick={() => setSelectedDistrict(dist)}
                  className={`ap-chip-btn ${selectedDistrict === dist ? 'primary' : ''}`}
                  style={{ padding: '3px 8px', fontSize: 11 }}
                >
                  {dist}
                </button>
              ))}
            </div>

            {/* Official Source Attribution Links */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--ap-line)', fontSize: 11.5 }}>
              {r.sources.map((src) => (
                <a
                  key={src.label}
                  href={safeExternal(src.url) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--ap-teal-dark)', fontWeight: 700 }}
                >
                  {src.label} ↗
                </a>
              ))}
            </div>
            </div>
          </article>
        ))}
        </section>
      )}

      <section className="ap-section" style={{ marginTop: 24 }}>
        <LivePhotoGallery
          district={selectedDistrict}
          topic={basin !== 'All' ? `${basin} river dam barrage` : 'Polavaram Srisailam Prakasam Barrage Nagarjuna Sagar dam'}
          limit={6}
          compact
          title="Live Wikimedia & Wikipedia Reservoir Imagery"
        />
      </section>
    </main>
  );
}
