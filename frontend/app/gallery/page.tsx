'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useDistrictFilter } from '../../components/DistrictContext';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import SourceBadge from '../../components/SourceBadge';

const PRESET_TOPICS = [
  { label: 'All AP Landmarks', topic: '' },
  { label: 'Temples & Buddhist Sites', topic: 'temple stupa heritage' },
  { label: 'Dams, Rivers & Waterfalls', topic: 'dam river waterfall barrage' },
  { label: 'Beaches, Ports & Coastline', topic: 'beach port coastline bay' },
  { label: 'Eastern Ghats & Coffee Hills', topic: 'Araku Eastern Ghats hill valley' },
  { label: 'GI Crafts & Textiles', topic: 'Kondapalli Lepakshi Kalamkari handicraft' },
  { label: 'Modern Amaravati & Vizag AI', topic: 'Visakhapatnam Amaravati airport industrial' },
];

export default function GalleryPage() {
  const { selectedDistrict, setSelectedDistrict, allDistricts } = useDistrictFilter();
  const [topic, setTopic] = useState('');
  const [searchInput, setSearchInput] = useState('');

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    setTopic(searchInput.trim());
  }

  return (
    <main className="ap-portal">
      <section className="ap-sat-banner" style={{ marginBottom: 22 }}>
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <SourceBadge tier="Live API" label="Wikimedia Commons + Wikipedia + Openverse" href="/sources" />
          </div>
          <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
            AP VISUAL ATLAS · ALL 28 DISTRICTS · LIVE CC-LICENSED IMAGERY
          </span>
          <h1 style={{ fontFamily: 'var(--ap-font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '8px 0 10px', color: '#fff' }}>
            Andhra Pradesh Live Photo Atlas
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: '68ch', margin: '0 0 16px', fontSize: 14.5 }}>
            Explore authentic Creative Commons and Public Domain photography across all 28 districts, rivers, temples,
            ports, and GI handicrafts directly from Wikimedia Commons, Wikipedia REST, and Openverse—click any image to zoom or pin to your Research Notebook.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/notebook" className="ap-btn ap-btn-teal">
              Open Research Notebook ↗
            </Link>
            <Link href="/tourism" className="ap-btn">
              APTDC Tourism Portal
            </Link>
            {selectedDistrict && (
              <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
                Clear ({selectedDistrict}) ✕
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="ap-card" style={{ padding: 18, marginBottom: 22 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 14 }}>
          <div>
            <label htmlFor="gal-district" style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--ap-muted)', marginBottom: 4 }}>
              FILTER BY DISTRICT (28)
            </label>
            <select
              id="gal-district"
              className="ap-input"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              <option value="">All 28 Districts</option>
              {allDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={submitSearch} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="gal-topic" style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--ap-muted)', marginBottom: 4 }}>
                CUSTOM WIKIMEDIA / OPENVERSE TOPIC
              </label>
              <input
                id="gal-topic"
                type="search"
                className="ap-input"
                placeholder="e.g. Lepakshi Nandi, Kondapalli toys, Srisailam..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button type="submit" className="ap-chip-btn primary">
              Search
            </button>
          </form>
        </div>

        <div className="ap-tabs" style={{ marginBottom: 0 }}>
          {PRESET_TOPICS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`ap-tab-btn ${topic === p.topic ? 'active' : ''}`}
              onClick={() => {
                setTopic(p.topic);
                setSearchInput(p.topic);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </section>

      <LivePhotoGallery
        district={selectedDistrict}
        topic={topic}
        limit={9}
        title={`${selectedDistrict || 'Andhra Pradesh'} — ${topic || 'Curated Multi-Source Live Gallery'}`}
      />
    </main>
  );
}
