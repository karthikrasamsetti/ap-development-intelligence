'use client';

import { useEffect, useState } from 'react';
import { getDistrictMedia, isAiGeneratedMedia, type LivePhotoItem } from '../lib/apMedia';
import { safeExternal } from '../lib/liveFeed';
import { useDistrictFilter } from './DistrictContext';
import SourceBadge from './SourceBadge';

type Props = {
  district?: string;
  topic?: string;
  title?: string;
  eyebrow?: string;
  limit?: number;
  compact?: boolean;
};

export default function LivePhotoGallery({
  district = '',
  topic = '',
  title,
  eyebrow = 'LIVE MULTI-SOURCE MEDIA · WIKIMEDIA COMMONS · WIKIPEDIA · OPENVERSE',
  limit = 6,
  compact = false,
}: Props) {
  const { selectedDistrict, toggleWatchlist, isWatched } = useDistrictFilter();
  const activeDistrict = district || selectedDistrict || '';
  const [photos, setPhotos] = useState<LivePhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [queryUsed, setQueryUsed] = useState('');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [infoId, setInfoId] = useState<string | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (activeDistrict) params.set('district', activeDistrict);
    if (topic) params.set('topic', topic);
    params.set('limit', String(limit));

    fetch(`/api/ap-photos?${params.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (controller.signal.aborted) return;
        setPhotos(Array.isArray(data?.photos) ? data.photos : []);
        setQueryUsed(String(data?.queryUsed || ''));
      })
      .catch(() => {
        if (!controller.signal.aborted) setPhotos([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [activeDistrict, topic, limit]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((idx) => (idx === null ? null : (idx + 1) % Math.max(1, photos.length)));
      if (e.key === 'ArrowLeft')
        setActiveIndex((idx) => (idx === null ? null : (idx - 1 + Math.max(1, photos.length)) % Math.max(1, photos.length)));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, photos.length]);

  const fallbackImg = getDistrictMedia(activeDistrict || 'Visakhapatnam');
  const activePhoto = activeIndex !== null ? photos[activeIndex] || null : null;

  return (
    <section className="ap-card" style={{ padding: compact ? 18 : 22 }}>
      <div className="ap-section-head" style={{ marginBottom: 14 }}>
        <div>
          <span className="ap-eyebrow">{eyebrow}</span>
          <h2 style={{ fontSize: compact ? 19 : 22, margin: '4px 0' }}>
            {title || `Live Photography: ${activeDistrict || topic || 'Andhra Pradesh'}`}
          </h2>
          {queryUsed && (
            <div style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>
              Search query: <code>{queryUsed}</code>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <SourceBadge tier="Live API" label="Wikimedia + Wikipedia + Openverse" href="/sources" />
        </div>
      </div>

      {loading && photos.length === 0 ? (
        <div className={compact ? 'ap-grid-3' : 'ap-grid-3'}>
          {Array.from({ length: Math.min(3, limit) }).map((_, i) => (
            <div
              key={i}
              style={{
                height: compact ? 150 : 190,
                borderRadius: 12,
                background: 'var(--ap-line)',
                opacity: 0.45,
              }}
            />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <p style={{ color: 'var(--ap-muted)', fontSize: 13 }}>No live CC-licensed photos returned for this query.</p>
      ) : (
        <div className={compact ? 'ap-grid-3' : 'ap-grid-3'}>
          {photos.map((photo, idx) => {
            const src = brokenIds[photo.id] ? fallbackImg : photo.url;
            const isAi = isAiGeneratedMedia(src) || photo.source === 'APDI Local Visual';
            const extUrl = safeExternal(photo.pageUrl);
            const pinId = `photo-${photo.id}`;
            const pinned = isWatched(pinId);
            return (
              <article
                key={photo.id}
                className="ap-card"
                style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Zoom ${photo.title}`}
                  style={{
                    border: 0,
                    padding: 0,
                    margin: 0,
                    cursor: 'zoom-in',
                    position: 'relative',
                    height: compact ? 155 : 195,
                    width: '100%',
                    overflow: 'hidden',
                    background: '#081829',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={photo.title}
                    loading="lazy"
                    onError={() => setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Photo info for ${photo.title}`}
                    title={isAi ? 'AI Visual — click for info' : `${photo.source} · ${photo.license}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setInfoId(infoId === photo.id ? null : photo.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        setInfoId(infoId === photo.id ? null : photo.id);
                      }
                    }}
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 4,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                      height: 24,
                      minWidth: 24,
                      padding: isAi ? '0 7px' : 0,
                      borderRadius: 999,
                      background: isAi ? 'rgba(91, 33, 182, 0.85)' : 'rgba(4, 17, 29, 0.65)',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 800,
                      border: isAi ? '1px solid rgba(196,181,253,0.65)' : '1px solid rgba(255,255,255,0.45)',
                      backdropFilter: 'blur(6px)',
                      cursor: 'pointer',
                    }}
                  >
                    <em style={{ fontFamily: 'Georgia, serif' }}>i</em>
                    {isAi && <span style={{ fontSize: 9.5 }}>AI</span>}
                  </span>
                </button>
                {infoId === photo.id && (
                  <div
                    style={{
                      padding: '8px 12px',
                      background: 'rgba(5, 13, 21, 0.94)',
                      color: '#e2edf5',
                      fontSize: 11.5,
                      borderBottom: '1px solid var(--ap-line)',
                    }}
                  >
                    <strong style={{ color: isAi ? '#c4b5fd' : '#5eead4' }}>
                      {isAi ? '✦ AI Visual' : `📷 ${photo.source}`} · {photo.license}
                    </strong>
                    <div>Artist: {photo.artist}</div>
                  </div>
                )}
                <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.35 }}>{photo.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ap-muted)' }}>Photo: {photo.artist}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                    {extUrl ? (
                      <a href={extUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, fontWeight: 700, color: 'var(--ap-teal-dark)' }}>
                        Source Credit ↗
                      </a>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--ap-muted)' }}>Local Visual</span>
                    )}
                    <button
                      type="button"
                      className="ap-chip-btn"
                      style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() =>
                        toggleWatchlist({
                          id: pinId,
                          kind: 'Tourism',
                          title: `${photo.title} (${photo.source})`,
                          href: extUrl || '/gallery',
                        })
                      }
                    >
                      {pinned ? '★ Pinned' : '☆ Pin'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setActiveIndex(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(2, 10, 20, 0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 920,
              width: '100%',
              background: 'var(--ap-surface)',
              borderRadius: 18,
              overflow: 'hidden',
              border: '1px solid var(--ap-line-strong)',
            }}
          >
            <div style={{ position: 'relative', maxHeight: '70vh', background: '#04111d', display: 'flex', justifyContent: 'center' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brokenIds[activePhoto.id] ? fallbackImg : activePhoto.url}
                alt={activePhoto.title}
                style={{ maxHeight: '70vh', width: 'auto', maxWidth: '100%', objectFit: 'contain' }}
              />
            </div>
            <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ fontSize: 16 }}>{activePhoto.title}</strong>
                <div style={{ fontSize: 12.5, color: 'var(--ap-muted)', marginTop: 4 }}>
                  {activePhoto.source} · {activePhoto.license} · Photographer: {activePhoto.artist}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="ap-chip-btn"
                  onClick={() => setActiveIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length))}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="ap-chip-btn"
                  onClick={() => setActiveIndex((i) => (i === null ? null : (i + 1) % photos.length))}
                >
                  Next →
                </button>
                {safeExternal(activePhoto.pageUrl) && (
                  <a href={safeExternal(activePhoto.pageUrl)!} target="_blank" rel="noopener noreferrer" className="ap-chip-btn primary">
                    Wikimedia/Source ↗
                  </a>
                )}
                <button type="button" className="ap-chip-btn" onClick={() => setActiveIndex(null)}>
                  Close ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
