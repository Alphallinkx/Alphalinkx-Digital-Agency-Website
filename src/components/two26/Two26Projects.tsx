'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { Two26Button } from '../common/Two26Button';
import styles from './two26-projects.module.css';

const projects = [
  {
    slug: 'nexus-robotics',
    client: 'Nexus Robotics',
    category: 'Full-Stack Web & 3D Interactive',
    image: 'nexus',
    mark: <path d="M6 26V6h4.8l10.4 12V6H26v20h-4.8L10.8 14v12z" />,
    badge: styles.blueBadge,
  },
  {
    slug: 'strata-cloud',
    client: 'Strata Cloud',
    category: 'Brand Architecture & Hyper-Performance Web',
    image: 'strata',
    mark: <path d="m4 11 11-6 13 5-11 6zm0 6 3.4-1.9 9.6 3.8 7.6-4.2L28 16l-11 6zm0 6 3.4-1.9 9.6 3.8 7.6-4.2L28 22l-11 6z" />,
    badge: styles.greenBadge,
  },
  {
    slug: 'aura-health',
    client: 'Aura Health',
    category: 'High-Intent Landing Pages & Paid Search',
    image: 'aura',
    mark: (
      <>
        <path d="M16 13c-5.2 0-8-2.4-8-5.3 0-1.8 1.4-3.2 3.2-3.2 3 0 4.8 3.4 4.8 8.5Zm3 3c0-5.2 2.4-8 5.3-8 1.8 0 3.2 1.4 3.2 3.2 0 3-3.4 4.8-8.5 4.8ZM16 19c5.2 0 8 2.4 8 5.3 0 1.8-1.4 3.2-3.2 3.2-3 0-4.8-3.4-4.8-8.5Zm-3-3c0 5.2-2.4 8-5.3 8-1.8 0-3.2-1.4-3.2-3.2 0-3 3.4-4.8 8.5-4.8Z" />
        <circle cx="16" cy="16" r="2.1" />
      </>
    ),
    badge: styles.lilacBadge,
  },
  {
    slug: 'lumina-retail',
    client: 'Lumina Luxury',
    category: 'E-Commerce Architecture & Local Dominance',
    image: 'lumina',
    mark: <path d="M6 5h12v2.3h-3.5v17.2h3.8c4 0 6.1-1.9 7.3-5.6h2L26.3 27H6v-2.3h3.2V7.3H6zm17.5.5 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" />,
    badge: styles.redBadge,
  },
  {
    slug: 'omniflow-ai-platform',
    client: 'OmniFlow AI',
    category: 'AI & Applications',
    image: 'omniflow',
    mark: (
      <path
        d="M16 16c-2.4-3.5-4.6-5.8-7.4-5.8a5.8 5.8 0 0 0 0 11.6c2.8 0 5-2.3 7.4-5.8s4.6-5.8 7.4-5.8a5.8 5.8 0 0 1 0 11.6c-2.8 0-5-2.3-7.4-5.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
      />
    ),
    badge: styles.indigoBadge,
  },
  {
    slug: 'pulse-ev-mobility',
    client: 'Pulse EV',
    category: 'App Development',
    image: 'pulse',
    mark: <path d="M17 5h10L19 15h5L10 28l3.3-10H8zm-12 9h4.5l-2 3H3zm-.6 7h6l-1.3 3H3z" />,
    badge: styles.amberBadge,
  },
];

function playCoverWipe(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cover = event.currentTarget;
  const wipe = cover.querySelector<SVGSVGElement>('[data-work-wipe]');
  if (!wipe || wipe.getAnimations().length) return;

  wipe.animate(
    [
      { transform: 'translate(51%, 67%) scale(.96, .94)', offset: 0 },
      { transform: 'translate(0%, 0%) scale(1.04, 1.07)', offset: .49 },
      { transform: 'translate(-13%, 2%) scale(1.03, 1.04)', offset: .61 },
      { transform: 'translate(-100%, 54%) scale(.98, .96)', offset: 1 },
    ],
    { duration: 1380, easing: 'cubic-bezier(.32, .22, .62, 1)' },
  );
}

function ProjectCard({ project }: { project: typeof projects[number] }) {
  const titleId = `work-${project.slug}`;
  const categoryId = `${titleId}-category`;
  const imageUrl = (width: number) => `/assets/projects/selected-work-${project.image}-${width}.webp`;

  return (
    <article className={project.badge} data-work-card={project.image}>
      <Link href="/projects" className={styles.projectLink} aria-labelledby={titleId} aria-describedby={categoryId}>
        <div className={styles.cover} data-work-cover onPointerEnter={playCoverWipe}>
          <img
            src={imageUrl(640)}
            srcSet={`${imageUrl(640)} 640w, ${imageUrl(1000)} 1000w`}
            sizes="(min-width: 1920px) 602px, (min-width: 1050px) 32vw, (min-width: 640px) 48vw, 96vw"
            alt=""
            loading="lazy"
            decoding="async"
          />
          <svg className={styles.wipe} data-work-wipe aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">
            <path d="M67 490C34 394 67 278 148 245 227 213 240 104 323 78 424 46 457 173 552 132 646 92 725 15 819 75 903 128 848 219 912 281 980 347 1008 437 951 503 893 570 942 635 944 711 948 791 914 862 835 878 755 894 715 959 630 936 561 917 523 879 438 918 344 961 259 988 187 921 116 855 159 769 99 709 23 633 92 564 67 490Z" />
          </svg>
        </div>
        <div className={styles.caption}>
          <span className={styles.badge} aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="currentColor">{project.mark}</svg>
          </span>
          <div>
            <h3 id={titleId} className={styles.projectTitle}>{project.client}</h3>
            <p id={categoryId} className={styles.category}>{project.category}</p>
          </div>
          <span className={styles.arrow} aria-hidden="true"><ArrowUpRight /></span>
        </div>
      </Link>
    </article>
  );
}

export function Two26Projects() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      section.querySelectorAll<HTMLElement>('[data-work-card]').forEach((card, index) => {
        const cover = card.querySelector('[data-work-cover]');
        gsap.fromTo(cover,
          {
            transformPerspective: 950,
            rotationX: 16,
            rotationY: index % 2 === 0 ? -12 : 12,
            scale: 0.93,
            y: 40,
          },
          {
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 100%',
              end: 'top 68%',
              scrub: 0.3,
            },
          },
        );
      });
    }, section);
    return () => media.revert();
  }, []);

  return (
    <section ref={sectionRef} id="work" className={styles.section} aria-labelledby="work-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Portfolio</p>
          <h2 id="work-title" className={styles.title}>Selected work<span>.</span></h2>
        </header>

        <div className={styles.grid}>
          {projects.map(project => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
        <div className={styles.archive}>
          <Two26Button to="/projects" variant="orange" className="!font-display !normal-case !tracking-tight !text-black">
            View all work
          </Two26Button>
        </div>
      </div>
    </section>
  );
}
