'use client';

import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const ABOUT_TEXT =
  'Good businesses deserve to be seen. We bring creativity, technology and strategy together to build meaningful digital experiences that attract the right people and drive real business growth. Because looking good is only the beginning.';

const ABOUT_WORDS = ABOUT_TEXT.split(' ');
const TO_ORANGE_DURATION = 0.35;
const TO_BLACK_DURATION = 0.65;
const LETTER_DURATION = TO_ORANGE_DURATION + TO_BLACK_DURATION;
const TEXT_DURATION = 6;
const LABEL_STYLE = 'z-20 rounded-full px-2 py-2 font-display text-xs font-bold uppercase leading-tight tracking-normal shadow-sm sm:px-3 sm:tracking-wide lg:absolute lg:px-6 lg:py-2.5 lg:text-base lg:leading-tight';

const LABEL_REVEALS = {
  creativity: { progress: 0.27, x: -32, y: 12, fromRotation: -8, rotation: 5 },
  growth: { progress: 0.78, x: 32, y: -12, fromRotation: 8, rotation: -4 },
  beginning: { progress: 1, x: 24, y: 4, fromRotation: 6, rotation: 2 },
} as const;

export const Two26AboutPinned: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    const para = paraRef.current;

    if (!section || !para) return;

    const letters = Array.from(para.querySelectorAll('.about-letter'));
    const labels = section.querySelectorAll<HTMLElement>('[data-reveal-label]');
    const reveals = Array.from(labels).flatMap((label) => {
      const word = label.dataset.revealLabel as keyof typeof LABEL_REVEALS;
      const lastLetter = para.querySelector(`[data-reveal-word="${word}"]`)?.lastElementChild;
      return lastLetter ? [{ label, index: letters.indexOf(lastLetter), ...LABEL_REVEALS[word] }] : [];
    });
    // Set the pace between trigger words while keeping every letter in reading order.
    const milestones = [
      { index: 0, time: 0 },
      ...reveals.map(({ index, progress }) => ({ index, time: progress * TEXT_DURATION - LETTER_DURATION })),
    ];
    const letterStart = (index: number) => {
      const nextIndex = milestones.findIndex((milestone, i) => i > 0 && index <= milestone.index);
      if (nextIndex === -1) return TEXT_DURATION - LETTER_DURATION;
      const from = milestones[nextIndex - 1];
      const to = milestones[nextIndex];
      return gsap.utils.mapRange(from.index, to.index, from.time, to.time, index);
    };

    const viewport = gsap.matchMedia();
    viewport.add('(prefers-reduced-motion: no-preference)', () => {
      const pinStart = () => {
        const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--site-header-height'));
        const topPadding = parseFloat(getComputedStyle(section).paddingTop);
        return gsap.utils.clamp(
          headerHeight - topPadding,
          headerHeight,
          window.innerHeight - section.offsetHeight,
        );
      };
      const revealDistance = () => Math.round(gsap.utils.clamp(620, 1100, window.innerHeight * 1.1));
      gsap.set(letters, { color: '#ffa57d' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: () => `top ${pinStart()}px`,
          end: () => `+=${revealDistance()}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.25,
          anticipatePin: 1,
        },
      });

      tl.to(letters, {
        keyframes: [
          { color: '#ff5400', duration: TO_ORANGE_DURATION, ease: 'sine.inOut' },
          { color: '#000000', duration: TO_BLACK_DURATION, ease: 'sine.inOut' },
        ],
        stagger: letterStart,
      }, 0);

      reveals.forEach(({ label, index, x, y, fromRotation, rotation }) => {
        tl.fromTo(
          label,
          { x, y, rotation: fromRotation, autoAlpha: 0 },
          { x: 0, y: 0, rotation, autoAlpha: 1, duration: 0.4, ease: 'power2.out' },
          letterStart(index) + LETTER_DURATION,
        );
      });
    }, section);

    return () => viewport.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="two26-about relative w-full overflow-hidden py-[var(--home-section-padding-block)] select-none"
    >
      <div className="relative z-10 w-full max-w-[1480px] mx-auto px-[var(--home-section-gutter,48px)] flex flex-col items-center text-center">
        {/* Eyebrow Label */}
        <h2 className="section-eyebrow">
          A bit about us
        </h2>

        {/* Pinned Kinetic Statement */}
        <div className="two26-about-statement relative w-full md:mt-7">
          <div className="two26-about-top-labels mb-3 flex items-center justify-between gap-2 lg:mb-0">
            <div
              data-reveal-label="creativity"
              className={`${LABEL_STYLE} bg-[#FF5400] text-white lg:-top-14 lg:left-0`}
            >
              Creative by nature
            </div>
            <div
              data-reveal-label="growth"
              className={`${LABEL_STYLE} ml-auto bg-black text-white lg:-top-12 lg:right-0`}
            >
              Engineered to grow
            </div>
          </div>

          <p
            ref={paraRef}
            aria-hidden="true"
            className="font-display font-bold text-[clamp(28px,min(10.5vw,4.9svh),46px)] leading-[1.03] tracking-[-0.03em] text-black max-md:text-pretty md:text-[clamp(32px,7svh,49px)] md:leading-[1.08] lg:text-[clamp(46px,8.8svh,64px)] xl:text-[80px]"
          >
            {ABOUT_WORDS.map((word, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && ' '}
                <span className="inline-block whitespace-nowrap" data-reveal-word={word.replace(/[,.]$/, '')}>
                  {Array.from(word, (letter, index) => (
                    <span key={index} className="about-letter">{letter}</span>
                  ))}
                </span>
              </React.Fragment>
            ))}
          </p>
          <p className="sr-only">{ABOUT_TEXT}</p>
          <div
            data-reveal-label="beginning"
            className={`${LABEL_STYLE} mt-1 ml-auto w-fit border border-[#DAD1CC] bg-[#FDF8F5] text-black lg:top-full lg:right-14`}
          >
            Never ordinary
          </div>
        </div>
      </div>
    </section>
  );
};

export default Two26AboutPinned;
