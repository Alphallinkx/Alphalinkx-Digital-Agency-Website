"use client";

import { useEffect, useRef } from "react";
import { defaultItems, initChainRibbon } from "./chainRibbonEngine";
import "./chain-ribbon.css";

type Icon = "seo" | "aeo" | "geo" | "gbp" | "web" | "ads" | "ai" | "social" | "rank";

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
    if (!ref.current) return;
    return initChainRibbon(ref.current, { items: serviceItems, speed });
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
