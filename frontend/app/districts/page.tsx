'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import APBoundaryMap from '../../components/APBoundaryMap';
import Compare from '../../components/Compare';
import DirectoryAtlasView from '../../components/DirectoryAtlasView';
import DistrictIntelligence from '../../components/DistrictIntelligence';
import Horizon3DView from '../../components/Horizon3DView';

type DistrictsTab = 'dossier' | 'map' | 'towns' | 'compare' | '3d';

const TABS: ReadonlyArray<{ id: DistrictsTab; label: string }> = [
  { id: 'dossier', label: '28 Districts Dossiers' },
  { id: 'map', label: 'Satellite GIS Map' },
  { id: 'towns', label: 'Towns, Divisions & Rail' },
  { id: 'compare', label: 'Compare (VS)' },
  { id: '3d', label: '3D Skyline' },
];

function DistrictsHubInner() {
  const params = useSearchParams();
  const qTab = params.get('tab') as DistrictsTab | null;
  const [tab, setTab] = useState<DistrictsTab>('dossier');

  useEffect(() => {
    if (qTab && TABS.some((t) => t.id === qTab)) {
      setTab(qTab);
    }
  }, [qTab]);

  return (
    <main className="ap-portal">
      <div className="ap-tabs" style={{ marginBottom: 18 }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`ap-tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'dossier' && <DistrictIntelligence embedded />}
      {tab === 'map' && <APBoundaryMap />}
      {tab === 'towns' && <DirectoryAtlasView />}
      {tab === 'compare' && <Compare embedded />}
      {tab === '3d' && <Horizon3DView />}
    </main>
  );
}

export default function DistrictsPage() {
  return (
    <Suspense fallback={<main className="ap-portal">Loading Districts &amp; GIS Hub…</main>}>
      <DistrictsHubInner />
    </Suspense>
  );
}
