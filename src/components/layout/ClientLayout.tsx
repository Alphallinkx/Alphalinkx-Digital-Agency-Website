'use client';

import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { GrainOverlay } from '../common/GrainOverlay';
import { ScrollProgressBar } from '../common/ScrollProgressBar';

function ScrollController() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    let frame: number | null = null;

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

    const syncMotion = () => {
      if (reducedMotion.matches) {
        cancelFrame();
        lenis?.destroy();
        lenis = null;
        return;
      }
      if (lenis) return;

      lenis = new Lenis({
        duration: 1.55,
        easing: progress => 1 - (1 - progress) ** 3,
        smoothWheel: true,
        wheelMultiplier: 0.75,
        syncTouch: true,
        stopInertiaOnNavigate: true,
        virtualScroll: ({ deltaX, deltaY, event }) => {
          if (event.defaultPrevented) return false;
          if (event.target instanceof Element && event.target.closest('textarea, select, [data-lenis-prevent], .site-header-menu')) return false;

          if (event instanceof WheelEvent) {
            if (event.ctrlKey || event.shiftKey || !event.cancelable || deltaY === 0) return false;
            // Clear queued travel in the old direction before applying a reversal.
            if (lenis && (lenis.targetScroll - lenis.actualScroll) * deltaY < 0) stopMomentum();
          } else if (event instanceof TouchEvent) {
            if (event.touches.length > 1 || Math.abs(deltaX) > Math.abs(deltaY)) return false;
            if (event.type === 'touchmove' && !event.cancelable) return false;
          } else {
            return true;
          }
          if (deltaY !== 0) startFrames();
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
    document.addEventListener('click', handleAnchorClick, { capture: true });
    document.addEventListener('pointerdown', stopMomentum, { passive: true });
    document.addEventListener('keydown', stopMomentum);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      reducedMotion.removeEventListener('change', syncMotion);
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
      <GrainOverlay />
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
