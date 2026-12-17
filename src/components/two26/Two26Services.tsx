'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AppWindow, MapPin, Megaphone, ScanSearch, type LucideIcon } from 'lucide-react';
import { createSvgPathProbe } from '@/lib/svgPathGeometry';
import { interpolateRouteProgress, servicePathSegments, snakeServicePathSegments } from './service-route';
import styles from './two26-services.module.css';

interface ServiceItem {
  id: string;
  label: [string, string];
  icon: LucideIcon;
  shortDesc: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'web',
    label: ['Web', 'development'],
    icon: AppWindow,
    shortDesc: 'Bespoke Next.js & React architectures scoring 99+ on Core Web Vitals.',
  },
  {
    id: 'aeo',
    label: ['AI search', 'visibility'],
    icon: ScanSearch,
    shortDesc: 'Be the cited source of truth across ChatGPT, Perplexity, and Google AI.',
  },
  {
    id: 'local',
    label: ['Local', 'search'],
    icon: MapPin,
    shortDesc: 'Capture the highest-intent local buyers in your geographic service radius.',
  },
  {
    id: 'ads',
    label: ['Paid', 'acquisition'],
    icon: Megaphone,
    shortDesc: 'Laser-targeted Google & Meta campaigns matched with dedicated landing pages.',
  },
];

