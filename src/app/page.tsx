import type { Metadata } from 'next';
import React from 'react';
import { Two26Hero } from '@/components/two26/Two26Hero';
import { Two26AboutPinned } from '@/components/two26/Two26AboutPinned';
import { Two26Diagnosis } from '@/components/two26/Two26Diagnosis';
import ServiceChainRibbon from '@/components/chain-ribbon/ServiceChainRibbon';
import { Two26Projects } from '@/components/two26/Two26Projects';
import { Two26Services } from '@/components/two26/Two26Services';
import { Two26Results } from '@/components/two26/Two26Results';
import { Two26Testimonials } from '@/components/two26/Two26Testimonials';
import { Two26Faq } from '@/components/two26/Two26Faq';
import { InquirySection } from '@/components/home/InquirySection';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <main className="home-page w-full text-[#000000] overflow-x-clip selection:bg-[#FF5400] selection:text-white">
      {/* 01. HERO: Looking Suspiciously Good -> BE THE ALPHA IN YOUR MARKET */}
      <Two26Hero />

      {/* 02. SERVICE CHAIN RIBBON */}
      <ServiceChainRibbon />

      {/* 03. ABOUT PINNED: Kinetic letter scrub + floating stickers */}
      <Two26AboutPinned />
      <Two26Diagnosis />

      {/* 04. SELECTED PROJECTS */}
      <Two26Projects />

      {/* 05. SERVICES: Scroll-linked service path */}
      <Two26Services />
      <Two26Results />

      {/* 06. TESTIMONIALS: 3D stacked card deck with organic rotation & shuffle */}
      <Two26Testimonials />

      {/* 07. FAQ: Things you might ask with dual magnetic offset */}
      <Two26Faq />

      {/* 08. MULTI-STEP KICKOFF INQUIRY SPRINT */}
      <InquirySection />
    </main>
  );
}
