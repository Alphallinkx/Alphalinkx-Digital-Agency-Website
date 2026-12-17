'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowLeft, ChartNoAxesColumnIncreasing, Check, CodeXml, Globe, Layers, MapPin, Megaphone, Share2, Sparkles, type LucideIcon } from 'lucide-react';
import { FORM_OPTIONS, BRAND } from '../../content/siteContent';
import { BrandButton } from '../common/BrandButton';
import { CountryPhoneInput } from '../common/CountryPhoneInput';
import { COUNTRIES } from '../../lib/countryPhoneData';
import styles from './inquiry-section.module.css';

const TOTAL_STEPS = 4;

const serviceRows = [
  FORM_OPTIONS.interests.slice(0, 3),
  FORM_OPTIONS.interests.slice(3, 5),
  FORM_OPTIONS.interests.slice(5, 7),
  FORM_OPTIONS.interests.slice(7),
];

const interestPresentation: Record<(typeof FORM_OPTIONS.interests)[number], { icon: LucideIcon; label?: string }> = {
  'SEO Dominance': { icon: Globe, label: 'Search Engine Optimization' },
  'AEO / GEO (AI Search)': { icon: Sparkles, label: 'AI Search Visibility' },
  'Website Development': { icon: CodeXml },
  'Google Ads & Paid Media': { icon: Megaphone },
  'GMB / Local Ranking': { icon: MapPin, label: 'Google Maps & Local SEO' },
  'Social Media Systems': { icon: Share2, label: 'Social Media Marketing' },
  'Full-Stack Growth Retainer': { icon: ChartNoAxesColumnIncreasing, label: 'Ongoing Growth Support' },
  'Other / Custom Scope': { icon: Layers, label: 'Other or Custom Project' },
};

type Interest = (typeof FORM_OPTIONS.interests)[number];
type ContactField = 'inquiry-name' | 'inquiry-email' | 'inquiry-description';

function RadioChoice({ name, value, checked, onChange, children }: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.choice}>
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      <span className={styles.radio} aria-hidden="true" />
      <span className={styles.choiceText}>{children}</span>
    </label>
  );
}

const steps = [
  { title: 'Which services do you need?', hint: 'Select all that apply, then choose Next.' },
  { title: 'What’s your project budget?', hint: 'Choose one budget range to continue.' },
  { title: 'Where can we reach you?', hint: 'Only your name and work email are required.' },
  { title: 'How did you hear about us?', hint: 'Optional. You can send your inquiry without selecting an answer.' },
];

