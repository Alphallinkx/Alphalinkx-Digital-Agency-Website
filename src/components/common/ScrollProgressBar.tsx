'use client';

import React, { useEffect, useRef } from 'react';

export const ScrollProgressBar: React.FC = () => {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) return;

    let frame: number | null = null;
    let scrollRange = 0;
    const updateProgress = () => {
      frame = null;
      const progress = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
      fill.style.transform = `scaleX(${progress})`;
    };

    const queueProgress = () => {
      if (frame === null) frame = requestAnimationFrame(updateProgress);
    };

    const updateRange = () => {
      scrollRange = document.documentElement.scrollHeight - window.innerHeight;
      queueProgress();
    };

    const resize = new ResizeObserver(updateRange);
    resize.observe(document.body);
    updateRange();
    window.addEventListener('scroll', queueProgress, { passive: true });
    window.addEventListener('resize', updateRange, { passive: true });

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', queueProgress);
      window.removeEventListener('resize', updateRange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[99] pointer-events-none bg-transparent"
    >
      <div
        ref={fillRef}
        className="h-full bg-gradient-to-r from-[#FF5A1F] via-[#FF8A3D] to-[#FFA768] transition-transform duration-75 ease-out origin-left shadow-[0_0_12px_rgba(255,90,31,0.8)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
