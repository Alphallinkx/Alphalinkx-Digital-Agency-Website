'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SectionEntrance } from '../common/SectionEntrance';
import styles from './two26-results.module.css';

const RESULTS = [
  {
    label: 'Average traffic growth',
    value: 312,
    decimals: 0,
    unit: '%',
    description: 'Reach more of the right people, attract qualified visitors and turn visibility into business opportunities.',
    iconName: 'trend',
    icon: [
      { d: 'M4 23 12 15 17 20 28 9', motion: undefined },
      { d: 'M20 9h8v8', motion: undefined },
    ],
  },
  {
    label: 'Average page load time',
    value: 0.4,
    decimals: 1,
    unit: 's',
    description: 'DDeliver faster experiences that keep visitors engaged and make every second count.',
    icon: [
      { d: 'M6 24a12 12 0 1 1 20 0', motion: undefined },
      { d: 'M16 18l6-6', motion: 'needle' },
    ],
  },
  {
    label: 'Search visibility gain',
    value: 4.8,
    decimals: 1,
    unit: '×',
    description: 'Get discovered across Google and AI search when customers need your services.',
    icon: [
      { d: 'M5 5v21a2 2 0 0 0 2 2h21', motion: 'outline' },
      { d: 'M11 22v-5', motion: 'bar' },
      { d: 'M17 22V8', motion: 'bar' },
      { d: 'M23 22V12', motion: 'bar' },
    ],
  },
  {
    label: 'Client retention rate',
    value: 98.9,
    decimals: 1,
    unit: '%',
    description: 'Build lasting partnerships through consistent performance, clear results and ongoing support.',
    iconName: 'retention',
    icon: [
      { d: 'M13 27a12 12 0 1 1 6.5-.3', motion: undefined },
      { d: 'm22 22-2.5 4.7 5.3 1.1', motion: undefined },
    ],
  },
];

export function Two26Results() {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !('IntersectionObserver' in window)) return;

    const cards = Array.from(list.children);
    const counters = list.querySelectorAll<HTMLSpanElement>('[data-result-value]');
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const tweens = new Map<Element, gsap.core.Tween>();
      const threshold = 0.35;
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const card = entry.target;
          const tween = tweens.get(card);
          if (tween) {
            card.toggleAttribute('data-result-paused', !entry.isIntersecting);
            tween.paused(!entry.isIntersecting);
            continue;
          }
          if (entry.intersectionRatio < threshold) continue;

          card.setAttribute('data-result-animated', '');
          const index = cards.indexOf(card);
          const { value, decimals } = RESULTS[index];
          const counter = counters[index];
          const progress = { value: 0 };
          tweens.set(card, gsap.to(progress, {
            value,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate() {
              const next = progress.value.toFixed(decimals);
              if (counter.textContent !== next) counter.textContent = next;
            },
          }));
        }
      }, { threshold: [0, threshold] });

      cards.forEach((card, index) => {
        counters[index].textContent = (0).toFixed(RESULTS[index].decimals);
        observer.observe(card);
      });

      return () => {
        observer.disconnect();
        tweens.forEach(tween => tween.kill());
        counters.forEach((counter, index) => {
          const { value, decimals } = RESULTS[index];
          counter.textContent = value.toFixed(decimals);
          cards[index].removeAttribute('data-result-animated');
          cards[index].removeAttribute('data-result-paused');
        });
      };
    });

    return () => media.revert();
  }, []);

  return (
    <SectionEntrance id="results" className={styles.section} aria-labelledby="results-title">
      <div className={styles.inner}>
        <header className={styles.header} data-entrance="intro">
          <p className="section-eyebrow">Our results</p>
          <h2 id="results-title" className={`font-section-heading ${styles.title}`}>
            Results backed by <span className={styles.highlight}>real measurement.</span>
          </h2>
          <p className={`section-supporting-text ${styles.subtitle}`}>
            Performance isn’t a guess. It’s tracked, tested, and proven across every project.
          </p>
        </header>

        <ul ref={listRef} className={styles.grid} role="list">
          {RESULTS.map(({ label, value, decimals, unit, description, iconName, icon }) => {
            const finalValue = value.toFixed(decimals);

            return (
              <li key={label} className={styles.card} data-entrance="metric">
                <div className={styles.metric}>
                  <p className={styles.number}>
                    <span aria-hidden="true">
                      <span data-result-value>{finalValue}</span><span className={styles.unit}>{unit}</span>
                    </span>
                    <span className="sr-only">{finalValue}{unit}</span>
                  </p>
                  <span className={styles.icon} aria-hidden="true">
                    <svg
                      className={styles.glyph}
                      data-result-icon={iconName}
                      viewBox="0 0 32 32"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      focusable="false"
                    >
                      {icon.map(({ d, motion }) => (
                        <path key={d} d={d} pathLength="1" data-icon-motion={motion} />
                      ))}
                    </svg>
                  </span>
                </div>
                <h3 className={styles.label}>{label}</h3>
                <p className={styles.description}>{description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </SectionEntrance>
  );
}