function pulseEndpoint(endpoint: SVGGElement) {
  const ring = endpoint.querySelector('[data-service-ripple]');
  if (!ring) return;

  ring.getAnimations().forEach(animation => animation.cancel());
  ring.animate(
    [{ opacity: .85, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(2.25)' }],
    { duration: 560, easing: 'cubic-bezier(.2, .7, .25, 1)' },
  );
}

export function Two26Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const journeyRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const progressRef = useRef<SVGPathElement>(null);
  const startRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const dot = dotRef.current;
    const journey = journeyRef.current;
    const svg = svgRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    const startNode = startRef.current;
    if (!section || !dot || !journey || !svg || !track || !progress || !startNode) return;

    const markers = [...journey.querySelectorAll<HTMLElement>('[data-service-marker]')];
    const stops = journey.querySelectorAll<HTMLElement>('[data-service-stop]');
    const startRipple = startNode.querySelector('[data-service-ripple]');
    const compact = window.matchMedia('(max-width: 859px)');
    const mobile = window.matchMedia('(width < 768px)');
    const pathProbe = createSvgPathProbe();
    let disposed = false;
    let resizeFrame = 0;
    let startY = 0;
    let trigger: ScrollTrigger | undefined;
    let markerPositions: number[] = [];
    let endY = 0;
    let drawAtScroll = (amount: number) => amount;
    let renderedProgress: number | undefined;
    let stopOffsets: { approach: number; arrival: number }[] = [];
    const stopReveals: number[] = [];

    const updateStops = (amount: number) => {
      stopOffsets.forEach(({ approach, arrival }, index) => {
        const t = Math.max(0, Math.min(1, (amount - approach) / (arrival - approach)));
        const reveal = t ** 3 * (t * (6 * t - 15) + 10);
        if (reveal === stopReveals[index]) return;

        const stop = stops[index];
        stop.style.setProperty('--service-reveal', String(reveal));
        stopReveals[index] = reveal;
      });
    };

    const renderProgress = (scroll: number) => {
      const amount = drawAtScroll(scroll);
      if (renderedProgress !== amount) {
        progress.setAttribute('stroke-dashoffset', String(1 - amount));
        renderedProgress = amount;
      }
      updateStops(amount);
      return amount;
    };

    const drawPath = () => {
      const frame = svg.getBoundingClientRect();
      if (!frame.width || !frame.height) return;

      const { width, height } = frame;
      const onPhone = mobile.matches;
      const points = onPhone
        ? Array.from(stops, (stop, index) => {
          const box = stop.getBoundingClientRect();
          return { x: width * (index % 2 === 0 ? .17 : .83), y: box.top - frame.top + box.height / 2 };
        })
        : markers.map(marker => {
          const box = marker.getBoundingClientRect();
          return { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height / 2 };
        });
      const dotBox = dot.getBoundingClientRect();
      startY = dotBox.top - frame.top + dotBox.height / 2;
      endY = journey.getBoundingClientRect().bottom - frame.top - 22;
      markerPositions = points.map(({ y }) => y);
      const start = { x: dotBox.left - frame.left + dotBox.width / 2, y: startY };
      const end = { x: 0, y: endY };
      const segments = onPhone
        ? snakeServicePathSegments(points, start, end, width)
        : servicePathSegments(points, start, end, width, compact.matches);
      const path = segments.join(' ');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      const geometry = pathProbe ?? track;
      const stopLengths = points.map((_, index) => {
        geometry.setAttribute('d', segments.slice(0, index + 1).join(' '));
        return geometry.getTotalLength();
      });
      geometry.setAttribute('d', path);
      const pathLength = geometry.getTotalLength();
      track.setAttribute('d', path);
      const lead = compact.matches ? 145 : 325;
      stopOffsets = stopLengths.map(length => ({
        approach: Math.max(0, length - lead) / pathLength,
        arrival: length / pathLength,
      }));
      progress.setAttribute('d', path);
      startNode.setAttribute('transform', `translate(${start.x} ${start.y})`);
      startRipple?.setAttribute('r', String(dotBox.width / 2));
      trigger?.refresh();
    };

    drawPath();
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      let phase: 'start' | 'drawing' | 'end' | undefined;
      renderProgress(0);
      journey.dataset.serviceMotion = '';
      const playhead = { scroll: 0 };
      const animation = gsap.to(playhead, {
        scroll: 1,
        ease: 'none',
        onUpdate() {
          const amount = renderProgress(playhead.scroll);
          const next = amount <= .001 ? 'start' : amount >= .999 ? 'end' : 'drawing';
          if (next === phase) return;

          if (phase && (next === 'start' || (phase === 'start' && next === 'drawing'))) pulseEndpoint(startNode);
          phase = next;
        },
        scrollTrigger: {
          trigger: section,
          endTrigger: journey,
          start: () => `top+=${startY}px 88%`,
          end: 'bottom-=22px 53%',
          scrub: .68,
          onRefresh(self) {
            const viewport = document.documentElement.clientHeight;
            const start = startY - viewport * .88;
            const end = endY - viewport * .53;
            drawAtScroll = interpolateRouteProgress([
              { scroll: 0, draw: 0 },
              ...markerPositions.map((y, index) => ({
                scroll: (y - viewport * .64 - start) / (end - start),
                draw: stopOffsets[index].arrival,
              })),
              { scroll: 1, draw: 1 },
            ]);
            renderProgress(self.animation?.progress() ?? self.progress);
          },
        },
      });
      trigger = animation.scrollTrigger;
      return () => {
        trigger = undefined;
        delete journey.dataset.serviceMotion;
        progress.removeAttribute('stroke-dashoffset');
        renderedProgress = undefined;
        stopReveals.length = 0;
        stops.forEach(stop => stop.style.removeProperty('--service-reveal'));
        svg.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      };
    }, journey);

    const schedulePath = () => {
      if (disposed || resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        drawPath();
      });
    };
    const resize = new ResizeObserver(schedulePath);
    resize.observe(section);
    resize.observe(journey);
    stops.forEach(stop => resize.observe(stop));
    void document.fonts.ready.then(schedulePath);

    return () => {
      disposed = true;
      resize.disconnect();
      cancelAnimationFrame(resizeFrame);
      media.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="services" className={styles.section} aria-labelledby="services-title">
      <header className={styles.header}>
        <p className="section-eyebrow">Our services</p>
        <h2 id="services-title" className={`font-section-heading ${styles.title}`}>
          What we do best<span ref={dotRef} className={styles.titleDot} data-service-origin><span className="sr-only">.</span></span>
        </h2>
      </header>

      <svg ref={svgRef} className={styles.route} aria-hidden="true" focusable="false">
        <path ref={trackRef} className={styles.track} />
        <path ref={progressRef} className={styles.progress} pathLength="1" strokeDasharray="1 1" />
        <g ref={startRef} data-service-endpoint="start">
          <circle className={styles.ripple} data-service-ripple r="9" />
        </g>
      </svg>

      <div ref={journeyRef} className={styles.journey}>
        <ul className={styles.stops} role="list">
          {SERVICES.map(({ id, label, icon: Icon, shortDesc }) => (
            <li key={id} className={styles.stop} data-service-stop>
              <div className={styles.service}>
                <h3 className={styles.serviceTitle}>
                  <span className={styles.wordStart}>{label[0]}</span>{' '}
                  <span className={styles.markerSlot} data-service-marker aria-hidden="true">
                    <span className={styles.marker}><Icon /></span>
                  </span>
                  <span className={styles.wordEnd}>{label[1]}</span>
                </h3>
                <p className={styles.description}>{shortDesc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
