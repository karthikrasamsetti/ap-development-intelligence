'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import APSmartImage from '../../components/APSmartImage';
import AudioBriefButton from '../../components/AudioBriefButton';
import { useDistrictFilter } from '../../components/DistrictContext';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import {
  AP_STATE_SNAPSHOT,
  CULTURAL_HERITAGE_DICTIONARY,
  DISTRICT_DOSSIERS,
  ENCYCLOPEDIA_ENTRIES,
  FUTURE_AP_PROJECTS,
  type EraKey,
} from '../../lib/apKnowledge';
import { AP_FOOD_CRAFT_TRAIL, AP_PIONEERS } from '../../lib/apPhase2';

type Tab = 'all' | EraKey | 'culture' | 'pioneers' | 'food' | 'districts';

const TIMELINE_MILESTONES = [
  { year: '230 BCE', label: 'Satavahana Dharanikota', era: 'history' as EraKey, entryId: 'hist-satavahana' },
  { year: '1022 CE', label: 'Eastern Chalukyas & Nannaya', era: 'history' as EraKey, entryId: 'hist-chalukya-kakatiya' },
  { year: '1509 CE', label: 'Krishnadevaraya & Lepakshi', era: 'history' as EraKey, entryId: 'hist-vijayanagara' },
  { year: '1953', label: '1st Linguistic State', era: 'history' as EraKey, entryId: 'hist-freedom-statehood' },
  { year: '2014–24', label: 'Reorganization & 28 Districts', era: 'history' as EraKey, entryId: 'hist-bifurcation' },
  { year: 'Present', label: 'Rice Bowl, Ports & Pharma', era: 'present' as EraKey, entryId: 'pres-economy' },
  { year: '2026', label: 'Quantum Valley & $15B AI Hub', era: 'future' as EraKey, entryId: 'fut-quantum-ai' },
  { year: '2047', label: 'Swarna Andhra $2.4T Vision', era: 'future' as EraKey, entryId: 'fut-swarna-2047' },
];

