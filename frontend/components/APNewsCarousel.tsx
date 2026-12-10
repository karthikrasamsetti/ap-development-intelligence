'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export type CarouselStory = {
  id: string;
  title: string;
  source: string;
  url: string;
  published: string | null;
};

export default function APNewsCarousel({ title, stories, href, loading }: {
  title: string;
  stories: CarouselStory[];
  href: string;
  loading: boolean;
}) {
  const [position, setPosition] = useState(0);
  const [play, setPlay] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = stories.length;
  const index = count ? position % count : 0;
  const current = stories[index];

  useEffect(() => {
    if (count < 2 || play === false || hovered || focused) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => {
      if (!document.hidden && (play === true || !motion.matches)) setPosition(value => (value + 1) % count);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [count, play, hovered, focused]);

  const move = (change: number) => {
    setPlay(false);
    setPosition((index + change + count) % count);
  };

  return <section className="ad-carousel" aria-label={title}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocus={() => setFocused(true)} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
    }}>
    <header><h2>{title}</h2><Link href={href}>View all ↗</Link></header>
    {current ? <>
      <div className="ad-carousel-slide" aria-live={play === false ? 'polite' : 'off'}>
        <p>{current.source}{current.published && <> · <time dateTime={current.published}>
          {new Date(current.published).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}
        </time></>}</p>
        <h3><a href={current.url} target="_blank" rel="noopener noreferrer">{current.title}</a></h3>
      </div>
      {count > 1 && <div className="ad-carousel-controls">
        <button type="button" onClick={() => move(-1)} aria-label={`Previous ${title.toLowerCase()} story`}>←</button>
        <span>{index + 1} / {count}</span>
        <button type="button" onClick={() => move(1)} aria-label={`Next ${title.toLowerCase()} story`}>→</button>
        <button type="button" className="ad-carousel-play" onClick={() => {
          setPlay(!(play ?? !window.matchMedia('(prefers-reduced-motion: reduce)').matches));
        }} aria-label={`Toggle autoplay for ${title.toLowerCase()}`}>
          {play === true ? 'Autoplay on' : play === false ? 'Autoplay off' : 'Toggle autoplay'}
        </button>
      </div>}
    </> : <p role="status" className="ad-carousel-empty">{loading ? 'Loading publisher coverage…' : 'No recent publisher coverage is available.'}</p>}
  </section>;
}
