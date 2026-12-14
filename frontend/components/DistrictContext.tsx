'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DISTRICT_TELUGU, TELUGU_LABELS } from '../lib/apExtended';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';

export type AppLanguage = 'en' | 'te';
export type AppTheme = 'light' | 'dark';

export interface WatchlistItem {
  id: string;
  kind: 'District' | 'Project' | 'Tourism' | 'Scheme';
  title: string;
  href: string;
}

type DistrictContextValue = {
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  allDistricts: string[];
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  t: (en: string, te?: string) => string;
  districtLabel: (name: string) => string;
  watchlist: WatchlistItem[];
  toggleWatchlist: (item: WatchlistItem) => void;
  isWatched: (id: string) => boolean;
};

const STORAGE_DISTRICT = 'apdi:selectedDistrict';
const STORAGE_LANG = 'apdi:language';
const STORAGE_THEME = 'apdi:theme';
const STORAGE_WATCH = 'apdi:watchlist';

const DistrictContext = createContext<DistrictContextValue>({
  selectedDistrict: '',
  setSelectedDistrict: () => {},
  allDistricts: DISTRICT_DOSSIERS.map((d) => d.name),
  language: 'en',
  setLanguage: () => {},
  theme: 'light',
  setTheme: () => {},
  t: (en) => en,
  districtLabel: (name) => name,
  watchlist: [],
  toggleWatchlist: () => {},
  isWatched: () => false,
});

export function DistrictProvider({ children }: { children: ReactNode }) {
  const [selectedDistrict, setSelectedState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      const fromUrl = new URLSearchParams(window.location.search).get('district');
      if (fromUrl && DISTRICT_DOSSIERS.some((d) => d.name.toLowerCase() === fromUrl.toLowerCase())) {
        return DISTRICT_DOSSIERS.find((d) => d.name.toLowerCase() === fromUrl.toLowerCase())?.name || '';
      }
      return window.localStorage.getItem(STORAGE_DISTRICT) || '';
    } catch {
      return '';
    }
  });

  const [language, setLanguageState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      return window.localStorage.getItem(STORAGE_LANG) === 'te' ? 'te' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      return window.localStorage.getItem(STORAGE_THEME) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_WATCH);
      return raw ? (JSON.parse(raw) as WatchlistItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function setSelectedDistrict(district: string) {
    setSelectedState(district);
    if (typeof window !== 'undefined') {
      try {
        if (district) window.localStorage.setItem(STORAGE_DISTRICT, district);
        else window.localStorage.removeItem(STORAGE_DISTRICT);
      } catch {}
    }
  }

  function setLanguage(lang: AppLanguage) {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_LANG, lang);
      } catch {}
    }
  }

  function setTheme(next: AppTheme) {
    setThemeState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_THEME, next);
      } catch {}
    }
  }

  function toggleWatchlist(item: WatchlistItem) {
    setWatchlist((prev) => {
      const exists = prev.some((w) => w.id === item.id);
      const next = exists ? prev.filter((w) => w.id !== item.id) : [item, ...prev].slice(0, 24);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(STORAGE_WATCH, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  }

  const isWatched = (id: string) => watchlist.some((w) => w.id === id);

  function t(en: string, te?: string): string {
    if (language === 'en') return en;
    return te || TELUGU_LABELS[en] || en;
  }

  function districtLabel(name: string): string {
    if (language === 'te' && DISTRICT_TELUGU[name]) {
      return `${DISTRICT_TELUGU[name]} (${name})`;
    }
    return name;
  }

  const allDistricts = DISTRICT_DOSSIERS.map((d) => d.name);

  return (
    <DistrictContext.Provider
      value={{
        selectedDistrict,
        setSelectedDistrict,
        allDistricts,
        language,
        setLanguage,
        theme,
        setTheme,
        t,
        districtLabel,
        watchlist,
        toggleWatchlist,
        isWatched,
      }}
    >
      {children}
    </DistrictContext.Provider>
  );
}

export function useDistrictFilter() {
  return useContext(DistrictContext);
}
