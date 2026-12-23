'use client';

import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { preload } from 'react-dom';
import gsap from 'gsap';
import { LAYOUTS, SIZE } from './heroJourneyLayout';
import './hero-journey.css';

const assets = '/assets/hero/journey';
const artwork = (Object.keys(SIZE) as (keyof typeof SIZE)[]).map((name) => {
  const [width, height] = SIZE[name];
  const position = Object.entries(LAYOUTS).flatMap(([mode, layout]) => {
    const [x, y] = layout.obj[name];
    return [
      [`--${mode}-left`, `${x / layout.w * 100}%`],
      [`--${mode}-top`, `${(y + layout.dy) / layout.h * 100}%`],
      [`--${mode}-width`, `${width / layout.w * 100}%`],
    ];
  });
  return { name, width, height, style: Object.fromEntries(position) as CSSProperties };
});

export default function HeroJourney() {
  const root = useRef<HTMLDivElement>(null);
  const id = `hero-journey-${useId().replace(/[^\w-]/g, '')}`;

  preload(`${assets}/website.webp`, { as: 'image', fetchPriority: 'high' });
  preload(`${assets}/seo.webp`, { as: 'image', fetchPriority: 'high' });

  useEffect(() => {
    const scene = root.current;
    if (!scene) return;

    let disposed = false;
    let disposeJourney: (() => void) | undefined;
    void import('./heroJourneyEngine').then(({ initHeroJourney }) => {
      if (!disposed) disposeJourney = initHeroJourney(scene, { gsap, assets, id });
    }).catch(() => {
      if (!disposed) scene.dataset.fallback = 'true';
    });
    return () => {
      disposed = true;
      disposeJourney?.();
      delete scene.dataset.fallback;
    };
  }, [id]);

  return (
    <div
      className="hj-shell"
      role="img"
      aria-label="Website, search, ads and AI connect to a local shop and lead to a booked call."
      data-journey
    >
      <div ref={root} className="hj" aria-hidden="true" />
      <div className="hj-poster" aria-hidden="true">
        {artwork.map(({ name, width, height, style }) => (
          <img
            key={name}
            src={`${assets}/${name}.webp`}
            data-journey-tile={name === 'center' ? undefined : name}
            width={width}
            height={height}
            fetchPriority={['center', 'website', 'seo'].includes(name) ? 'high' : 'auto'}
            style={style}
            alt=""
          />
        ))}
      </div>
    </div>
  );
}
