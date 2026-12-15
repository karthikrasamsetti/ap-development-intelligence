'use client';

import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import { getPresetKeyForMedia, isAiGeneratedMedia } from '../lib/apMedia';
import { safeExternal } from '../lib/liveFeed';

type PresetRecord = {
  url: string;
  page: string;
  license: string;
  artist: string;
  source?: string;
};

let presetCachePromise: Promise<Record<string, PresetRecord | null>> | null = null;
const districtCache = new Map<string, Promise<PresetRecord | null>>();

function loadPresets(): Promise<Record<string, PresetRecord | null>> {
  if (!presetCachePromise) {
    presetCachePromise = fetch('/api/ap-photos?batch=presets')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d?.images && typeof d.images === 'object' ? d.images : {}))
      .catch(() => ({}));
  }
  return presetCachePromise;
}

function loadDistrictLead(district: string): Promise<PresetRecord | null> {
  const key = district.trim().toLowerCase();
  if (!key) return Promise.resolve(null);
  const existing = districtCache.get(key);
  if (existing) return existing;
  const req = fetch(`/api/ap-photos?district=${encodeURIComponent(district)}&limit=2`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const first = Array.isArray(d?.photos)
        ? d.photos.find((p: { source?: string }) => p.source !== 'APDI Local Visual')
        : null;
      if (!first) return null;
      return {
        url: first.url,
        page: first.pageUrl,
        license: first.license,
        artist: first.artist,
        source: first.source,
      };
    })
    .catch(() => null);
  districtCache.set(key, req);
  return req;
}

type Props = {
  src: string;
  alt: string;
  district?: string;
  presetKey?: string;
  caption?: string;
  aiConcept?: boolean;
  hideBadge?: boolean;
  style?: CSSProperties;
  className?: string;
};

/**
 * Unobstructed Real-First Smart Image Renderer:
 * 1) Keeps photographs 100% crisp and clear with zero heavy overlays.
 * 2) Places a single compact (i) button (or i·AI pill if AI-generated fallback/concept)
 *    in the top-right corner so users can inspect attribution, license & source on click.
 */
export default function APSmartImage({
  src,
  alt,
  district,
  presetKey,
  caption,
  aiConcept = false,
  hideBadge = false,
  style,
  className,
}: Props) {
  const [realPhoto, setRealPhoto] = useState<PresetRecord | null>(null);
  const [failedUrl, setFailedUrl] = useState('');
  const [infoOpen, setInfoOpen] = useState(false);

  const resolvedPreset = presetKey || getPresetKeyForMedia(src);

  useEffect(() => {
    if (aiConcept) return;
    let cancelled = false;

    async function resolveReal() {
      if (district) {
        const dPhoto = await loadDistrictLead(district);
        if (!cancelled && dPhoto?.url) {
          setRealPhoto(dPhoto);
          return;
        }
      }
      if (resolvedPreset) {
        const presets = await loadPresets();
        const hit = presets[resolvedPreset];
        if (!cancelled && hit?.url) {
          setRealPhoto(hit);
        }
      }
    }

    resolveReal();
    return () => {
      cancelled = true;
    };
  }, [district, resolvedPreset, aiConcept]);

  const errored = Boolean(realPhoto?.url && failedUrl === realPhoto.url);
  const effectiveSrc = !aiConcept && !errored && realPhoto?.url ? realPhoto.url : src;
  const showingAi = aiConcept || isAiGeneratedMedia(effectiveSrc);
  const sourceLink = safeExternal(realPhoto?.page || null);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={effectiveSrc}
        alt={alt}
        loading="lazy"
        className={className}
        onError={() => {
          if (realPhoto?.url && failedUrl !== realPhoto.url) setFailedUrl(realPhoto.url);
        }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          ...style,
        }}
      />

      {!hideBadge && (
        <div
          style={{ position: 'absolute', top: 8, right: 8, zIndex: 5 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <button
            type="button"
            aria-label={`Image details: ${alt}`}
            aria-expanded={infoOpen}
            title={showingAi ? 'AI Visual — click for info' : 'Real Photograph — click for source & license'}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setInfoOpen((v) => !v);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              height: 24,
              minWidth: 24,
              padding: showingAi ? '0 7px' : 0,
              borderRadius: 999,
              border: showingAi ? '1px solid rgba(196, 181, 253, 0.7)' : '1px solid rgba(255, 255, 255, 0.45)',
              background: showingAi ? 'rgba(91, 33, 182, 0.85)' : 'rgba(4, 17, 29, 0.65)',
              color: '#fff',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
              backdropFilter: 'blur(6px)',
            }}
          >
            <span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>i</span>
            {showingAi && <span style={{ fontSize: 9.5, letterSpacing: '0.04em' }}>AI</span>}
          </button>

          {infoOpen && (
            <div
              role="dialog"
              aria-label="Image source metadata"
              style={{
                position: 'absolute',
                top: 30,
                right: 0,
                width: 235,
                padding: '10px 12px',
                borderRadius: 12,
                background: 'rgba(5, 13, 21, 0.94)',
                border: '1px solid rgba(94, 234, 212, 0.35)',
                color: '#f8fafc',
                fontSize: 11.5,
                lineHeight: 1.45,
                boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
                zIndex: 20,
              }}
            >
              <div style={{ fontWeight: 800, color: showingAi ? '#c4b5fd' : '#5eead4', marginBottom: 4 }}>
                {showingAi ? '✦ AI-Generated Visual' : `📷 Real Photo · ${realPhoto?.source || 'Commons'}`}
              </div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{caption || alt}</div>
              {!showingAi && realPhoto && (
                <>
                  <div style={{ color: '#cbd5e1', fontSize: 11 }}>
                    Credit: {realPhoto.artist} ({realPhoto.license})
                  </div>
                  {sourceLink && (
                    <a
                      href={sourceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-block', marginTop: 6, color: '#5eead4', fontWeight: 700 }}
                    >
                      Open Source Page ↗
                    </a>
                  )}
                </>
              )}
              {showingAi && (
                <div style={{ color: '#cbd5e1', fontSize: 11 }}>
                  Conceptual APDI illustration / offline visual fallback.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
