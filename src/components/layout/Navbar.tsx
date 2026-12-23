'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChartNoAxesColumnIncreasing, ChevronDown, ChevronRight, Code, Layers, MapPin, Menu, Search } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../content/siteContent';
import { Two26Button } from '../common/Two26Button';
import { Logo } from '../common/Logo';

const workLink = { title: 'Work', href: '/#work' };
const aboutLink = { title: 'About', href: '/#about' };
const processLink = { title: 'Process', href: '/about#process' };
const faqLink = { title: 'FAQ', href: '/#faq' };
const navigation: { title: string; href?: string }[] = [workLink, { title: 'Services' }, aboutLink, processLink, faqLink];
const mobileSecondaryNavigation = [processLink, aboutLink, faqLink];

const serviceIcons = {
  search: Search,
  local: MapPin,
  ads: ChartNoAxesColumnIncreasing,
  dev: Code,
  social: Layers,
};

const navLink = 'inline-flex min-h-11 items-center font-display text-[15px] font-bold tracking-tight text-black transition-colors hover:text-[#ad3300] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ad3300] xl:text-base';
const desktopServiceLink = 'group flex h-full min-w-0 flex-col gap-3 rounded-xl px-3 py-3 font-display text-[clamp(1.0625rem,1.15vw,1.375rem)] font-bold leading-tight tracking-[-0.035em] text-[#17120e] transition-colors hover:bg-[#fff0e6] focus-visible:bg-[#fff0e6] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ad3300] motion-reduce:transition-none xl:px-4 xl:py-4';
const actionButton = 'min-h-11 !gap-1.5 !py-1 !pl-2.5 lg:!gap-2 lg:!pl-3 !pr-1.5 !font-display !text-[13px] !normal-case !tracking-tight xl:!pl-4 xl:!text-[14px]';
const mobileNavFocus = 'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ad3300]';
const mobileNavRow = `flex min-h-[53px] min-w-0 w-full items-center justify-between rounded-full border border-[#ead8cd] bg-[#fcf0e8] px-[22px] text-left font-display text-2xl font-extrabold leading-none tracking-[-0.04em] text-[#10100e] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition-colors duration-300 hover:border-[#edc2ab] hover:bg-[#feeadc] motion-reduce:transition-none ${mobileNavFocus}`;
const mobileSocialLink = 'grid size-[46px] place-items-center rounded-[18px] border border-[#ead8cd] text-[#25211c] transition-colors hover:border-[#ffc19b] hover:bg-[#ffe5d3] hover:text-[#b94200]';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isDesktopServicesOpen, setIsDesktopServicesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [areMobileServicesOpen, setAreMobileServicesOpen] = useState(false);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const desktopServices = useRef<HTMLDivElement>(null);
  const desktopServicesButton = useRef<HTMLButtonElement>(null);
  const desktopServicesPanel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const isMenuOpen = isMobileMenuOpen || isDesktopServicesOpen;

  useLayoutEffect(() => {
    if (!isMenuOpen) return;
    const root = document.documentElement;
    root.setAttribute('data-site-menu-open', '');
    return () => root.removeAttribute('data-site-menu-open');
  }, [isMenuOpen]);

  useLayoutEffect(() => {
    const button = desktopServicesButton.current;
    const panel = desktopServicesPanel.current;
    if (!isDesktopServicesOpen || !button || !panel) return;

    const alignTip = () => {
      const { left, width } = button.getBoundingClientRect();
      const panelLeft = panel.getBoundingClientRect().left;
      panel.style.setProperty('--desktop-services-tip-x', `${left + width / 2 - panelLeft}px`);
    };

    alignTip();
    const resize = new ResizeObserver(alignTip);
    resize.observe(button);
    resize.observe(panel);
    return () => resize.disconnect();
  }, [isDesktopServicesOpen]);

  useEffect(() => {
    let turningPoint = Math.max(0, window.scrollY);
    let scrolled = turningPoint > 24;
    let hidden = false;
    setIsScrolled(scrolled);
    setIsHidden(false);

    const updateScrollState = () => {
      const scrollY = Math.max(0, window.scrollY);
      const pastTop = scrollY > 24;
      if (scrolled !== pastTop) {
        scrolled = pastTop;
        setIsScrolled(scrolled);
      }

      // Accumulate travel from the last high or low point so small reversals
      // do not restart the header transition.
      turningPoint = !pastTop ? scrollY : hidden
        ? Math.max(turningPoint, scrollY)
        : Math.min(turningPoint, scrollY);
      const hide = pastTop && (hidden ? turningPoint - scrollY < 18 : scrollY - turningPoint >= 28);
      if (hide === hidden) return;
      turningPoint = scrollY;
      hidden = hide;
      setIsHidden(hidden);
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, [pathname]);

  useEffect(() => {
    setIsDesktopServicesOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeMenus = () => {
      setIsDesktopServicesOpen(false);
      setIsMobileMenuOpen(false);
    };
    desktop.addEventListener('change', closeMenus);
    return () => desktop.removeEventListener('change', closeMenus);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isMobileMenuOpen) mobileMenuButton.current?.focus({ preventScroll: true });
        if (isDesktopServicesOpen) desktopServicesButton.current?.focus({ preventScroll: true });
        setIsDesktopServicesOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !desktopServices.current?.contains(event.target)) {
        setIsDesktopServicesOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    if (isDesktopServicesOpen) document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isMenuOpen, isMobileMenuOpen, isDesktopServicesOpen]);

  return (
    <>
      <header
        className="site-header fixed inset-x-0 top-0 z-50"
        data-home={pathname === '/'}
        data-scrolled={isScrolled}
        data-hidden={isHidden && !isMenuOpen}
      >
        <div className="grid h-full w-full grid-cols-[minmax(var(--mobile-header-side),1fr)_minmax(0,max-content)_minmax(var(--mobile-header-side),1fr)] items-center gap-1 px-3 [--mobile-header-side:clamp(6.5rem,calc(4rem+12vw),6.875rem)] sm:gap-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-8 xl:px-10">
          <nav aria-label="Main navigation" className="hidden items-center gap-3 lg:flex xl:gap-5">
            {navigation.map(({ title, href }) => (
              href ? (
                <Link className={`${navLink} rounded-md`} key={title} href={href} onClick={() => setIsDesktopServicesOpen(false)}>
                  {title}
                </Link>
              ) : (
                <div
                  key={title}
                  ref={desktopServices}
                  onBlur={({ currentTarget, relatedTarget }) => {
                    if (relatedTarget && !currentTarget.contains(relatedTarget)) setIsDesktopServicesOpen(false);
                  }}
                >
                  <button
                    ref={desktopServicesButton}
                    type="button"
                    className={`${navLink} gap-1.5 rounded-md hover:!shadow-none motion-reduce:transition-none`}
                    aria-expanded={isDesktopServicesOpen}
                    aria-controls="services-menu"
                    onClick={() => setIsDesktopServicesOpen((open) => !open)}
                  >
                    {title}
                    <ChevronDown size={14} aria-hidden="true" className={`transition-transform duration-200 motion-reduce:transition-none ${isDesktopServicesOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <div ref={desktopServicesPanel} id="services-menu" role="group" aria-label="Services" data-open={isDesktopServicesOpen} inert={!isDesktopServicesOpen} className="site-desktop-services-panel">
                    <div className="site-desktop-services-popover">
                      <span aria-hidden="true" className="site-desktop-services-notch" />
                      <div className="site-desktop-services-surface" data-lenis-prevent>
                        <ul className="site-desktop-services-grid grid p-3 xl:p-4">
                          {SERVICE_CATEGORIES.map((cat) => {
                            const Icon = serviceIcons[cat.objectType];
                            return (
                              <li key={cat.id} className="relative min-w-0 px-1 before:pointer-events-none before:absolute before:inset-y-3 before:left-0 before:w-px before:bg-[#eadcd3] first:before:hidden xl:px-2">
                                <Link href={`/services/${cat.slug}`} prefetch={isDesktopServicesOpen ? undefined : false} onClick={() => setIsDesktopServicesOpen(false)} className={desktopServiceLink}>
                                  <span aria-hidden="true" className="flex items-center justify-between gap-2">
                                    <span className="grid size-[clamp(2.75rem,3.5vw,3.5rem)] shrink-0 place-items-center rounded-2xl border border-[#efd8c8] bg-[#fff2e7] text-[var(--brand-orange)] shadow-[0_1px_2px_rgba(95,48,19,0.08)]">
                                      <Icon className="size-[clamp(1.5rem,1.8vw,2rem)]" strokeWidth={2.2} />
                                    </span>
                                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#ffdac3] bg-[#ffe8da] text-[var(--brand-orange)] transition-colors group-hover:border-[var(--brand-orange)] group-hover:bg-[var(--brand-orange)] group-hover:text-white motion-reduce:transition-none xl:size-9">
                                      <ArrowRight className="size-[18px]" strokeWidth={2.5} />
                                    </span>
                                  </span>
                                  <span className="whitespace-nowrap">{cat.name}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )
            ))}
          </nav>

          <button
            ref={mobileMenuButton}
            type="button"
            className="grid size-11 place-items-center justify-self-start rounded-full text-black hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ab3800] lg:hidden"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            <Menu className="site-mobile-menu-icon" size={23} aria-hidden="true" />
          </button>

          <Logo className="min-w-0 max-w-full justify-self-center max-lg:-translate-x-1" />

          <div className="flex items-center justify-self-end gap-2 xl:gap-3">
            <Two26Button
              to="/contact"
              variant="black"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`${actionButton} max-lg:min-h-[38px] max-lg:w-[var(--mobile-header-side)] max-lg:!gap-[3px] max-lg:!pl-2 max-lg:!pr-1 max-lg:!text-[11px] max-lg:[&>[aria-hidden]]:!size-5 max-lg:[&_[data-cta-arrow]]:size-3 max-[375px]:!pl-[7px] max-[375px]:!text-[10.5px]`}
            >
              Start a Project
            </Two26Button>
            <div className="hidden lg:block">
              <Two26Button to="/client-portal" variant="cream" className={actionButton}>Client Portal</Two26Button>
            </div>
          </div>
        </div>
      </header>

      <div aria-hidden="true" data-open={isDesktopServicesOpen} className="site-desktop-services-backdrop fixed inset-0 z-40 hidden bg-[#fdf0e9]/45 backdrop-blur-[2px] lg:block" />

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        className="site-header-menu site-mobile-menu fixed inset-0 z-40 bg-[#fdf3ec] [--menu-origin-x:2.125rem] sm:[--menu-origin-x:2.625rem] lg:hidden"
        data-open={isMobileMenuOpen}
        inert={!isMobileMenuOpen}
      >
        <div className="site-mobile-menu-content no-scrollbar mx-auto flex h-full w-full max-w-xl flex-col gap-[1.2em] overflow-x-hidden overflow-y-auto overscroll-y-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2.5 min-[375px]:px-6 sm:px-8">
          <div className="flex shrink-0 flex-col gap-2.5">
            <a href={workLink.href} onClick={() => setIsMobileMenuOpen(false)} className={mobileNavRow}>
              {workLink.title}
              <ChevronRight aria-hidden="true" size={18} strokeWidth={2.5} className="shrink-0 text-[#6d5143]" />
            </a>

            <div>
              <div
                data-expanded={areMobileServicesOpen}
                className={`${mobileNavRow} !px-0 data-[expanded=true]:border-[#ffbc93] data-[expanded=true]:bg-[#ffe5d3]`}
              >
                <Link href="/services" onClick={() => setIsMobileMenuOpen(false)} className={`flex flex-1 items-center self-stretch rounded-l-full pl-[22px] ${mobileNavFocus}`}>
                  Services
                </Link>
                <button
                  type="button"
                  aria-label={areMobileServicesOpen ? 'Collapse services' : 'Expand services'}
                  aria-expanded={areMobileServicesOpen}
                  aria-controls="mobile-services"
                  onClick={() => setAreMobileServicesOpen((open) => !open)}
                  className={`relative grid w-16 shrink-0 place-items-center self-stretch rounded-r-full text-[#6d5143] before:pointer-events-none before:absolute before:left-0 before:top-1/2 before:h-5 before:w-px before:-translate-y-1/2 before:bg-[#e9d0c1] hover:text-[#a93800] hover:!shadow-none ${mobileNavFocus}`}
                >
                  <ChevronDown aria-hidden="true" size={18} strokeWidth={2.5} className="site-mobile-services-chevron" />
                </button>
              </div>

              <div
                id="mobile-services"
                inert={!areMobileServicesOpen}
                data-open={areMobileServicesOpen}
                className="site-mobile-services"
              >
                <div className="site-mobile-services-panel">
                  <div className="site-mobile-services-list px-3 pb-[var(--mobile-services-bottom)] pt-[var(--mobile-services-top)] min-[375px]:px-[23px]">
                    {SERVICE_CATEGORIES.map((cat) => {
                      const Icon = serviceIcons[cat.objectType];
                      return (
                        <Link
                          key={cat.id}
                          href={`/services/${cat.slug}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="grid min-h-[var(--mobile-service-row-height)] grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 border-b border-[#f0e1d7] py-0.5 text-[clamp(0.875rem,3.8vw,1rem)] font-semibold leading-tight tracking-[-0.025em] text-[#10100e] last:border-b-0 hover:text-[#a93800] min-[400px]:gap-4"
                        >
                          <span className="grid size-[38px] place-items-center rounded-[12px] border border-[#ffe1ca] bg-gradient-to-br from-[#ffecd9] to-[#ffddc3] text-[#e95500]">
                            <Icon aria-hidden="true" size={20} strokeWidth={2.5} />
                          </span>
                          <span>{cat.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {mobileSecondaryNavigation.map(({ title, href }) => (
              <a key={href} href={href} onClick={() => setIsMobileMenuOpen(false)} className={mobileNavRow}>
                {title}
                <ChevronRight aria-hidden="true" size={18} strokeWidth={2.5} className="shrink-0 text-[#6d5143]" />
              </a>
            ))}
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2 border-t border-[#ead8cd] pt-[1.2em]">
            <Two26Button
              to="/client-portal"
              variant="cream"
              onClick={() => setIsMobileMenuOpen(false)}
              className="min-h-[46px] !gap-2 !py-1 !pl-[17px] !pr-[5px] !font-sans !text-[15px] !normal-case !tracking-tight [&>[aria-hidden]]:!size-[33px] [&_[data-cta-arrow]]:!size-4"
            >
              Client Portal
            </Two26Button>
            <div className="flex flex-wrap justify-center gap-3 min-[375px]:gap-4">
              <a
                href="https://linkedin.com/company/alphalinkx"
                target="_blank"
                rel="noopener noreferrer"
                className={mobileSocialLink}
                aria-label="LinkedIn"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="https://instagram.com/alphalinkx"
                target="_blank"
                rel="noopener noreferrer"
                className={mobileSocialLink}
                aria-label="Instagram"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://github.com/alphalinkx"
                target="_blank"
                rel="noopener noreferrer"
                className={mobileSocialLink}
                aria-label="GitHub"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
              </a>
              <a
                href="https://x.com/alphalinkx"
                target="_blank"
                rel="noopener noreferrer"
                className={mobileSocialLink}
                aria-label="X (Twitter)"
              >
                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};
