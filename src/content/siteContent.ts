/**
 * ALPHALINKX — Central Site Content
 * Shared brand metadata, service categories, and inquiry form options.
 */

export interface ServiceCategory {
  id: string;
  number: string;
  name: string;
  tagline: string;
  description: string;
  chips: string[];
  slug: string;
  objectType: 'search' | 'local' | 'ads' | 'dev' | 'social';
}

export const BRAND = {
  logo: { url: '/assets/alphalinkx-updated-logo.png', width: 1536, height: 470, alt: 'Alphalinkx' },
  name: 'ALPHALINKX',
  tagline: 'Growth, Linked.',
  est: 'EST. 2024',
  metaRow: '[ EST. 2024 ] [ SEO / AEO / GEO / WEB / ADS ] [ WORLDWIDE ]',
  email: 'growth@alphalinkx.com',
  location: 'San Francisco • New York • London • Remote Worldwide',
};

/**
 * 5 COMPREHENSIVE SERVICE CATEGORIES (Mega Menu & Services Listing)
 */
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'search-ai',
    number: '01',
    name: 'Search & AI Visibility',
    tagline: 'Dominating traditional algorithms and generative answer engines.',
    description: 'From classic Google Page 1 ranking to AI Overviews, Perplexity citations, and ChatGPT recommendations. We build unbreakable topical authority.',
    chips: ['Technical SEO', 'AEO (Answer Engine)', 'GEO (Generative Engine)', 'Topical Clustering', 'Core Web Vitals', 'Semantic Schemas'],
    slug: 'search-and-ai-visibility',
    objectType: 'search',
  },
  {
    id: 'local-growth',
    number: '02',
    name: 'Local Growth & GMB Dominance',
    tagline: 'Hyper-targeted regional supremacy for local enterprise & service brands.',
    description: 'Turn local search intent into booked appointments, phone calls, and foot traffic. We optimize Google Business Profiles and localized geo-grids.',
    chips: ['GMB 3-Pack Optimization', 'Geo-Grid Tracking', 'Review Generation Funnels', 'Local Citation Defense', 'Hyper-Local SEO', 'Multi-Location Scaling'],
    slug: 'local-growth-gmb',
    objectType: 'local',
  },
  {
    id: 'paid-media',
    number: '03',
    name: 'Paid Media & High-ROAS Ads',
    tagline: 'Targeted acquisition engines where every dollar returns multiples.',
    description: 'Scientific search arbitrage and social ad placement. Custom bid algorithms, negative keyword sculpting, and dynamic high-converting landing pages.',
    chips: ['Google Search Ads', 'Meta (Instagram & FB) Ads', 'Performance Max (PMax)', 'High-Converting Landing Pages', 'Omnichannel Retargeting', 'Server-Side Tracking'],
    slug: 'paid-media-google-ads',
    objectType: 'ads',
  },
  {
    id: 'web-development',
    number: '04',
    name: 'Website & Digital Engineering',
    tagline: 'Awwwards-caliber aesthetics backed by sub-second infrastructure.',
    description: 'We do not build generic page templates. We craft fast, 3D-accelerated, high-converting digital flagships on Next.js, React, and modern headless CMS stacks.',
    chips: ['Custom Next.js & React', 'Interactive Three.js & WebGL', 'Shopify Plus & E-Commerce', 'Headless CMS (Sanity/Payload)', 'Sub-Second Page Speeds', 'Custom API Integrations'],
    slug: 'website-development-engineering',
    objectType: 'dev',
  },
  {
    id: 'social-content',
    number: '05',
    name: 'Social Media & Content Systems',
    tagline: 'High-velocity creative formats that build cult-tier brand affinity.',
    description: 'Stop posting filler. We create thumb-stopping short-form videos, strategic thought leadership, and organic content calendars that convert followers into advocates.',
    chips: ['Short-Form Video (Reels/TikTok)', 'Content Calendars & Strategy', 'Executive Thought Leadership', 'Community Management', 'Brand Visual Identity', 'Viral Hook Frameworks'],
    slug: 'social-media-content-systems',
    objectType: 'social',
  },
];

/**
 * MULTI-STEP INQUIRY FORM OPTIONS
 */
export const FORM_OPTIONS = {
  interests: [
    'SEO Dominance',
    'AEO / GEO (AI Search)',
    'Website Development',
    'Google Ads & Paid Media',
    'GMB / Local Ranking',
    'Social Media Systems',
    'Full-Stack Growth Retainer',
    'Other / Custom Scope',
  ] as const,
  budgets: [
    '$1k – $3k (Starter Sprint)',
    '$3k – $7k (Core Growth)',
    '$7k – $15k (Scale Retainer)',
    '$15k+ (Enterprise Dominance)',
  ],
  referralSources: [
    'Google Search',
    'LinkedIn',
    'Instagram / Social',
    'ChatGPT / Perplexity',
    'Client Referral',
    'Other',
  ],
};
