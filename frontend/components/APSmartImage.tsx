'use client';

import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import { getPresetKeyForMedia, isAiGeneratedMedia } from '../lib/apMedia';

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
  aiConcept?: boolean;
  hideBadge?: boolean;
  style?: CSSProperties;
  className?: string;
};

/**
 * Real-First Smart Image Renderer:
 * 1) Automatically upgrades district or preset banners to live Wikimedia Commons / Wikipedia CC photos.
 * 2) Explicitly labels any generated /media/*.webp fallback or conceptual visual with an "AI Visual" pill.
 */
export default function APSmartImage({
  src,
  alt,
  district,
  presetKey,
  aiConcept = false,
  hideBadge = false,
  style,
  className,
}: Props) {
  const [realPhoto, setRealPhoto] = useState<PresetRecord | null>(null);
  const [failedUrl, setFailedUrl] = useState('');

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
        <span
          title={
            showingAi
              ? 'Illustrative AI-generated concept/fallback artwork'
              : `Real CC photograph · ${realPhoto?.source || 'Wikimedia Commons'} · ${realPhoto?.artist || ''}`
          }
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            zIndex: 3,
            padding: '3px 8px',
            borderRadius: 999,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: '0.03em',
            background: showingAi ? 'rgba(109, 40, 217, 0.88)' : 'rgba(4, 17, 29, 0.78)',
            color: showingAi ? '#f5f3ff' : '#5eead4',
            border: showingAi ? '1px solid rgba(196, 181, 253, 0.45)' : '1px solid rgba(94, 234, 212, 0.35)',
            backdropFilter: 'blur(6px)',
            pointerEvents: 'none',
          }}
        >
          {showingAi ? '✦ AI Visual' : `📷 Real · ${realPhoto?.source || 'Commons'}`}
        </span>
      )}
    </>
  );
}