export default function EncyclopediaPage() {
  const { selectedDistrict, setSelectedDistrict, districtLabel, language } = useDistrictFilter();
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const [milestoneIdx, setMilestoneIdx] = useState(0);
  const [storyPlaying, setStoryPlaying] = useState(false);

  useEffect(() => {
    if (!storyPlaying) return;
    const timer = setInterval(() => {
      setMilestoneIdx((prev) => (prev + 1) % TIMELINE_MILESTONES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [storyPlaying]);

  const q = query.trim().toLowerCase();

  const entries = ENCYCLOPEDIA_ENTRIES.filter((item) => {
    if (tab === 'history' || tab === 'present' || tab === 'future') {
      if (item.era !== tab) return false;
    } else if (tab === 'culture' || tab === 'districts' || tab === 'pioneers' || tab === 'food') {
      return false;
    }
    if (selectedDistrict && !item.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())) {
      return false;
    }
    if (!q) return true;
    return [item.title, item.subtitle, item.period, item.category, item.summary, ...item.highlights, ...item.districts]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const pioneers = AP_PIONEERS.filter((p) => {
    if (tab !== 'all' && tab !== 'pioneers') return false;
    if (selectedDistrict && p.district.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
    if (!q) return true;
    return [p.name, p.domain, p.district, p.contribution].join(' ').toLowerCase().includes(q);
  });

  const foodTrail = AP_FOOD_CRAFT_TRAIL.filter((f) => {
    if (tab !== 'all' && tab !== 'food') return false;
    if (selectedDistrict && f.district.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
    if (!q) return true;
    return [f.name, f.kind, f.district, f.origin, f.note].join(' ').toLowerCase().includes(q);
  });

  const cultural = CULTURAL_HERITAGE_DICTIONARY.filter((item) => {
    if (tab !== 'all' && tab !== 'culture') return false;
    if (selectedDistrict && !item.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())) {
      return false;
    }
    if (!q) return true;
    return [item.name, item.kind, item.origin, item.description].join(' ').toLowerCase().includes(q);
  });

  const districts = DISTRICT_DOSSIERS.filter((d) => {
    if (tab !== 'all' && tab !== 'districts') return false;
    if (selectedDistrict && d.name.toLowerCase() !== selectedDistrict.toLowerCase()) return false;
    if (!q) return true;
    return [d.name, d.hq, d.region, d.tagline, d.history, d.present, d.future, ...d.signatureTags, ...d.topTourism]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const activeMilestone = TIMELINE_MILESTONES[milestoneIdx];
  const milestoneEntry = ENCYCLOPEDIA_ENTRIES.find((e) => e.id === activeMilestone.entryId);

  return (
    <main className="ap-portal">
      <section className="ap-hero-card" style={{ marginBottom: 24 }}>
        <span className="ap-eyebrow">
          {language === 'te' ? 'ఆంధ్రప్రదేశ్ సంపూర్ణ విజ్ఞాన సర్వస్వం' : 'ANDHRA PRADESH COMPLETE DICTIONARY'}
        </span>
        <h1>
          {language === 'te' ? 'ఆంధ్రప్రదేశ్ ' : 'Encyclopedia of '}
          <em>{selectedDistrict ? districtLabel(selectedDistrict) : 'Andhra Pradesh'}</em>
        </h1>
        <p className="ap-hero-lead">
          From Satavahana Dharanikota and the 1953 linguistic statehood movement to present economic corridors, 28
          districts, GI-tagged culture, and Swarna Andhra @ 2047.
        </p>

        <div className="ap-hero-prompt" style={{ maxWidth: 680 }}>
          <input
            aria-label="Search AP encyclopedia"
            placeholder="Search dynasties, districts, Quantum Valley, Kuchipudi, Polavaram, GI tags..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" onClick={() => setQuery('')}>
              Clear
            </button>
          )}
        </div>

        <div className="ap-tabs" style={{ marginBottom: 0 }}>
          {(
            [
              ['all', 'All Entries'],
              ['history', 'History (230 BCE–2024)'],
              ['present', 'Present AP'],
              ['future', 'Future AP & 2047'],
              ['pioneers', 'AP Pioneers & Icons'],
              ['food', 'Food & GI Craft Trail'],
              ['culture', 'Culture & Heritage'],
              ['districts', 'All 28 Districts'],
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
          <AudioBriefButton
            label="Listen Overview"
            text={milestoneEntry ? `${milestoneEntry.title}. ${milestoneEntry.summary}` : 'Welcome to the Andhra Pradesh Encyclopedia covering Satavahanas to Swarna Andhra 2047.'}
          />
          {selectedDistrict && (
            <button type="button" className="ap-tab-btn" onClick={() => setSelectedDistrict('')}>
              Clear {selectedDistrict} ✕
            </button>
          )}
        </div>
      </section>

      {/* Interactive Historical Timeline Scrubber (230 BCE -> 2047) */}
      <section className="ap-sat-banner" style={{ marginBottom: 24 }} aria-label="Interactive Andhra Pradesh Timeline">
        <div className="ap-sat-grid-bg" aria-hidden="true" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
              INTERACTIVE TIMELINE SCRUBBER · 230 BCE → 2047
            </span>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="ap-chip-btn"
                onClick={() => setStoryPlaying((p) => !p)}
                style={{
                  background: storyPlaying ? 'rgba(20, 184, 166, 0.25)' : 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  borderColor: 'rgba(94,234,212,0.45)',
                }}
              >
                {storyPlaying ? '⏸ Pause AP Story' : '▶ Play AP Story'}
              </button>
              <span style={{ fontFamily: 'var(--ap-font-mono)', fontSize: 12, color: '#7dd3fc' }}>
                {activeMilestone.year} · {activeMilestone.era.toUpperCase()}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBlock: 14 }}>
            {TIMELINE_MILESTONES.map((m, i) => (
              <button
                key={m.year}
                type="button"
                onClick={() => setMilestoneIdx(i)}
                style={{
                  flex: '1 0 auto',
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: i === milestoneIdx ? '1px solid #2dd4bf' : '1px solid rgba(255,255,255,0.16)',
                  background: i === milestoneIdx ? 'rgba(45, 212, 191, 0.22)' : 'rgba(255,255,255,0.05)',
                  color: '#fff',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ display: 'block', fontSize: 13, color: '#5eead4', fontFamily: 'var(--ap-font-mono)' }}>
                  {m.year}
                </strong>
                <small style={{ fontSize: 11.5, color: '#e2e8f0' }}>{m.label}</small>
              </button>
            ))}
          </div>

          {milestoneEntry && (
            <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: 16, border: '1px solid rgba(255,255,255,0.12)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, alignItems: 'center' }}>
              <div style={{ position: 'relative', height: 170, borderRadius: 12, overflow: 'hidden' }}>
                <APSmartImage src={milestoneEntry.image} alt={milestoneEntry.title} district={milestoneEntry.districts[0]} />
              </div>
              <div>
                <strong style={{ fontSize: 18, display: 'block', marginBottom: 6 }}>{milestoneEntry.title}</strong>
                <p style={{ margin: '0 0 10px', fontSize: 13.5, color: '#cbd5e1', lineHeight: 1.55 }}>{milestoneEntry.summary}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <small style={{ color: '#7dd3fc' }}>Key Districts: {milestoneEntry.districts.join(', ')}</small>
                  <AudioBriefButton label="Narrate Era" text={`${activeMilestone.year}: ${milestoneEntry.title}. ${milestoneEntry.summary}`} />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* State Symbols */}
      <section className="ap-kpi-strip" aria-label="Andhra Pradesh State Profile">
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">State Capital &amp; Hubs</div>
          <div className="ap-kpi-value" style={{ fontSize: 18 }}>
            Amaravati · Vizag · Tirupati
          </div>
          <div className="ap-kpi-sub">{AP_STATE_SNAPSHOT.vision2047.title} Growth Engines</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">Geography</div>
          <div className="ap-kpi-value" style={{ fontSize: 18 }}>
            {AP_STATE_SNAPSHOT.coastlineKm} km Coast · {AP_STATE_SNAPSHOT.districtsCount} Districts
          </div>
          <div className="ap-kpi-sub">Godavari, Krishna &amp; Pennar River Basins</div>
        </div>
        <div className="ap-kpi-card">
          <div className="ap-kpi-label">State Symbols</div>
          <div className="ap-kpi-value" style={{ fontSize: 16 }}>
            {AP_STATE_SNAPSHOT.stateSymbols.dance} · {AP_STATE_SNAPSHOT.stateSymbols.animal}
          </div>
          <div className="ap-kpi-sub">
            Tree: {AP_STATE_SNAPSHOT.stateSymbols.tree} · Flower: {AP_STATE_SNAPSHOT.stateSymbols.flower}
          </div>
        </div>
        <div className="ap-kpi-card highlight">
          <div className="ap-kpi-label">2047 Economic Target</div>
          <div className="ap-kpi-value" style={{ fontSize: 18 }}>
            {AP_STATE_SNAPSHOT.vision2047.targetEconomy}
          </div>
          <div className="ap-kpi-sub">{AP_STATE_SNAPSHOT.vision2047.model}</div>
        </div>
      </section>

      {/* Era Entries */}
      {entries.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">CHRONICLE &amp; ROADMAP</span>
              <h2>History, Present &amp; Future Chapters</h2>
            </div>
            <Link href="/ai-agents" className="ap-link-more">
              Ask Historian &amp; Future AI Agents ↗
            </Link>
          </div>
          <div className="ap-grid-3">
            {entries.map((entry) => (
              <article className="ap-card" key={entry.id}>
                <div className="ap-card-media">
                  <APSmartImage src={entry.image} alt={entry.title} district={entry.districts[0]} />
                  <span className="ap-card-badge">
                    {entry.era.toUpperCase()} · {entry.period}
                  </span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">{entry.category}</span>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>
                  <ul className="ap-card-list">
                    {entry.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <div className="ap-card-foot">
                    <span>{entry.districts.join(', ')}</span>
                    {entry.sourceUrl && (
                      <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer">
                        {entry.sourceLabel || 'Source'} ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Future AP Projects Matrix */}
      {(tab === 'all' || tab === 'future') && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">2025–2047 TRANSFORMATION</span>
              <h2>Flagship Future Projects Matrix</h2>
            </div>
            <Link href="/future-ap" className="ap-link-more">
              Live Future AP Feed ↗
            </Link>
          </div>
          <div className="ap-grid-2">
            {FUTURE_AP_PROJECTS.filter(
              (p) =>
                (!selectedDistrict || p.districts.some((d) => d.toLowerCase() === selectedDistrict.toLowerCase())) &&
                (!q || [p.title, p.hub, p.sector, p.summary, ...p.districts].join(' ').toLowerCase().includes(q))
            ).map((proj) => (
              <article className="ap-card" key={proj.id} style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                  <span className="ap-card-meta">
                    {proj.hub} · {proj.sector}
                  </span>
                  <span className="ap-nav-pill" style={{ background: '#0f172a', color: '#5eead4' }}>
                    {proj.stage}
                  </span>
                </div>
                <h3 style={{ margin: '8px 0', fontSize: 19 }}>{proj.title}</h3>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>{proj.summary}</p>
                <ul className="ap-card-list" style={{ marginTop: 10 }}>
                  {proj.keyFacts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="ap-card-foot" style={{ marginTop: 14 }}>
                  <strong>{proj.investmentLabel}</strong>
                  <a href={proj.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {proj.sourceName} ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Culture & GI Tags */}
      {cultural.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">HERITAGE, CRAFTS &amp; GI TAGS</span>
              <h2>Culture, Handlooms &amp; Andhra Gastronomy</h2>
            </div>
          </div>
          <div className="ap-grid-3">
            {cultural.map((c) => (
              <article className="ap-card" key={c.id}>
                <div className="ap-card-media">
                  <APSmartImage src={c.image} alt={c.name} district={c.districts[0]} />
                  <span className="ap-card-badge">{c.kind}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">{c.origin}</span>
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* AP Pioneers & Icons */}
      {pioneers.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">MAKERS OF ANDHRA PRADESH</span>
              <h2>AP Pioneers, Freedom Fighters &amp; Scientists</h2>
            </div>
          </div>
          <div className="ap-grid-3">
            {pioneers.map((p) => (
              <article className="ap-card" key={p.id} style={{ padding: 20 }}>
                <span className="ap-card-meta">
                  {p.domain} · {p.era}
                </span>
                <h3 style={{ margin: '6px 0' }}>{p.name}</h3>
                <p style={{ fontSize: 13 }}>{p.contribution}</p>
                <div className="ap-card-foot">
                  <span>{p.district}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Food & GI Craft Trail */}
      {foodTrail.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">CULINARY &amp; HANDLOOM HERITAGE</span>
              <h2>Andhra Food &amp; GI Craft Trail</h2>
            </div>
          </div>
          <div className="ap-grid-4">
            {foodTrail.map((f) => (
              <article className="ap-card" key={f.id} style={{ padding: 18 }}>
                <span className="ap-card-meta">
                  {f.kind} · {f.origin}
                </span>
                <h3 style={{ margin: '6px 0', fontSize: 16 }}>{f.name}</h3>
                <p style={{ fontSize: 12.5 }}>{f.note}</p>
                <div className="ap-card-foot">
                  <span>{f.district}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 28 Districts Complete Dictionary */}
      {districts.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">ADMINISTRATIVE COMPENDIUM</span>
              <h2>All {districts.length} Matching Districts</h2>
              <p>Includes newly created Markapuram &amp; Polavaram districts and Madanapalle HQ for Annamayya.</p>
            </div>
            <Link href="/ap-map" className="ap-link-more">
              Open Real Satellite Map ↗
            </Link>
          </div>
          <div className="ap-grid-2">
            {districts.map((d) => (
              <article className="ap-card" key={d.name} style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <span className="ap-card-meta">
                    {d.region} · HQ: {d.hq}
                  </span>
                  {d.formedNote && (
                    <span className="ap-nav-pill" style={{ background: '#fef3c7', color: '#92400e' }}>
                      New / Reconfigured
                    </span>
                  )}
                </div>
                <h3 style={{ margin: '6px 0 4px', fontSize: 19 }}>{districtLabel(d.name)}</h3>
                <p style={{ margin: '0 0 10px', fontSize: 12.5, fontWeight: 700, color: '#0f766e' }}>{d.tagline}</p>
                {d.formedNote && <p style={{ fontSize: 12, color: '#92400e', margin: '0 0 8px' }}>{d.formedNote}</p>}
                <div style={{ display: 'grid', gap: 6, fontSize: 12.5, lineHeight: 1.55 }}>
                  <div>
                    <strong>History:</strong> {d.history}
                  </div>
                  <div>
                    <strong>Present:</strong> {d.present}
                  </div>
                  <div>
                    <strong>Future:</strong> {d.future}
                  </div>
                  <div>
                    <strong>Tourism:</strong> {d.topTourism.join(' · ')}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="ap-section" style={{ marginTop: 24 }}>
        <LivePhotoGallery
          district={selectedDistrict}
          topic={
            tab === 'culture' || tab === 'food'
              ? 'Lepakshi Kondapalli Kalamkari temple craft'
              : tab === 'history'
                ? 'Amaravati stupa Satavahana Vijayanagara temple'
                : tab === 'future'
                  ? 'Visakhapatnam Amaravati port skyline'
                  : 'Andhra Pradesh temple heritage stupa'
          }
          limit={6}
          compact
          title={`Live Encyclopedia Imagery${selectedDistrict ? ` · ${selectedDistrict}` : ''}`}
        />
      </section>
    </main>
  );
}