export const InquirySection: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);

  const goToStep = (step: number) => {
    focusHeading.current = true;
    setDirection(step > currentStep ? 1 : -1);
    setCurrentStep(step);
  };

  // Form state
  const [interests, setInterests] = useState<Interest[]>([]);
  const [budget, setBudget] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState({ number: '', country: COUNTRIES[0], digits: '' });
  const [website, setWebsite] = useState('');
  const [message, setMessage] = useState('');
  const [referral, setReferral] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [contactError, setContactError] = useState<{ field: ContactField; message: string }>();

  useEffect(() => {
    if (!focusHeading.current || !headingRef.current) return;
    focusHeading.current = false;

    const heading = headingRef.current;
    heading.focus({ preventScroll: true });
    const bounds = heading.getBoundingClientRect();
    if (bounds.top < 80 || bounds.bottom > window.innerHeight) {
      heading.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [currentStep, isSuccess]);

  const showContactError = (field: ContactField, message: string) => {
    setContactError({ field, message });
    headingRef.current?.closest('form')?.querySelector<HTMLElement>(`#${field}`)?.focus();
  };

  const handleNextFromStep3 = () => {
    if (name.trim().length < 2) {
      showContactError('inquiry-name', 'Enter your full name to continue.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showContactError('inquiry-email', 'Enter a valid work email to continue.');
      return;
    }
    if (message.trim() && message.trim().length < 10) {
      showContactError('inquiry-description', 'Enter at least 10 characters or leave this field blank.');
      return;
    }
    setContactError(undefined);
    goToStep(4);
  };

  const toggleInterest = (option: Interest) => {
    setInterests(selected => selected.includes(option)
      ? selected.filter(value => value !== option)
      : [...selected, option]);
  };

  const submitInquiry = async () => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        name,
        email,
        phone: phone.number,
        company: website,
        service: FORM_OPTIONS.interests.filter(option => interests.includes(option)).join(', '),
        budget,
        timeline: referral || 'Immediate',
        description: message.trim() || `Referral source: ${referral || 'Direct'}. Selected budget: ${budget}`,
      };

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const response = await res.json().catch(() => null);
        throw new Error(response?.error || 'We couldn’t send your inquiry. Please try again or email us.');
      }

      focusHeading.current = true;
      setIsSuccess(true);

      if (!prefersReducedMotion) {
        void import('canvas-confetti').then(({ default: confetti }) =>
          confetti({
            particleCount: 80,
            spread: 90,
            origin: { y: 0.6 },
            colors: ['#FF5A1F', '#FF8A3D', '#FFFFFF'],
          })
        ).catch(() => {});
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('We couldn’t send your inquiry. Please email us.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    switch (currentStep) {
      case 1:
        if (interests.length) goToStep(2);
        break;
      case 2:
        if (budget) goToStep(3);
        break;
      case 3:
        handleNextFromStep3();
        break;
      case 4:
        void submitInquiry();
        break;
    }
  };

  const step = steps[currentStep - 1];
  const nextDisabled = (currentStep === 1 && interests.length === 0) || (currentStep === 2 && !budget);

  return (
    <section ref={sectionRef} id="contact" aria-labelledby="inquiry-heading" className={styles.section} data-motion-paused={!inView}>
      <svg width="1" height="1" className={styles.loopsLeft} aria-hidden="true">
        <g className="side-loop-drift">
          <ellipse cx="-52.5" cy="328" rx="189.5" ry="337" transform="rotate(145 -52.5 328)" pathLength="1" />
          <ellipse cx="-121" cy="598.5" rx="216" ry="192.5" transform="rotate(163 -121 598.5)" pathLength="1" />
        </g>
      </svg>
      <svg width="1" height="1" className={styles.loopsRight} aria-hidden="true">
        <g className="side-loop-drift">
          <ellipse cx="49" cy="468" rx="302" ry="185" transform="rotate(-33 49 468)" pathLength="1" />
          <ellipse cx="50.5" cy="702.5" rx="167.5" ry="166.5" pathLength="1" />
        </g>
      </svg>
      <div id="free-audit" className="absolute -top-24 left-0 pointer-events-none" aria-hidden="true" />

      <header className={styles.header}>
        <p className="section-eyebrow">Get a tailored strategy</p>
        <h2 id="inquiry-heading" className="font-section-heading">Let’s <span>link up.</span></h2>
        <p className={`section-supporting-text ${styles.intro}`}>
          Tell us what you’re working on, and we’ll put together a plan for your goals.
        </p>
      </header>

      <div className={styles.card}>
        {!isSuccess && (
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Inquiry progress"
            aria-valuemin={0}
            aria-valuemax={TOTAL_STEPS}
            aria-valuenow={currentStep}
            aria-valuetext={`Step ${currentStep} of ${TOTAL_STEPS}`}
          >
            <span style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }} />
          </div>
        )}

        {/* Success State */}
        {isSuccess ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#FF5400]/15 border border-[#FF5400] text-[#FF5400] font-bold text-2xl flex items-center justify-center mx-auto">
              ✓
            </div>
            <h3 ref={headingRef} tabIndex={-1} className={`${styles.focusHeading} font-display font-bold text-3xl sm:text-4xl text-[#000000]`}>
              Thanks for reaching out.
            </h3>
            <p className="font-sans text-[16px] text-[#333333] max-w-md mx-auto leading-[1.6]">
              We’ve received your inquiry and will contact you at <span className="text-[#000000] font-mono font-semibold">{email}</span> within 24 hours.
            </p>
            <div className="pt-6">
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold text-[#FF5400] hover:text-[#000000] uppercase tracking-[0.18em]"
              >
                <span>Need to reach us sooner? Email us</span>
                <span>→</span>
              </a>
            </div>
          </div>
        ) : (
          <motion.form
            key={currentStep}
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="inquiry-step-title"
            aria-describedby="inquiry-step-hint"
            aria-busy={isSubmitting}
            initial={!direction || prefersReducedMotion ? false : { x: direction * 16, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={styles.step}
          >
            <div className={styles.stepHeading}>
              <div>
                <h3 ref={headingRef} id="inquiry-step-title" tabIndex={-1} className={styles.focusHeading}>{step.title}</h3>
                <p id="inquiry-step-hint" className={styles.hint}>{step.hint}</p>
              </div>
              <span aria-hidden="true">Step {currentStep} of {TOTAL_STEPS}</span>
            </div>

            {currentStep === 1 && (
              <div className={styles.serviceOptions}>
                {serviceRows.map((row) => (
                  <div key={row[0]} className={styles.serviceRow}>
                    {row.map((option) => {
                      const { icon, label } = interestPresentation[option];
                      const selected = interests.includes(option);
                      const Icon = selected ? Check : icon;

                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleInterest(option)}
                          className={styles.option}
                        >
                          <Icon aria-hidden="true" />
                          <span>{label ?? option}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {currentStep === 2 && (
              <div className={styles.optionGrid}>
                {FORM_OPTIONS.budgets.map((option) => {
                  const [range, tier] = option.split(' (');

                  return (
                    <RadioChoice key={option} name="budget" value={option} checked={budget === option} onChange={setBudget}>
                      <strong>{range}</strong>
                      {tier && <span>{tier.slice(0, -1)}</span>}
                    </RadioChoice>
                  );
                })}
              </div>
            )}

            {currentStep === 3 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inquiry-name" className={styles.label}>
                      Full name *
                    </label>
                    <input
                      id="inquiry-name"
                      aria-invalid={contactError?.field === "inquiry-name"}
                      aria-describedby={contactError?.field === "inquiry-name" ? "inquiry-field-error" : undefined}
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={120}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (contactError) setContactError(undefined);
                      }}
                      placeholder="Jane Smith"
                      className={styles.field}
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-email" className={styles.label}>
                      Work email *
                    </label>
                    <input
                      id="inquiry-email"
                      aria-invalid={contactError?.field === "inquiry-email"}
                      aria-describedby={contactError?.field === "inquiry-email" ? "inquiry-field-error" : undefined}
                      type="email"
                      required
                      autoComplete="email"
                      maxLength={254}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (contactError) setContactError(undefined);
                      }}
                      placeholder="jane@company.com"
                      className={styles.field}
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-phone" className={styles.label}>
                      Phone or WhatsApp
                    </label>
                    <CountryPhoneInput
                      id="inquiry-phone"
                      country={phone.country}
                      digits={phone.digits}
                      onChange={(number, country, digits) => setPhone({ number, country, digits })}
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-website" className={styles.label}>
                      Website
                    </label>
                    <input
                      id="inquiry-website"
                      type="text"
                      autoComplete="url"
                      maxLength={300}
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="company.com"
                      className={styles.field}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="inquiry-description" className={styles.label}>
                    What would you like to achieve?
                  </label>
                  <textarea
                    id="inquiry-description"
                    aria-invalid={contactError?.field === "inquiry-description"}
                    aria-describedby={contactError?.field === "inquiry-description" ? "inquiry-field-error" : undefined}
                    rows={3}
                    maxLength={10000}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (contactError) setContactError(undefined);
                    }}
                    placeholder="For example, we want more enquiries from our website."
                    className={styles.field}
                  />
                </div>

                {contactError && (
                  <p id="inquiry-field-error" role="alert" className={styles.error}>{contactError.message}</p>
                )}
              </>
            )}

            {currentStep === 4 && (
              <>
                <div className={styles.optionGrid}>
                  {FORM_OPTIONS.referralSources.map((source) => (
                    <RadioChoice key={source} name="referral" value={source} checked={referral === source} onChange={setReferral}>
                      {source}
                    </RadioChoice>
                  ))}
                </div>

                {errorMessage && <p role="alert" className={styles.error}>{errorMessage}</p>}
              </>
            )}

            <div className={styles.actions}>
              {currentStep === 1 ? (
                <p role="status" className={styles.selectionCount}>{interests.length} selected</p>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStep(currentStep - 1)}
                  disabled={isSubmitting}
                  className={styles.back}
                >
                  <ArrowLeft aria-hidden="true" />
                  Back
                </button>
              )}
              <BrandButton type="submit" variant="black" disabled={nextDisabled || isSubmitting} className={styles.next}>
                {currentStep < TOTAL_STEPS ? 'Next' : isSubmitting ? 'Sending…' : 'Send inquiry'}
              </BrandButton>
            </div>
          </motion.form>
        )}
      </div>
    </section>
  );
};
