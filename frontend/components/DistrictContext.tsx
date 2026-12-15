'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { DISTRICT_TELUGU, TELUGU_LABELS } from '../lib/apExtended';
import { DISTRICT_DOSSIERS } from '../lib/apKnowledge';

export type AppLanguage = 'en' | 'te';
export type AppTheme = 'light' | 'dark' | 'holo';
export type NavMode = 'focus' | 'explorer';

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
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  navMode: NavMode;
  setNavMode: (mode: NavMode) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  copyShareUrl: (route?: string) => void;
};

const STORAGE_DISTRICT = 'apdi:selectedDistrict';
const STORAGE_LANG = 'apdi:language';
const STORAGE_THEME = 'apdi:theme';
const STORAGE_WATCH = 'apdi:watchlist';
const STORAGE_COLLAPSED = 'apdi:sidebarCollapsed';
const STORAGE_NAV_MODE = 'apdi:navMode';
const STORE_EVENT = 'apdi:store-change';

function subscribeStore(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(STORE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(STORE_EVENT, handler);
  };
}

function readStorage(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null || value === '') window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // ignore storage errors
  }
}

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
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
  navMode: 'focus',
  setNavMode: () => {},
  toastMessage: null,
  showToast: () => {},
  copyShareUrl: () => {},
});

export function DistrictProvider({ children }: { children: ReactNode }) {
  const selectedDistrict = useSyncExternalStore(
    subscribeStore,
    () => readStorage(STORAGE_DISTRICT, ''),
    () => ''
  );

  const rawLang = useSyncExternalStore(
    subscribeStore,
    () => readStorage(STORAGE_LANG, 'en'),
    () => 'en'
  );
  const language: AppLanguage = rawLang === 'te' ? 'te' : 'en';

  const rawTheme = useSyncExternalStore(
    subscribeStore,
    () => readStorage(STORAGE_THEME, 'light'),
    () => 'light'
  );
  const theme: AppTheme = rawTheme === 'dark' ? 'dark' : rawTheme === 'holo' ? 'holo' : 'light';

  const rawWatch = useSyncExternalStore(
    subscribeStore,
    () => readStorage(STORAGE_WATCH, '[]'),
    () => '[]'
  );

  const rawCollapsed = useSyncExternalStore(
    subscribeStore,
    () => readStorage(STORAGE_COLLAPSED, 'false'),
    () => 'false'
  );
  const sidebarCollapsed = rawCollapsed === 'true';

  const rawNavMode = useSyncExternalStore(
    subscribeStore,
    () => readStorage(STORAGE_NAV_MODE, 'focus'),
    () => 'focus'
  );
  const navMode: NavMode = rawNavMode === 'explorer' ? 'explorer' : 'focus';

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const watchlist = useMemo<WatchlistItem[]>(() => {
    try {
      const parsed = JSON.parse(rawWatch);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawWatch]);

  useEffect(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search).get('district');
      if (fromUrl) {
        const matched = DISTRICT_DOSSIERS.find((d) => d.name.toLowerCase() === fromUrl.toLowerCase());
        if (matched && matched.name !== readStorage(STORAGE_DISTRICT, '')) {
          writeStorage(STORAGE_DISTRICT, matched.name);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function setSelectedDistrict(district: string) {
    writeStorage(STORAGE_DISTRICT, district || null);
    try {
      const url = new URL(window.location.href);
      if (district) url.searchParams.set('district', district);
      else url.searchParams.delete('district');
      window.history.replaceState({}, '', url.toString());
    } catch {}
  }

  function copyShareUrl(route?: string) {
    try {
      const url = new URL(window.location.href);
      if (route) url.pathname = route;
      if (selectedDistrict) url.searchParams.set('district', selectedDistrict);
      else url.searchParams.delete('district');
      const finalHref = url.toString();
      navigator.clipboard?.writeText(finalHref).catch(() => {});
      showToast(`🔗 Copied share link${selectedDistrict ? ` (${selectedDistrict})` : ''}`);
    } catch {}
  }

  function setLanguage(lang: AppLanguage) {
    writeStorage(STORAGE_LANG, lang);
  }

  function setTheme(next: AppTheme) {
    writeStorage(STORAGE_THEME, next);
  }

  function setSidebarCollapsed(next: boolean) {
    writeStorage(STORAGE_COLLAPSED, next ? 'true' : 'false');
  }

  function setNavMode(next: NavMode) {
    writeStorage(STORAGE_NAV_MODE, next);
    showToast(next === 'focus' ? 'Focus Mode: calm 5-workspace sidebar' : 'Explorer Mode: all 29 links visible');
  }

  function toggleWatchlist(item: WatchlistItem) {
    const exists = watchlist.some((w) => w.id === item.id);
    const next = exists ? watchlist.filter((w) => w.id !== item.id) : [item, ...watchlist].slice(0, 24);
    writeStorage(STORAGE_WATCH, JSON.stringify(next));
    showToast(exists ? `Removed "${item.title}" from Watchlist` : `★ Saved "${item.title}" to Watchlist`);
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
        sidebarCollapsed,
        setSidebarCollapsed,
        navMode,
        setNavMode,
        toastMessage,
        showToast,
        copyShareUrl,
      }}
    >
      {children}
    </DistrictContext.Provider>
  );
}

export function useDistrictFilter() {
  return useContext(DistrictContext);
}
