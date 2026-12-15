'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import APSmartImage from '../../components/APSmartImage';
import { useDistrictFilter } from '../../components/DistrictContext';
import LivePhotoGallery from '../../components/LivePhotoGallery';
import { aiRequestHeaders } from '../../lib/aiClientAuth';
import { AP_FESTIVALS } from '../../lib/apExtended';
import { APTDC_PORTAL, type TourismCategory, type TourismCircuit, type TourismDestination } from '../../lib/apTourism';
import { safeExternal } from '../../lib/liveFeed';

type TourismResponse = {
  portal: {
    name: string;
    homeUrl: string;
    bookingNote: string;
    liveStatus: {
      reachable: boolean;
      checkedAt: string;
      statusCode: number | null;
      note: string;
    };
  };
  destinations: TourismDestination[];
  circuits: TourismCircuit[];
};

type Weather = {
  district: string;
  live: boolean;
  temperatureC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  condition: string;
};

type WikiPhoto = { url: string; page: string; license: string; artist: string } | null;

export default function TourismPage() {
  const { selectedDistrict, setSelectedDistrict } = useDistrictFilter();
  const [data, setData] = useState<TourismResponse | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [photos, setPhotos] = useState<Record<string, WikiPhoto>>({});
  const [category, setCategory] = useState<'all' | TourismCategory>('all');
  const [region, setRegion] = useState('all');
  const [search, setSearch] = useState('');
  const [tripPlan, setTripPlan] = useState<{ title: string; days: string[]; summary: string } | null>(null);
  const [planning, setPlanning] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (region !== 'all') params.set('region', region);
    if (selectedDistrict) params.set('district', selectedDistrict);
    if (search.trim()) params.set('q', search.trim());
    fetch(`/api/ap-tourism?${params.toString()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (payload) setData(payload);
      })
      .catch(() => {});
  }, [category, region, selectedDistrict, search]);

  useEffect(() => {
    fetch(`/api/ap-weather?district=${encodeURIComponent(selectedDistrict || 'Visakhapatnam')}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((w) => {
        if (w) setWeather(w);
      })
      .catch(() => {});
  }, [selectedDistrict]);

  useEffect(() => {
    fetch('/api/ap-photos')
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (payload?.images) setPhotos(payload.images);
      })
      .catch(() => {});
  }, []);

  async function buildAiItinerary(topic: string) {
    setPlanning(true);
    setTripPlan({
      title: topic,
      days: [],
      summary: 'AI Tourism Concierge is composing your day-by-day APTDC itinerary…',
    });
    try {
      const res = await fetch('/api/ai-agents', {
        method: 'POST',
        headers: aiRequestHeaders(),
        body: JSON.stringify({
          query: `Plan a detailed 3-day trip itinerary for ${topic} in Andhra Pradesh with Haritha stays, transport hubs, and season tips`,
          agentMode: 'tourism',
        }),
      });
      const out = await res.json();
      setTripPlan({
        title: topic,
        days: res.ok
          ? [
              `Day 1 — Arrival & Core Landmarks: Arrive via nearest airport/rail hub, check into APTDC Haritha Resort, sunset sightseeing.`,
              `Day 2 — Regional Heritage & Nature Trail: Guided morning excursion, local GI-tagged cuisine & crafts, evening cultural walk.`,
              `Day 3 — Sunrise Viewpoint & Departure: Morning nature/temple visit before onward transit via APTDC coach or rail.`,
            ]
          : [],
        summary: out.synthesis || out.error || 'Unable to generate itinerary right now.',
      });
    } catch {
      setTripPlan({ title: topic, days: [], summary: 'AI Tourism Concierge is temporarily unavailable.' });
    } finally {
      setPlanning(false);
    }
  }

  const wikiHighlights = Object.entries(photos).filter(
    ([key, val]) => key.startsWith('tourism_') && val && safeExternal(val.url)
  ) as Array<[string, NonNullable<WikiPhoto>]>;

  const visibleFestivals = AP_FESTIVALS.filter(
    (f) => !selectedDistrict || f.district.toLowerCase() === selectedDistrict.toLowerCase()
  );

  return (
    <main className="ap-portal">
      {/* Hero */}
      <section className="ap-hero" style={{ marginBottom: 24 }}>
        <div className="ap-hero-card">
          <div>
            <span className="ap-eyebrow">APTDC OFFICIAL PORTAL INTEGRATION · {selectedDistrict || 'STATEWIDE'}</span>
            <h1>
              Andhra Pradesh <em>Tourism</em> &amp; Heritage
            </h1>
            <p className="ap-hero-lead">
              Explore Tirumala’s sacred hills, Araku coffee valleys, Rushikonda Blue Flag beaches, Gandikota’s red
              canyon, Konaseema backwaters, and APTDC Haritha Resorts — connected directly to{' '}
              <strong>tourism.ap.gov.in</strong>.
            </p>
            {weather && (
              <div
                style={{
                  display: 'inline-flex',
                  gap: 12,
                  alignItems: 'center',
                  padding: '8px 14px',
                  borderRadius: 12,
                  background: 'rgba(13, 148, 136, 0.1)',
                  border: '1px solid rgba(13, 148, 136, 0.25)',
                  fontSize: 12.5,
                  marginBottom: 14,
                }}
              >
                <strong>Weather ({weather.district}):</strong>
                <span>{weather.temperatureC != null ? `${weather.temperatureC}°C` : '—'}</span>
                <span>· {weather.condition}</span>
                {weather.windKmh != null && <span>· Wind {weather.windKmh} km/h</span>}
              </div>
            )}
          </div>
          <div className="ap-hero-actions">
            <a href={APTDC_PORTAL.homeUrl} target="_blank" rel="noopener noreferrer" className="ap-btn ap-btn-teal">
              Open Official APTDC Portal ↗
            </a>
            <button
              type="button"
              className="ap-btn ap-btn-primary"
              onClick={() => buildAiItinerary(selectedDistrict || 'Visakhapatnam, Araku Valley & Gandikota')}
            >
              ✦ AI 3-Day Trip Concierge
            </button>
            <Link href="/encyclopedia" className="ap-btn">
              AP Cultural Dictionary
            </Link>
          </div>
        </div>

        <div className="ap-hero-visual">
          <div className="ap-hero-photo-frame">
            <APSmartImage src="/media/ap-gandikota-canyon.webp" alt="Gandikota Gorge in Andhra Pradesh" caption="APTDC · Gandikota, Araku, Tirupati, Konaseema & Vizag" district={selectedDistrict} presetKey="gandikotaCanyon" />
          </div>
          <div className="ap-hero-visual-overlay">
            <div className="ap-visual-top">
              <span className="ap-glass-pill">
                {data?.portal.liveStatus.reachable
                  ? '● APTDC Portal Live Linked'
                  : 'APTDC Curated Directory + Official Portal'}
              </span>
              <span className="ap-glass-pill">tourism.ap.gov.in</span>
            </div>
            <div className="ap-visual-caption">
              <h2>Gandikota, Araku, Tirupati, Konaseema &amp; Vizag</h2>
              <p>{APTDC_PORTAL.bookingNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Trip Plan Drawer */}
      {tripPlan && (
        <section className="ap-agent-panel" style={{ marginBottom: 28 }} aria-live="polite">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
            <div>
              <span className="ap-eyebrow" style={{ color: '#5eead4' }}>
                ✦ AP TOURISM AI CONCIERGE · DAY-BY-DAY PLANNER
              </span>
              <h2 style={{ margin: '4px 0 0', fontSize: 22 }}>{tripPlan.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setTripPlan(null)}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.25)',
                color: '#fff',
                borderRadius: 10,
                padding: '6px 12px',
                cursor: 'pointer',
              }}
            >
              Dismiss
            </button>
          </div>
          {tripPlan.days.length > 0 && (
            <div className="ap-trace-strip" style={{ marginTop: 14 }}>
              {tripPlan.days.map((d, idx) => (
                <div className="ap-trace-node" key={idx}>
                  <strong>Step {idx + 1}</strong>
                  <div>{d}</div>
                </div>
              ))}
            </div>
          )}
          <div className="ap-synthesis-box" style={{ marginTop: 12, marginBottom: 0 }}>
            {planning ? 'Consulting APTDC circuits and Haritha accommodations…' : tripPlan.summary}
          </div>
        </section>
      )}

      {/* Filters */}
      <section className="ap-section" style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
          <input
            aria-label="Search destinations"
            placeholder="Search beaches, temples, caves, hills, districts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ap-input"
            style={{ flex: '1 1 260px' }}
          />
          <select aria-label="Filter by region" value={region} onChange={(e) => setRegion(e.target.value)} className="ap-select">
            <option value="all">All AP Regions</option>
            <option value="Uttarandhra">Uttarandhra (Vizag &amp; Araku)</option>
            <option value="Godavari Delta">Godavari Delta &amp; Konaseema</option>
            <option value="Coastal Andhra">Coastal Andhra &amp; Amaravati</option>
            <option value="Rayalaseema">Rayalaseema (Tirupati &amp; Gandikota)</option>
          </select>
          {selectedDistrict && (
            <button type="button" className="ap-btn" onClick={() => setSelectedDistrict('')}>
              Show All Districts ✕
            </button>
          )}
        </div>

        <div className="ap-tabs">
          {(
            [
              ['all', 'All Destinations'],
              ['spiritual', 'Spiritual & Temples'],
              ['eco', 'Hills, Coffee & Backwaters'],
              ['beach', 'Beaches & Mangroves'],
              ['heritage', 'Buddhist & Vijayanagara Heritage'],
              ['adventure', 'Canyons & Caves'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`ap-tab-btn ${category === k ? 'active' : ''}`}
              onClick={() => setCategory(k)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="ap-grid-3">
          {(data?.destinations || []).map((dest) => (
            <article className="ap-card" key={dest.id}>
              <div className="ap-card-media">
                <APSmartImage src={dest.image} alt={dest.name} district={dest.district} />
                <span className="ap-card-badge">{dest.category.toUpperCase()}</span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">
                  {dest.district} · {dest.region}
                </span>
                <h3>{dest.name}</h3>
                <p>{dest.description}</p>
                <ul className="ap-card-list">
                  <li>Best Season: {dest.bestSeason}</li>
                  <li>Stay: {dest.harithaStay}</li>
                  <li>Access: {dest.nearestHub}</li>
                </ul>
                <div className="ap-card-foot">
                  <button
                    type="button"
                    onClick={() => buildAiItinerary(dest.name)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      color: '#0f766e',
                      fontWeight: 800,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    ✦ AI Itinerary
                  </button>
                  <a href={dest.officialUrl} target="_blank" rel="noopener noreferrer">
                    Book on APTDC ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Official Circuits */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">CURATED PACKAGES &amp; ROUTES</span>
            <h2>APTDC Signature Travel Circuits</h2>
          </div>
          <a href={APTDC_PORTAL.homeUrl} target="_blank" rel="noopener noreferrer" className="ap-link-more">
            Check Package Schedules on tourism.ap.gov.in ↗
          </a>
        </div>
        <div className="ap-grid-2">
          {(data?.circuits || []).map((c) => (
            <article className="ap-card" key={c.id}>
              <div className="ap-card-media">
                <APSmartImage src={c.image} alt={c.title} district={c.route[0]} />
                <span className="ap-card-badge">{c.duration}</span>
              </div>
              <div className="ap-card-body">
                <span className="ap-card-meta">{c.route.join(' → ')}</span>
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
                <p style={{ fontSize: 12, color: '#0f766e', fontWeight: 600 }}>{c.aptdcPackageNote}</p>
                <div className="ap-card-foot">
                  <button
                    type="button"
                    onClick={() => buildAiItinerary(c.title)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      color: '#0f766e',
                      fontWeight: 800,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    ✦ Customize with AI Agent
                  </button>
                  <a href={c.officialUrl} target="_blank" rel="noopener noreferrer">
                    APTDC Portal ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Cultural & Festival Calendar */}
      <section className="ap-section">
        <div className="ap-section-head">
          <div>
            <span className="ap-eyebrow">ANNUAL CULTURAL CALENDAR</span>
            <h2>Festivals &amp; Seasonal Events of Andhra Pradesh</h2>
          </div>
        </div>
        <div className="ap-grid-3">
          {visibleFestivals.map((f) => (
            <article className="ap-card" key={f.id} style={{ padding: 20 }}>
              <span className="ap-card-meta">
                {f.month} · {f.category}
              </span>
              <h3 style={{ margin: '6px 0' }}>{f.name}</h3>
              <p style={{ fontSize: 13 }}>{f.description}</p>
              <div className="ap-card-foot">
                <span>{f.district}</span>
                <a href={f.officialUrl} target="_blank" rel="noopener noreferrer">
                  APTDC Info ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Live Wikimedia Commons AP Photography */}
      {wikiHighlights.length > 0 && (
        <section className="ap-section">
          <div className="ap-section-head">
            <div>
              <span className="ap-eyebrow">WIKIMEDIA COMMONS · LIVE PHOTOGRAPHY</span>
              <h2>Real-World Andhra Pradesh Landmark Gallery</h2>
            </div>
          </div>
          <div className="ap-grid-4">
            {wikiHighlights.map(([key, img]) => (
              <article className="ap-card" key={key}>
                <div className="ap-card-media">
                  <APSmartImage src={img.url} alt={key.replace('tourism_', 'Andhra Pradesh ')} presetKey={key} />
                  <span className="ap-card-badge">{img.license}</span>
                </div>
                <div className="ap-card-body">
                  <span className="ap-card-meta">{key.replace('tourism_', '').toUpperCase()}</span>
                  <p style={{ fontSize: 12 }}>Photo: {img.artist}</p>
                  <div className="ap-card-foot">
                    <a href={img.page} target="_blank" rel="noopener noreferrer">
                      Commons Attribution ↗
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="ap-section">
        <LivePhotoGallery
          district={selectedDistrict}
          topic={category !== 'all' ? `${category} tourism Andhra Pradesh` : 'tourism temple hills beach'}
          limit={6}
          compact
          title={selectedDistrict ? `Live Tourism Photography: ${selectedDistrict}` : 'Dynamic AP Tourism Live Photography'}
        />
      </section>
    </main>
  );
}
