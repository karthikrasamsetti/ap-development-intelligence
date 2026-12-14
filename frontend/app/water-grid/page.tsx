'use client';

import { useMemo, useState } from 'react';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';

type Basin = 'All' | 'Godavari' | 'Krishna' | 'Pennar & North Coast';

type ReservoirNode = {
  id: string;
  name: string;
  basin: Exclude<Basin, 'All'>;
  district: string;
  capacityTmc: number;
  baseFillPct: number;
  ayacutLakhAcres: number;
  hydroMw: number;
  role: string;
  beneficiaryDistricts: string[];
};

const RESERVOIRS: ReservoirNode[] = [
  {
    id: 'polavaram',
    name: 'Polavaram National Multipurpose Project',
    basin: 'Godavari',
    district: 'Polavaram',
    capacityTmc: 194.6,
    baseFillPct: 68,
    ayacutLakhAcres: 7.2,
    hydroMw: 960,
    role: 'Flagship national project diverting surplus Godavari water to Krishna Delta, Vizag industrial water & upland East/West Godavari.',
    beneficiaryDistricts: ['Polavaram', 'Eluru', 'East Godavari', 'Visakhapatnam', 'Anakapalli', 'Krishna', 'NTR'],
  },
  {
    id: 'dowleswaram',
    name: 'Sir Arthur Cotton Barrage (Dowleswaram)',
    basin: 'Godavari',
    district: 'East Godavari',
    capacityTmc: 2.9,
    baseFillPct: 86,
    ayacutLakhAcres: 10.1,
    hydroMw: 0,
    role: 'Historic 1852 barrage anchoring Eastern, Central (Konaseema) & Western Godavari rice-bowl canal networks.',
    beneficiaryDistricts: ['East Godavari', 'Dr. B.R. Ambedkar Konaseema', 'West Godavari', 'Kakinada', 'Eluru'],
  },
  {
    id: 'prakasam',
    name: 'Prakasam Barrage (Vijayawada)',
    basin: 'Krishna',
    district: 'NTR',
    capacityTmc: 3.1,
    baseFillPct: 84,
    ayacutLakhAcres: 13.0,
    hydroMw: 0,
    role: 'Krishna Delta lifeline linking Amaravati Capital riverfront with Guntur, Krishna, Bapatla & Prakasam canals.',
    beneficiaryDistricts: ['NTR', 'Guntur', 'Krishna', 'Bapatla', 'Prakasam'],
  },
  {
    id: 'srisailam',
    name: 'Srisailam Reservoir & Hydro Project',
    basin: 'Krishna',
    district: 'Nandyal',
    capacityTmc: 215.8,
    baseFillPct: 74,
    ayacutLakhAcres: 5.5,
    hydroMw: 1670,
    role: 'Primary upstream storage feeding Pothireddypadu Head Regulator, Rayalaseema canals & Srisailam Right Bank power.',
    beneficiaryDistricts: ['Nandyal', 'Kurnool', 'YSR Kadapa', 'Anantapur', 'Sri Sathya Sai', 'Tirupati'],
  },
  {
    id: 'nagarjuna-sagar',
    name: 'Nagarjuna Sagar (Right Bank / Jawahar Canal)',
    basin: 'Krishna',
    district: 'Palnadu',
    capacityTmc: 312.0,
    baseFillPct: 72,
    ayacutLakhAcres: 11.2,
    hydroMw: 816,
    role: 'Massive masonry dam irrigating Palnadu, Guntur, Bapatla & Prakasam uplands via the Jawahar Right Canal.',
    beneficiaryDistricts: ['Palnadu', 'Guntur', 'Bapatla', 'Prakasam', 'Markapuram'],
  },
  {
    id: 'veligonda',
    name: 'Poola Subbaiah Veligonda Project',
    basin: 'Krishna',
    district: 'Markapuram',
    capacityTmc: 43.5,
    baseFillPct: 58,
    ayacutLakhAcres: 4.5,
    hydroMw: 0,
    role: 'Twin 18.8 km Nallamala tunnel diversion bringing Krishna floodwater to drought-prone Markapuram, Prakasam & Nellore.',
    beneficiaryDistricts: ['Markapuram', 'Prakasam', 'Sri Potti Sriramulu Nellore', 'YSR Kadapa'],
  },
  {
    id: 'somasila',
    name: 'Somasila & Kandaleru (Pennar Basin)',
    basin: 'Pennar & North Coast',
    district: 'Sri Potti Sriramulu Nellore',
    capacityTmc: 78.0,
    baseFillPct: 79,
    ayacutLakhAcres: 5.8,
    hydroMw: 20,
    role: 'Stores Pennar flows for Nellore rice belt, Kavali/Kanupur canals & Kandaleru industrial/drinking water.',
    beneficiaryDistricts: ['Sri Potti Sriramulu Nellore', 'Tirupati', 'YSR Kadapa'],
  },
  {
    id: 'hnss',
    name: 'Handri-Neeva Sujala Sravanthi (HNSS) & Pattiseema',
    basin: 'Pennar & North Coast',
    district: 'Kurnool',
    capacityTmc: 40.0,
    baseFillPct: 65,
    ayacutLakhAcres: 6.0,
    hydroMw: 0,
    role: '565 km lift-irrigation spine pumping floodwaters across Kurnool, Anantapur, Sri Sathya Sai, Chittoor & Annamayya.',
    beneficiaryDistricts: ['Kurnool', 'Anantapur', 'Sri Sathya Sai', 'Annamayya', 'Chittoor'],
  },
  {
    id: 'vamsadhara',
    name: 'Gotta Barrage & Vamsadhara Stage-II',
    basin: 'Pennar & North Coast',
    district: 'Srikakulam',
    capacityTmc: 19.0,
    baseFillPct: 81,
    ayacutLakhAcres: 2.5,
    hydroMw: 0,
    role: 'North Andhra agricultural lifeline irrigating Srikakulam coastal plains and connecting to Hiramandalam storage.',
    beneficiaryDistricts: ['Srikakulam', 'Vizianagaram', 'Parvathipuram Manyam'],
  },
];

