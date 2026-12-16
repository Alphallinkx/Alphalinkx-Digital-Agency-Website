'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { easeInOut, scroll } from 'motion';
import { useInView } from 'motion/react';
import { ArrowRight, ArrowUp, Instagram, Linkedin, Mail, MessageCircle, Youtube } from 'lucide-react';
import { BRAND } from '../../content/siteContent';
import styles from './two26-footer.module.css';

const FooterWave = dynamic(() => import('../home/WhyChooseWaveBackground'), { ssr: false });

const linkGroups = [
  {
    heading: 'Quick Links',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/#about' },
      { label: 'Services', href: '/#services' },
      { label: 'Case Studies', href: '/#work' },
      { label: '4-Node Process', href: '/about#process' },
      { label: 'FAQs', href: '/#faq' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  {
    heading: 'Services',
    links: [
      { label: 'Search & AI Visibility', href: '/services/seo' },
      { label: 'Website Development', href: '/services/website-development' },
      { label: 'GMB & Local Dominance', href: '/services/local-dominance-gmb' },
      { label: 'Paid Media & High-ROAS', href: '/services/digital-marketing' },
      { label: 'Full-Stack Retainer', href: '/#free-audit' },
    ],
    more: { label: 'View All Services', href: '/services' },
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms-of-service' },
      { label: 'Cookie Policy', href: '/privacy-policy#cookies' },
      { label: 'Service Commitments', href: '/terms-of-service#service-commitments' },
      { label: 'Data Requests', href: '/privacy-policy#data-requests' },
    ],
  },
];

export function Two26Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const prepareWave = useInView(footerRef, { once: true, margin: '0px 0px 1200px 0px' });

  useEffect(() => {
    if (CSS.supports('animation-timeline', '--footer-entrance') &&
        CSS.supports('animation-range', 'entry-crossing 40% entry-crossing 100%')) return;
    const footer = footerRef.current;
    const wordmark = wordmarkRef.current;
    if (!footer || !wordmark) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let unsubscribe: (() => void) | undefined;
    const syncMotion = () => {
      unsubscribe?.();
      if (reducedMotion.matches) {
        wordmark.style.removeProperty('transform');
        return;
      }

      unsubscribe = scroll(progress => {
        const eased = easeInOut(Math.min(1, Math.max(0, (progress - 0.4) / 0.6)));
        wordmark.style.transform = `translateY(${40 * (1 - eased)}px) scaleY(${0.85 + 0.15 * eased})`;
      }, { target: footer, offset: ['start end', 'end end'] });
    };
    syncMotion();
    reducedMotion.addEventListener('change', syncMotion);
    return () => {
      reducedMotion.removeEventListener('change', syncMotion);
      unsubscribe?.();
    };
  }, []);

  const scrollToTop = () => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  };

  return (
    <footer ref={footerRef} className={styles.footer}>
      <div className={styles.surface}>
        {prepareWave && (
          <div className={styles.wave}>
            <FooterWave palette="orange" opacity={0.9} />
          </div>
        )}
        <div className={styles.columns}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo} aria-label="Alphalinkx home">
              <Image src="/assets/alphalinkx-white-logo.png" alt="" width={1024} height={313} sizes="(min-width: 640px) 210px, 180px" />
            </Link>
            <p>
              We build high-performance websites, improve visibility in AI search, and run paid campaigns
              that help businesses attract more customers.
            </p>
            <ul className={styles.socials} aria-label="Alphalinkx social profiles">
              <li>
                <a href="https://linkedin.com/company/alphalinkx" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                  <Linkedin aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://x.com/alphalinkx" aria-label="X" target="_blank" rel="noopener noreferrer">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </li>
              <li>
                <a href="https://instagram.com/alphalinkx" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                  <Instagram aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://youtube.com/@alphalinkx" aria-label="YouTube" target="_blank" rel="noopener noreferrer">
                  <Youtube aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {linkGroups.map(({ heading, links, more }) => (
            <div key={heading} className={styles.column}>
              <h2>{heading}</h2>
              <ul className={styles.links}>
                {links.map(({ label, href }) => (
                  <li key={label}><Link href={href}>{label}</Link></li>
                ))}
                {more && (
                  <li><Link href={more.href} className={styles.more}>{more.label} <ArrowRight aria-hidden="true" /></Link></li>
                )}
              </ul>
            </div>
          ))}

          <div className={`${styles.column} ${styles.contact}`}>
            <h2>Contact Us</h2>
            <ul>
              <li>
                <Link href="/contact" className={styles.contactLink}>
                  <span className={styles.contactIcon}><MessageCircle aria-hidden="true" /></span>
                  <span>
                    <span className={styles.contactLabel}>Project inquiries</span>
                    <strong>Start an inquiry</strong>
                  </span>
                </Link>
              </li>
              <li>
                <a href={`mailto:${BRAND.email}`} className={styles.contactLink}>
                  <span className={styles.contactIcon}><Mail aria-hidden="true" /></span>
                  <span>
                    <span className={styles.contactLabel}>Email</span>
                    <strong>{BRAND.email}</strong>
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.wordmark} aria-hidden="true">
          <div ref={wordmarkRef} className={styles.wordmarkMotion}>
            <span className={styles.wordmarkText}>{BRAND.name}</span>
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={styles.bottomInner}>
          <p className={styles.copyright}>2026 <strong>Alphalinkx</strong> © All Rights Reserved</p>
          <div className={styles.bottomLinks}>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/terms-of-service">Terms</Link>
            <button type="button" onClick={scrollToTop}>
              Back to Top <ArrowUp aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Two26Footer;
