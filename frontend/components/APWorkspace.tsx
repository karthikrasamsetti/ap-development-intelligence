'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, type ReactNode } from 'react';
import './ap-daily.css';
import './ap-workspace.css';
import './ap-atlas.css';

const navigation = [
  { title: 'Research', links: [
    ['Overview', '/', '▦'], ['Latest updates', '/news', '◷'],
    ['Events & summits', '/events', '✳'], ['Daily briefing', '/briefing-history', '☀'],
  ] },
  { title: 'Development', links: [
    ['Investments & MoUs', '/investments', '↗'],
    ['Infrastructure & projects', '/projects', '▥'], ['Government schemes', '/schemes', '◎'],
    ['Public impact', '/public-impact', '◉'], ['District intelligence', '/districts', '⌖'],
    ['District map', '/ap-map', '◇'], ['Future AP', '/future-ap', '→'],
    ['Policies & opportunities', '/opportunities', '▤'],
  ] },
  { title: 'Tools', links: [
    ['Ask AP', '/ask-ap', '✦'], ['Design preview', '/design-preview', '◈'], ['Source library', '/reports', '▤'],
  ] },
];

export default function APWorkspace({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const open = openedAt === path;

  if (path === '/design-preview' || path === '/admin' || path.startsWith('/admin/')) return children;
  return <div className="ad-app ad-workspace">
    <aside className="ad-sidebar" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpenedAt(null);
        toggle.current?.focus();
      }
    }}>
      <div className="ad-sidebar-top">
        <Link href="/" className="ad-brand" onClick={() => setOpenedAt(null)}>
          <span className="ad-brand-icon">A<span>·</span>P</span>
          <span><strong>AP DEVELOPMENT</strong><small>INTELLIGENCE</small></span>
        </Link>
        <button ref={toggle} className="ad-menu-toggle" type="button"
          aria-expanded={open} aria-controls="ap-side-menu"
          onClick={() => setOpenedAt(open ? null : path)}>{open ? 'Close menu' : 'Menu'}</button>
      </div>
      <nav id="ap-side-menu" className={open ? 'ad-side-menu open' : 'ad-side-menu'} aria-label="APDI navigation">
        {navigation.map(group => <div className="ad-menu-group" key={group.title}>
          <p>{group.title}</p>
          {group.links.map(([label, href, icon]) => <Link key={href} href={href}
            aria-current={path === href ? 'page' : undefined} onClick={() => setOpenedAt(null)}>
            <span aria-hidden="true">{icon}</span>{label}
          </Link>)}
        </div>)}
      </nav>
    </aside>
    <div className="ad-workspace-content">{children}</div>
  </div>;
}
