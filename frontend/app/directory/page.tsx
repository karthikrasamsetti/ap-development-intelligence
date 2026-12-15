'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';
import {
  AP_DISTRICT_TOWN_ATLAS,
  AP_SPIRITUAL_CIRCUITS,
  AP_SPORTS_AND_INNOVATION,
  AP_STATE_SYMBOLS,
  AP_TRANSPORT_CORRIDORS,
} from '../../lib/apDirectory';

type DirTab = 'towns' | 'symbols' | 'transport' | 'spiritual' | 'innovation';

export default function APDirectoryPage() {
  const { selectedDistrict, setSelectedDistrict, districtLabel } = useDistrictFilter();
  const [tab, setTab] = useState<DirTab>('towns');
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();

  const towns = useMemo(() => {
    return AP_DISTRICT_TOWN_ATLAS.filter((row) => {
      if (selectedDistrict && row.district.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
      if (!query) return true;
      return [
        row.district,
        row.hq,
        row.pinPrefix,
        row.nearestRail,
        ...row.revenueDivisions,
        ...row.majorTownsAndMandals,
        ...row.highways,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [selectedDistrict, query]);

  const corridors = useMemo(() => {
    return AP_TRANSPORT_CORRIDORS.filter((c) => {
      if (selectedDistrict && !c.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())) {
        return false;
      }
      if (!query) return true;
      return [c.code, c.name, c.category, c.routeSummary, ...c.districts].join(' ').toLowerCase().includes(query);
    });
  }, [selectedDistrict, query]);

  const spiritual = useMemo(() => {
    return AP_SPIRITUAL_CIRCUITS.filter((s) => {
      if (selectedDistrict && s.district.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
      if (!query) return true;
      return [s.name, s.tradition, s.district, s.deityOrTradition, s.significance].join(' ').toLowerCase().includes(query);
    });
  }, [selectedDistrict, query]);

  const symbols = useMemo(() => {
    if (!query) return AP_STATE_SYMBOLS;
    return AP_STATE_SYMBOLS.filter((s) =>
      [s.category, s.name, s.teluguName, s.scientificOrOrigin, s.significance].join(' ').toLowerCase().includes(query)
    );
  }, [query]);

  const sportsInnovation = useMemo(() => {
    return AP_SPORTS_AND_INNOVATION.filter((item) => {
      if (selectedDistrict && item.district.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
      if (!query) return true;
      return [item.name, item.domain, item.district, item.milestone, item.detail].join(' ').toLowerCase().includes(query);
    });
  }, [selectedDistrict, query]);

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 22 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Official Portal" label="AP Civic, Divisions, NHAI, SCoR & Heritage Reference" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            EVERYTHING ABOUT ANDHRA PRADESH · {selectedDistrict ? selectedDistrict.toUpperCase() : 'ALL 28 DISTRICTS'}
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            AP Towns, Highways, Symbols &amp; Heritage Directory
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '68ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Look up any town, mandal, or revenue division across all 28 AP districts alongside National Highways,
            South Coast Railway, official state symbols, and sacred pilgrimage circuits.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/constituencies" className="ap-btn ap-btn-teal">
              50% Delimitation (263 MLA / 38 MP) ↗
            </Link>
            <Link href="/ap-map" className="ap-btn">
              Open Real Satellite Map ↗
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="ap-card" style={{ padding: 18, marginBottom: 22, display: 'grid', gap: 12 }}>
        <input
          type="search"
          aria-label="Search towns, mandals, PIN codes, highways, or temples"
          placeholder="Search any town, mandal, PIN prefix (e.g. Bhimavaram, NH-16, Markapuram, Srisailam, Lepakshi, 517)..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="ap-input"
        />

        <div className="ap-tabs" style={{ marginBottom: 0 }}>
          <button type="button" className={`ap-tab-btn ${tab === 'towns' ? 'active' : ''}`} onClick={() => setTab('towns')}>
            Divisions, Towns &amp; Mandals ({towns.length})
          </button>
          <button type="button" className={`ap-tab-btn ${tab === 'transport' ? 'active' : ''}`} onClick={() => setTab('transport')}>
            Highways, Rail &amp; Metro ({corridors.length})
          </button>
          <button type="button" className={`ap-tab-btn ${tab === 'spiritual' ? 'active' : ''}`} onClick={() => setTab('spiritual')}>
            Temples, Buddhist &amp; Heritage Shrines ({spiritual.length})
          </button>
          <button type="button" className={`ap-tab-btn ${tab === 'symbols' ? 'active' : ''}`} onClick={() => setTab('symbols')}>
            Official State Symbols ({symbols.length})
          </button>
          <button type="button" className={`ap-tab-btn ${tab === 'innovation' ? 'active' : ''}`} onClick={() => setTab('innovation')}>
            Sports, Cinema &amp; Startups ({sportsInnovation.length})
          </button>
        </div>
      </section>

      {tab === 'towns' && (
        <section className="ap-grid-3">
          {towns.map((row) => (
            <article key={row.district} className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">HQ: {row.hq}</span>
                <span className="ap-chip-pill">PIN {row.pinPrefix}xxx</span>
              </div>
              <h3 style={{ margin: 0 }}>{districtLabel(row.district)}</h3>
              <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                <strong>Divisions:</strong> {row.revenueDivisions.join(' · ')}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ap-ink-soft)', lineHeight: 1.5 }}>
                <strong>Major Towns / Mandals:</strong> {row.majorTownsAndMandals.join(', ')}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ap-teal-dark)', fontWeight: 700 }}>
                Rail: {row.nearestRail} · {row.highways.join(' / ')}
              </div>
              <div className="ap-card-foot">
                <button
                  type="button"
                  className="ap-chip-btn"
                  style={{ padding: '4px 10px', fontSize: 11 }}
                  onClick={() => setSelectedDistrict(row.district)}
                >
                  Filter Global App →
                </button>
                <Link href="/districts">Dossier ↗</Link>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'transport' && (
        <section className="ap-grid-2">
          {corridors.map((c) => (
            <article key={c.code} className="ap-card" style={{ padding: 20, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">{c.category}</span>
                <span className="ap-chip-pill">{c.code}</span>
              </div>
              <h3 style={{ margin: 0 }}>{c.name}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{c.routeSummary}</p>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>{c.status}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                {c.districts.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`ap-chip-btn ${selectedDistrict === d ? 'primary' : ''}`}
                    style={{ padding: '2px 8px', fontSize: 11 }}
                    onClick={() => setSelectedDistrict(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'spiritual' && (
        <section className="ap-grid-3">
          {spiritual.map((s) => (
            <article key={s.name} className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">{s.district}</span>
                <span className="ap-chip-pill">{s.tradition}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 17 }}>{s.name}</h3>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>{s.deityOrTradition}</div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{s.significance}</p>
              <div className="ap-card-foot">
                <button
                  type="button"
                  className="ap-chip-btn"
                  style={{ padding: '3px 9px', fontSize: 11 }}
                  onClick={() => setSelectedDistrict(s.district)}
                >
                  Scope {s.district}
                </button>
                <Link href="/gallery">See Real Photos ↗</Link>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'symbols' && (
        <section className="ap-grid-3">
          {symbols.map((sym) => (
            <article key={sym.category} className="ap-card" style={{ padding: 18, display: 'grid', gap: 8 }}>
              <span className="ap-card-meta">{sym.category.toUpperCase()}</span>
              <h3 style={{ margin: 0 }}>{sym.name}</h3>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>{sym.teluguName}</div>
              <small style={{ color: 'var(--ap-muted)' }}>{sym.scientificOrOrigin}</small>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{sym.significance}</p>
            </article>
          ))}
        </section>
      )}

      {tab === 'innovation' && (
        <section className="ap-grid-2">
          {sportsInnovation.map((item) => (
            <article key={item.name} className="ap-card" style={{ padding: 20, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="ap-card-meta">{item.domain}</span>
                <span className="ap-chip-pill">{item.district}</span>
              </div>
              <h3 style={{ margin: 0 }}>{item.name}</h3>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>{item.milestone}</div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ap-ink-soft)', lineHeight: 1.55 }}>{item.detail}</p>
              <div className="ap-card-foot">
                <button
                  type="button"
                  className="ap-chip-btn"
                  style={{ padding: '3px 9px', fontSize: 11 }}
                  onClick={() => setSelectedDistrict(item.district)}
                >
                  Scope {item.district}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="ap-section" style={{ marginTop: 26 }}>
        <LivePhotoGallery
          district={selectedDistrict}
          topic={tab === 'spiritual' ? 'temple stupa dargah cathedral' : 'Andhra Pradesh landmarks highway heritage'}
          limit={6}
          compact
          title={`Live Real Photography${selectedDistrict ? `: ${selectedDistrict}` : ''}`}
        />
      </section>
    </main>
  );
}
