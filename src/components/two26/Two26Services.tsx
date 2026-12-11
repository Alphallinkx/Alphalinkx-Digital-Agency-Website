'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AppWindow, MapPin, Megaphone, ScanSearch, type LucideIcon } from 'lucide-react';
import { Two26Button } from '../common/Two26Button';
import { interpolateRouteProgress, servicePathSegments } from './service-route';
import styles from './two26-services.module.css';

interface ServiceItem {
  id: string;
  label: [string, string];
  icon: LucideIcon;
  title: string;
  shortDesc: string;
  fullDesc: string;
  deliverables: string[];
  link: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'web',
    label: ['Web', 'development'],
    icon: AppWindow,
    title: 'Hyper-Performance Web Development',
    shortDesc: 'Bespoke Next.js & React architectures scoring 99+ on Core Web Vitals.',
    fullDesc:
      'We build high-converting digital flagships engineered for extreme speed, search crawlability, and silky user experience. With micro-interactions, responsive scaling, and zero bloat, your site turns passive visitors into high-conviction customers.',
    deliverables: ['Custom Next.js & TypeScript', 'Micro-Interactions & Motion', 'Zero-Layout-Shift (CLS)', 'Stripe & CRM Integrations'],
    link: '/services/hyper-performance-web',
  },
  {
    id: 'aeo',
    label: ['AI search', 'visibility'],
    icon: ScanSearch,
    title: 'Generative & Answer Engine Optimization (AEO/GEO)',
    shortDesc: 'Be the cited source of truth across ChatGPT, Perplexity, and Google AI.',
    fullDesc:
      'Search has evolved from 10 blue links to AI synthesized answers. We reverse-engineer large language model retrieval pipelines, establishing structured entity graphs, citation authority, and programmatic topical clusters that guarantee your brand is recommended first.',
    deliverables: ['Knowledge Graph Architecture', 'Topical Authority Clusters', 'LLM Citation Monitoring', 'Schema & Entity Tuning'],
    link: '/services/search-ai-visibility',
  },
  {
    id: 'local',
    label: ['Local', 'search'],
    icon: MapPin,
    title: 'Local Dominance & Google 3-Pack',
    shortDesc: 'Capture the highest-intent local buyers in your geographic service radius.',
    fullDesc:
      'When prospective buyers search for what you do near them, you must own top positions. We optimize local entity consistency, review momentum loops, geo-targeted signals, and Google Business Profile authority to secure monopoly position in your target markets.',
    deliverables: ['Google Business Profile Mastery', 'Local Geo-Grid Dominance', 'Automated Review Funnels', 'Citation Authority Defense'],
    link: '/services/local-dominance-gmb',
  },
  {
    id: 'ads',
    label: ['Paid', 'acquisition'],
    icon: Megaphone,
    title: 'High-ROAS Paid Acquisition & Funnels',
    shortDesc: 'Laser-targeted Google & Meta campaigns matched with dedicated landing pages.',
    fullDesc:
      'Traffic without conversion is vanity. We construct full-funnel ad architectures backed by relentless negative keyword filtering, conversion rate optimization, and dedicated message-matched landing experiences engineered to generate qualified appointments at predictable unit economics.',
    deliverables: ['Google Search & Performance Max', 'Message-Matched Landing Pages', 'Server-Side CAPI Tracking', 'Multi-Touch Attribution'],
    link: '/services/paid-media-roas',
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
  const endRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const dot = dotRef.current;
    const journey = journeyRef.current;
    const svg = svgRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    const startNode = startRef.current;
    const endNode = endRef.current;
    if (!section || !dot || !journey || !svg || !track || !progress || !startNode || !endNode) return;

    const markers = [...journey.querySelectorAll<HTMLElement>('[data-service-marker]')];
    const stops = journey.querySelectorAll<HTMLElement>('[data-service-stop]');
    const startRipple = startNode.querySelector('[data-service-ripple]');
    const compact = window.matchMedia('(max-width: 859px)');
    let disposed = false;
    let resizeFrame = 0;
    let startY = 0;
    let trigger: ScrollTrigger | undefined;
    let markerPositions: number[] = [];
    let endY = 0;
    let drawAtScroll = (amount: number) => amount;
    let stopOffsets: { approach: number; arrival: number }[] = [];
    const stopReveals: number[] = [];

    const updateStops = (amount: number) => {
      stopOffsets.forEach(({ approach, arrival }, index) => {
        const t = Math.max(0, Math.min(1, (amount - approach) / (arrival - approach)));
        const reveal = t ** 3 * (t * (6 * t - 15) + 10);
        if (reveal === stopReveals[index]) return;

        const stop = stops[index];
        stop.style.setProperty('--service-reveal', String(reveal));
        stop.toggleAttribute('data-service-unrevealed', reveal < .08);
        stopReveals[index] = reveal;
      });
    };

    const renderProgress = (scroll: number) => {
      const amount = drawAtScroll(scroll);
      progress.setAttribute('stroke-dashoffset', String(1 - amount));
      updateStops(amount);
      return amount;
    };

    const drawPath = () => {
      const frame = svg.getBoundingClientRect();
      if (!frame.width || !frame.height) return;

      const points = markers.map(marker => {
        const markerBox = marker.getBoundingClientRect();
        return {
          x: markerBox.left - frame.left + markerBox.width / 2,
          y: markerBox.top - frame.top + markerBox.height / 2,
        };
      });
      const { width, height } = frame;
      const dotBox = dot.getBoundingClientRect();
      startY = dotBox.top - frame.top + dotBox.height / 2;
      endY = journey.getBoundingClientRect().bottom - frame.top - 22;
      markerPositions = points.map(({ y }) => y);
      const start = { x: dotBox.left - frame.left + dotBox.width / 2, y: startY };
      const end = { x: 12, y: endY };
      const segments = servicePathSegments(points, start, end, width, compact.matches);
      const path = segments.join(' ');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      const stopLengths = points.map((_, index) => {
        track.setAttribute('d', segments.slice(0, index + 1).join(' '));
        return track.getTotalLength();
      });
      track.setAttribute('d', path);
      const pathLength = track.getTotalLength();
      const lead = compact.matches ? 145 : 325;
      stopOffsets = stopLengths.map(length => ({
        approach: Math.max(0, length - lead) / pathLength,
        arrival: length / pathLength,
      }));
      progress.setAttribute('d', path);
      startNode.setAttribute('transform', `translate(${start.x} ${start.y})`);
      startRipple?.setAttribute('r', String(dotBox.width / 2));
      endNode.setAttribute('transform', `translate(${end.x} ${end.y})`);
      trigger?.refresh();
    };

    drawPath();
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      let phase: 'start' | 'drawing' | 'end' | undefined;
      endNode.dataset.reached = 'false';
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
          if (phase && next === 'end') pulseEndpoint(endNode);
          endNode.dataset.reached = String(next === 'end');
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
        delete endNode.dataset.reached;
        delete journey.dataset.serviceMotion;
        progress.removeAttribute('stroke-dashoffset');
        stopReveals.length = 0;
        stops.forEach(stop => {
          stop.style.removeProperty('--service-reveal');
          stop.removeAttribute('data-service-unrevealed');
        });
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
        <p className={styles.eyebrow}>Our services</p>
        <h2 id="services-title" className={styles.title}>
          What we do best<span ref={dotRef} className={styles.titleDot} data-service-origin><span className="sr-only">.</span></span>
        </h2>
      </header>

      <svg ref={svgRef} className={styles.route} aria-hidden="true" focusable="false">
        <path ref={trackRef} className={styles.track} />
        <path ref={progressRef} className={styles.progress} pathLength="1" strokeDasharray="1 1" />
        <g ref={startRef} data-service-endpoint="start">
          <circle className={styles.ripple} data-service-ripple r="9" />
        </g>
        <g ref={endRef} data-service-endpoint="end">
          <circle className={styles.ripple} data-service-ripple r="9" />
          <circle className={styles.terminal} r="8.5" />
        </g>
      </svg>

      <div ref={journeyRef} className={styles.journey}>
        <ul className={styles.stops} role="list">
          {SERVICES.map(({ id, label, icon: Icon, title, shortDesc, fullDesc, deliverables, link }) => (
            <li key={id} className={styles.stop} data-service-stop>
              <div className={styles.service}>
                <h3 className={styles.serviceTitle}>
                  <span className={styles.wordStart}>{label[0]}</span>{' '}
                  <span className={styles.markerSlot} data-service-marker aria-hidden="true">
                    <span className={styles.marker}><Icon /></span>
                  </span>
                  <span className={styles.wordEnd}>{label[1]}</span>
                </h3>
                <details className={styles.details} name="homepage-service-details">
                  <summary className={styles.summary}>
                    <span className="sr-only">Service details for {label.join(' ')}. </span>
                    {shortDesc}
                  </summary>
                  <div className={styles.detailPanel}>
                    <p className={styles.fullTitle}>{title}</p>
                    <p>{fullDesc}</p>
                    <ul>
                      {deliverables.map(item => <li key={item}>{item}</li>)}
                    </ul>
                    <Two26Button to={link} variant="black" className="!font-display !normal-case !tracking-tight">
                      Explore service
                    </Two26Button>
                  </div>
                </details>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.footer}>
        <Two26Button to="/services" variant="black" className="!font-display !normal-case !tracking-tight">
          View all services
        </Two26Button>
      </div>
    </section>
  );
}
