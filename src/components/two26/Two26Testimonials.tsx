'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion, useInView } from 'motion/react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { Two26Button } from '../common/Two26Button';
import { SectionEntrance } from '../common/SectionEntrance';
import styles from './two26-testimonials.module.css';

const REVIEWS = [
  {
    category: 'Web design',
    quote: 'They listened to what we needed and made every step feel clear.',
    detail: 'The new site gives people a clearer picture of what we do and how to get started.',
    name: 'Alex Carter',
    role: 'Business owner',
    initials: 'AC',
  },
  {
    category: 'Brand strategy',
    quote: 'Our brand finally feels like us. Thoughtful, clear and built with purpose.',
    detail: 'We have a clearer way to talk about who we are and a consistent look to match.',
    name: 'Jordan Lee',
    role: 'Founder',
    initials: 'JL',
  },
  {
    category: 'Development',
    quote: 'The details made the difference. Everything feels simpler to use.',
    detail: 'The pages are easier to navigate, and our team can make everyday updates with confidence.',
    name: 'Sam Taylor',
    role: 'Product lead',
    initials: 'ST',
  },
  {
    category: 'Collaboration',
    quote: 'We always knew what was happening, and what was coming next.',
    detail: 'Regular updates and clear decisions made it easy for our team to stay involved.',
    name: 'Morgan Ellis',
    role: 'Marketing lead',
    initials: 'ME',
  },
  {
    category: 'Digital experience',
    quote: 'From the first conversation to launch, it felt like one connected team.',
    detail: 'The design and build came together around the same goals, which made the launch feel straightforward.',
    name: 'Casey Brooks',
    role: 'Business owner',
    initials: 'CB',
  },
];

const SLOTS = [
  { x: '0%', y: '0%', rotate: 0, scale: 1, opacity: 1 },
  { x: '7%', y: '-0.5%', rotate: -5, scale: .98, opacity: 1 },
  { x: '-9%', y: '-6%', rotate: -7, scale: 1, opacity: 1 },
  { x: '-12%', y: '-8%', rotate: -9, scale: .94, opacity: 0 },
  { x: '24%', y: '-12%', rotate: 9, scale: .94, opacity: 0 },
];

const INTERVAL = 6000;
const pad = (number: number) => String(number).padStart(2, '0');

