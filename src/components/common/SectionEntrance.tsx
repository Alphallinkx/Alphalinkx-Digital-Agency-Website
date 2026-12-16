'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import styles from './section-entrance.module.css';

type SectionEntranceProps = ComponentPropsWithoutRef<'section'> & { pauseOffscreen?: boolean };

export function SectionEntrance({ className, pauseOffscreen = false, ...props }: SectionEntranceProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) return;

    // Content already on screen stays visible when loading an anchor or restoring scroll.
    const targets = Array.from(section.querySelectorAll<HTMLElement>('[data-entrance]'))
      .filter(target => target.getBoundingClientRect().top >= window.innerHeight);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    const syncPlayback = () => section.toggleAttribute('data-ambient-paused', !inView || document.hidden);

    const observer = new IntersectionObserver(entries => {
      const sectionEntry = entries.find(entry => entry.target === section);
      if (sectionEntry) {
        inView = sectionEntry.isIntersecting;
        syncPlayback();
      }

      const entering = entries.filter(entry =>
        entry.isIntersecting && entry.target.getAttribute('data-entrance-state') === 'waiting'
      );

      for (const [index, entry] of entering.entries()) {
        const target = entry.target as HTMLElement;
        if (reducedMotion.matches) {
          target.setAttribute('data-entrance-state', 'complete');
        } else {
          target.style.setProperty('--entrance-delay', `${Math.min(index * 65, 260)}ms`);
          target.setAttribute('data-entrance-state', 'revealed');
        }
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -24px 0px' });

    const finishEntrance = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>('[data-entrance-state]');
      if (!target) return;

      if (event.type !== 'focusin') {
        // The heading finishes after the other intro elements. Ignore animations inside each target.
        const last = target.dataset.entrance === 'intro' ? target.querySelector(':scope > h2') : target;
        if (event.target !== last) return;
      }

      observer.unobserve(target);
      target.setAttribute('data-entrance-state', 'complete');
    };

    section.addEventListener('focusin', finishEntrance);
    section.addEventListener('animationend', finishEntrance);
    section.addEventListener('animationcancel', finishEntrance);

    if (pauseOffscreen) {
      observer.observe(section);
      syncPlayback();
      document.addEventListener('visibilitychange', syncPlayback);
    }

    for (const target of targets) {
      target.setAttribute('data-entrance-state', 'waiting');
      observer.observe(target);
    }

    return () => {
      observer.disconnect();
      section.removeEventListener('focusin', finishEntrance);
      section.removeEventListener('animationend', finishEntrance);
      section.removeEventListener('animationcancel', finishEntrance);
      if (pauseOffscreen) {
        document.removeEventListener('visibilitychange', syncPlayback);
        section.removeAttribute('data-ambient-paused');
      }
      for (const target of targets) {
        target.removeAttribute('data-entrance-state');
        target.style.removeProperty('--entrance-delay');
      }
    };
  }, [pauseOffscreen]);

  return <section {...props} ref={sectionRef} className={`${styles.section} ${className ?? ''}`} />;
}