export default function WaterGridPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [basin, setBasin] = useState<Basin>('All');
  const [monsoonBoost, setMonsoonBoost] = useState(10); // -25% deficit to +25% excess inflow
  const [interlinkEfficiency, setInterlinkEfficiency] = useState(85); // % canal linking efficiency

  const visible = useMemo(() => {
    return RESERVOIRS.filter((r) => {
      if (basin !== 'All' && r.basin !== basin) return false;
      if (selectedDistrict) {
        return r.district === selectedDistrict || r.beneficiaryDistricts.includes(selectedDistrict);
      }
      return true;
    }).map((r) => {
      const simFill = Math.max(22, Math.min(99, Math.round(r.baseFillPct + monsoonBoost * 0.7)));
      const liveTmc = +((r.capacityTmc * simFill) / 100).toFixed(1);
      const effectiveAyacut = +((r.ayacutLakhAcres * simFill * (interlinkEfficiency / 100)) / 80).toFixed(2);
      return { ...r, simFill, liveTmc, effectiveAyacut };
    });
  }, [basin, selectedDistrict, monsoonBoost, interlinkEfficiency]);

  const totals = useMemo(() => {
    const totalCap = visible.reduce((s, r) => s + r.capacityTmc, 0);
    const totalLive = visible.reduce((s, r) => s + r.liveTmc, 0);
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

  const briefText = `Andhra Pradesh Water and River Interlinking Grid status for ${selectedDistrict || 'all basins'}: Total simulated live storage ${totals.totalLive} TMC out of ${totals.totalCap} TMC capacity, averaging ${totals.avgFill} percent fill, supporting ${totals.totalAyacut} lakh acres of command ayacut and ${totals.totalHydro} megawatts of hydro generation.`;

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 24 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            GODAVARI · KRISHNA · PENNAR · VAMSADHARA RIVER INTERLINKING
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            AP Reservoirs &amp; Irrigation Command Grid
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '72ch', margin: '0 0 14px', fontSize: 14.5 }}>
            Explore Andhra Pradesh’s major barrages, lift schemes, and river-interlinking corridors — from Polavaram &amp; Dowleswaram to Prakasam Barrage, Srisailam, Veligonda, and Handri-Neeva.
          </p>
          <AudioBriefButton label="Listen Water Grid Brief" text={briefText} />
        </div>
      </section>

      <section className="ap-kpi-strip" style={{ marginBottom: 24 }}>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">Simulated Live Storage</div>
          <div className="ap-kpi-value">{totals.totalLive} TMC</div>
          <div className="ap-kpi-sub">Out of {totals.totalCap} TMC filtered capacity ({totals.avgFill}%)</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Active Command Ayacut</div>
          <div className="ap-kpi-value">{totals.totalAyacut}L Acres</div>
          <div className="ap-kpi-sub">Canal + Lift Irrigation coverage</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Hydro Power Potential</div>
          <div className="ap-kpi-value">{totals.totalHydro.toLocaleString('en-IN')} MW</div>
          <div className="ap-kpi-sub">Srisailam, Nagarjuna Sagar &amp; Polavaram</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">District / Basin Scope</div>
          <div className="ap-kpi-value" style={{ fontSize: 18 }}>{selectedDistrict || `${basin} Basin`}</div>
          <div className="ap-kpi-sub">{visible.length} major water nodes active</div>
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
              <strong>Southwest / Northeast Monsoon Inflow Deviation</strong>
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
      <section className="ap-grid-3">
        {visible.map((r) => (
          <article key={r.id} className="ap-card" style={{ padding: 20, display: 'grid', gap: 10, alignContent: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span className="ap-card-meta">{r.basin.toUpperCase()} BASIN</span>
              <span className="ap-chip-pill">{r.simFill}% Full</span>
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
              <span>{r.liveTmc} / {r.capacityTmc} TMC</span>
              <span>{r.effectiveAyacut}L Acres Ayacut</span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.5 }}>{r.role}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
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
          </article>
        ))}
      </section>
    </main>
  );
}
