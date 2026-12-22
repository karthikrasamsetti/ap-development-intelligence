'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type HubFamily = 'spatial' | 'economy' | 'people' | 'ai';

const HUB_TABS: Record<HubFamily, ReadonlyArray<{ href: string; label: string; tag?: string }>> = {
  spatial: [
    { href: '/ap-map', label: 'Satellite Map', tag: 'SAT' },
    { href: '/horizon-3d', label: '3D Horizon', tag: '3D' },
    { href: '/weather', label: 'Weather Radar', tag: 'LIVE' },
    { href: '/water-grid', label: 'Water Grid', tag: 'TMC' },
    { href: '/compare', label: 'Compare Districts', tag: 'VS' },
    { href: '/analytics', label: 'Analytics Hub', tag: '7 BI' },
  ],
  economy: [
    { href: '/amaravati', label: 'Amaravati Capital Hub', tag: 'CAP' },
    { href: '/projects', label: 'AP Projects Space', tag: 'GOV' },
    { href: '/economy', label: 'Economy & Corridors', tag: 'GSDP' },
    { href: '/future-ap', label: 'Future AP 2047', tag: '2047' },
    { href: '/investments', label: 'Investments & MoUs' },
    { href: '/schemes', label: 'Citizen Schemes' },
    { href: '/public-impact', label: 'Public Impact' },
  ],
  people: [
    { href: '/constituencies', label: 'Constituencies (175/263)', tag: 'ECI' },
    { href: '/districts', label: '28 Districts', tag: '28' },
    { href: '/encyclopedia', label: 'Encyclopedia', tag: '230 BCE' },
    { href: '/tourism', label: 'APTDC Tourism', tag: 'APTDC' },
    { href: '/directory', label: 'Towns & Symbols', tag: '77 DIV' },
    { href: '/gallery', label: 'Photo Atlas', tag: 'CC' },
  ],
  ai: [
    { href: '/uae', label: 'AP ↔ UAE Twin', tag: 'EXP' },
    { href: '/ai-agents', label: 'AI Agents Studio', tag: 'AI' },
    { href: '/ai-lab', label: 'AI Lab & Quiz', tag: 'SIM' },
    { href: '/notebook', label: 'Notebook', tag: 'PDF' },
    { href: '/sources', label: 'Data Sources', tag: 'SRC' },
    { href: '/news', label: 'News & Briefings' },
  ],
};

function detectHub(path: string): HubFamily | null {
  for (const [hub, items] of Object.entries(HUB_TABS) as Array<[HubFamily, ReadonlyArray<{ href: string }>]>) {
    if (items.some((item) => item.href === path)) return hub;
  }
  if (path === '/briefing-history' || path === '/reports' || path === '/events') return 'ai';
  return null;
}

export default function HubSubNav({ hub }: { hub?: HubFamily }) {
  const path = usePathname();
  const activeHub = hub ?? detectHub(path);
  if (!activeHub) return null;

  const items = HUB_TABS[activeHub];

  return (
    <div className="ap-hub-subnav-shell no-print">
      <nav className="ap-hub-subnav" aria-label="Workspace sub-views">
        {items.map((item) => {
          const active = path === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`ap-hub-tab ${active ? 'active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span>{item.label}</span>
              {item.tag && <span className="ap-hub-tab-tag">{item.tag}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
