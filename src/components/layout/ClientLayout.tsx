'use client';

import React, { useEffect } from 'react';
import type Lenis from 'lenis';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgressBar } from '../common/ScrollProgressBar';

function ScrollController() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(any-pointer: fine)');
    let lenis: Lenis | null = null;
    let frame: number | null = null;
    let disposed = false;

    const needsLenis = () => !disposed && !reducedMotion.matches && finePointer.matches;

    const cancelFrame = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };

    const tick = (time: number) => {
      frame = null;
      if (!lenis || document.hidden) return;

      lenis.raf(time);
      if (lenis.isScrolling === 'smooth') frame = requestAnimationFrame(tick);
    };

    const startFrames = () => {
      if (!lenis || frame !== null || document.hidden) return;
      lenis.time = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stopMomentum = () => {
      if (lenis?.isScrolling !== 'smooth') return;
      lenis.scrollTo(lenis.actualScroll, { immediate: true });
    };

    const syncMotion = async () => {
      if (!needsLenis()) {
        cancelFrame();
        lenis?.destroy();
        lenis = null;
        return;
      }
      if (lenis) return;

      const { default: LenisController } = await import('lenis').catch(() => ({ default: null }));
      if (!LenisController || lenis || !needsLenis()) return;

      lenis = new LenisController({
        duration: 1.55,
        easing: progress => 1 - (1 - progress) ** 3,
        smoothWheel: true,
        wheelMultiplier: 0.75,
        stopInertiaOnNavigate: true,
        virtualScroll: ({ deltaY, event }) => {
          if (!(event instanceof WheelEvent)) return false;
          if (document.documentElement.hasAttribute('data-site-menu-open')) return false;
          if (event.defaultPrevented) return false;
          if (event.target instanceof Element && event.target.closest('textarea, select, [data-lenis-prevent], .site-header-menu')) return false;
          if (event.ctrlKey || event.shiftKey || !event.cancelable || deltaY === 0) return false;
          // Clear queued travel in the old direction before applying a reversal.
          if (lenis && (lenis.targetScroll - lenis.actualScroll) * deltaY < 0) stopMomentum();
          startFrames();
          return true;
        },
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) cancelFrame();
      else if (lenis?.isScrolling === 'smooth') startFrames();
    };

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || !link.hash || link.hasAttribute('download')) return;
      if (link.target && link.target !== '_self') return;
      if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;

      let id: string;
      try {
        id = decodeURIComponent(link.hash.slice(1));
      } catch {
        return;
      }
      const section = document.getElementById(id);
      if (!section) return;

      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      if (lenis) {
        lenis.scrollTo(section);
        if (lenis.isScrolling === 'smooth') startFrames();
      } else {
        section.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      }
    };

    syncMotion();
    reducedMotion.addEventListener('change', syncMotion);
    finePointer.addEventListener('change', syncMotion);
    document.addEventListener('click', handleAnchorClick, { capture: true });
    document.addEventListener('pointerdown', stopMomentum, { passive: true });
    document.addEventListener('keydown', stopMomentum);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      disposed = true;
      reducedMotion.removeEventListener('change', syncMotion);
      finePointer.removeEventListener('change', syncMotion);
      document.removeEventListener('click', handleAnchorClick, { capture: true });
      document.removeEventListener('pointerdown', stopMomentum);
      document.removeEventListener('keydown', stopMomentum);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelFrame();
      lenis?.destroy();
    };
  }, []);

  return null;
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollController />
      <ScrollProgressBar />

      <div className="flex flex-col min-h-screen bg-[#F8EEE8] text-[#000000] antialiased selection:bg-[#FF5400] selection:text-white">
        <Navbar />

        <div className="flex-1 flex flex-col">
          {children}
        </div>

        <Footer />
      </div>
    </>
  );
}