export function Two26Testimonials() {
  const [index, setIndex] = useState(0);
  const [manualPause, setManualPause] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const segmentsRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const elapsed = useRef(0);
  const activeIndex = useRef(0);
  const visible = useInView(panelRef, { amount: 0.12 });
  const paused = manualPause || hovered || focused || !visible || tabHidden || reducedMotion;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(media.matches);
    const syncVisibility = () => setTabHidden(document.hidden);
    syncMotion();
    syncVisibility();
    media.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      media.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  const selectReview = useCallback((target: number, announce = false) => {
    const next = (target + REVIEWS.length) % REVIEWS.length;
    elapsed.current = 0;
    activeIndex.current = next;
    segmentsRef.current?.style.setProperty('--review-progress', '.05');
    setIndex(next);
    if (announce) {
      const { quote, detail } = REVIEWS[next];
      setAnnouncement(`Review ${next + 1} of ${REVIEWS.length}. ${quote} ${detail} Illustrative review.`);
    }
  }, []);

  useEffect(() => {
    const segments = segmentsRef.current;
    if (paused || !segments) return;

    let previousTime = performance.now();
    let frame: number;
    const tick = (now: number) => {
      elapsed.current += Math.max(0, Math.min(now - previousTime, 100));
      previousTime = now;

      if (elapsed.current >= INTERVAL) {
        selectReview(activeIndex.current + 1);
      } else {
        segments.style.setProperty('--review-progress', String(Math.max(.05, elapsed.current / INTERVAL)));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, selectReview]);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    selectReview(activeIndex.current + (event.key === 'ArrowRight' ? 1 : -1), true);
  };

  const endSwipe = (event: PointerEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) {
      selectReview(activeIndex.current + (x < 0 ? 1 : -1), true);
    }
  };

  return (
    <SectionEntrance id="testimonials" className={styles.section} aria-labelledby="testimonials-title">
      <div ref={panelRef} className={styles.inner}>
        <div className={styles.marquee} aria-hidden="true">
          <div className={styles.ribbon} data-paused={paused}>
            {[0, 1].map(group => (
              <div key={group} className={styles.ribbonGroup}>
                <span>Testimonials</span><b>/</b><span>Testimonials</span><b>/</b>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.content}>
          <header className={styles.intro} data-entrance="intro">
            <p className="section-eyebrow">Client stories</p>
            <h2 id="testimonials-title" className={`font-section-heading ${styles.title}`}>
              <span>Our clients</span>{' '}
              <span>don&apos;t just stay.</span>{' '}
              <em>They grow.</em>
            </h2>
            <p className={`section-supporting-text ${styles.subtitle}`}>
              A closer look at the experience of working with us — from clear strategy and thoughtful design to
              seamless engineering that helps your business grow with confidence.
            </p>
            <Two26Button to="/contact" variant="cream" className={styles.reviewLink}>Write a review</Two26Button>
          </header>
          <div
            data-entrance="deck"
            className={styles.carousel}
            role="region"
            aria-label="Client reviews"
            aria-roledescription="carousel"
            tabIndex={0}
            onPointerEnter={event => {
              if (event.pointerType === 'mouse') setHovered(true);
            }}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
            onKeyDown={handleKeyDown}
          >
            <div
              className={styles.deck}
              onPointerDown={event => {
                if (event.pointerType !== 'mouse') {
                  touchStart.current = { x: event.clientX, y: event.clientY };
                }
              }}
              onPointerUp={endSwipe}
              onPointerCancel={() => { touchStart.current = null; }}
            >
              {REVIEWS.map(({ category, quote, detail, name, role, initials }, reviewIndex) => {
                const slot = (reviewIndex - index + REVIEWS.length) % REVIEWS.length;
                return (
                  <motion.article
                    key={name}
                    className={styles.card}
                    data-slot={slot}
                    initial={false}
                    animate={SLOTS[slot]}
                    transition={reducedMotion ? { duration: 0 } : { duration: .78, ease: [.22, .68, .2, 1] }}
                    aria-hidden={slot !== 0}
                    aria-roledescription="slide"
                    aria-label={`${reviewIndex + 1} of ${REVIEWS.length}`}
                  >
                    <div className={styles.cardHeader}>
                      <svg viewBox="0 0 52 42" aria-hidden="true">
                        <path d="M0 42V21C0 8 8 1 22 0v10C15 11 12 15 12 21h10v21H0zm30 0V21C30 8 38 1 52 0v10c-7 1-10 5-10 11h10v21H30z" />
                      </svg>
                      <span>{pad(reviewIndex + 1)} / {pad(REVIEWS.length)}</span>
                    </div>
                    <p className={styles.category}>{category}</p>
                    <blockquote className={styles.quote}>
                      <p className={styles.quoteLead}>“{quote}”</p>
                      <p className={styles.quoteDetail}>{detail}</p>
                    </blockquote>
                    <footer className={styles.author}>
                      <span className={styles.avatar} aria-hidden="true">{initials}</span>
                      <div className={styles.attribution}>
                        <p className={styles.name}>{name}</p>
                        <p>{role}</p>
                      </div>
                      <p className={styles.sample}>Illustrative review</p>
                    </footer>
                  </motion.article>
                );
              })}
            </div>

            <div className={styles.controls}>
              <span className={styles.counter} aria-hidden="true">{pad(index + 1)} / {pad(REVIEWS.length)}</span>
              <div ref={segmentsRef} className={styles.segments} role="group" aria-label="Choose a review">
                {REVIEWS.map(({ category }, reviewIndex) => (
                  <button
                    key={category}
                    type="button"
                    className={styles.segment}
                    aria-current={index === reviewIndex ? 'true' : undefined}
                    aria-label={`Show review ${reviewIndex + 1}: ${category}`}
                    onClick={() => selectReview(reviewIndex, true)}
                  />
                ))}
              </div>
              <div className={styles.transport}>
                <button type="button" aria-label="Previous review" onClick={() => selectReview(index - 1, true)}>
                  <ArrowLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={styles.playback}
                  disabled={reducedMotion}
                  aria-label={reducedMotion ? 'Autoplay disabled by reduced motion' : manualPause ? 'Play reviews' : 'Pause reviews'}
                  onClick={() => setManualPause(value => !value)}
                >
                  {manualPause || reducedMotion ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                </button>
                <button type="button" aria-label="Next review" onClick={() => selectReview(index + 1, true)}>
                  <ArrowRight aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>
          </div>
        </div>
      </div>
    </SectionEntrance>
  );
}

export default Two26Testimonials;
