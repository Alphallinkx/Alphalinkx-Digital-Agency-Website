"use client";

import { useEffect, useRef } from "react";
import "./chain-ribbon.css";

type Icon = "seo" | "aeo" | "geo" | "gbp" | "web" | "ads" | "ai" | "social" | "rank";
const defaultItems: [string, Icon][] = [
  ["Technical SEO", "seo"], ["Answer engines · AEO", "aeo"], ["AI search · GEO", "geo"],
  ["Google Business Profile", "gbp"], ["Websites that convert", "web"], ["Google Ads", "ads"],
  ["AI automation", "ai"], ["Social media", "social"], ["Local rankings", "rank"],
];

type Props = {
  /** Chips on the chain: [label, icon] */
  items?: [string, Icon][];
  /** Speed along the arch in px/s at desktop size (default 64). Scales with screen width. */
  speed?: number;
  className?: string;
};

export default function ServiceChainRibbon({ items, speed, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const serviceItems = items?.length ? items : defaultItems;

  useEffect(() => {
    const viewport = ref.current;
    if (!viewport) return;

    let disposed = false;
    let cleanUp: (() => void) | undefined;
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearby.disconnect();
      void import('./chainRibbonEngine').then(({ initChainRibbon }) => {
        if (!disposed) cleanUp = initChainRibbon(viewport, { items: serviceItems, speed });
      }, () => {
        // The service list remains available if the decorative ribbon cannot load.
      });
    }, { rootMargin: '500px 0px' });
    nearby.observe(viewport);

    return () => {
      disposed = true;
      nearby.disconnect();
      cleanUp?.();
    };
  }, [serviceItems, speed]);

  return (
    <section className={`cr cr-section ${className}`} aria-label="Our services">
      <ul className="cr-sr" role="list">
        {serviceItems.map(([label, icon], index) => (
          <li key={`${icon}-${index}`}>{label}</li>
        ))}
      </ul>
      <div ref={ref} className="cr cr-viewport" aria-hidden="true" />
    </section>
  );
}
