'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { SectionEntrance } from '../common/SectionEntrance';
import styles from './two26-faq.module.css';

const FAQS = [
  {
    question: 'What services does AlphaLinkx offer?',
    answer: 'We offer end-to-end digital growth services, including web development, AI search visibility (AEO), SEO, paid advertising, and automation solutions.',
  },
  {
    question: 'How soon can I expect results?',
    answer: 'Timelines depend on the work. Paid search can start generating leads within days of launch, while web projects typically take several weeks. SEO and AI search visibility build over several months.',
  },
  {
    question: 'Can you work with my existing website?',
    answer: 'Yes. We can audit your current site, improve performance, and update key pages and conversion flows. If a rebuild makes sense, we can plan a migration to a more scalable platform.',
  },
  {
    question: 'How is pricing determined?',
    answer: 'We price projects based on scope, complexity, and goals. Sprint engagements start at $3,500, and we share an itemized scope and price before work begins.',
  },
  {
    question: 'What if we don’t like the first concepts?',
    answer: 'Tell us what feels off and what you’d like to see. We’ll use your feedback to refine the direction within the revision scope we agreed on.',
  },
  {
    question: 'How do I request a free audit?',
    answer: 'Click “Get a Free Audit” and tell us about your business, your goals, and what’s holding back growth. We’ll use those details to identify where to focus first.',
  },
];

const BRAND_MARK = '/assets/alphalinkx-symbol.png';

export function Two26Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const id = useId();

  return (
    <SectionEntrance id="faq" className={styles.section} aria-labelledby={`${id}-heading`} pauseOffscreen>
      <div className={styles.layout}>
        <div className={styles.introColumn} data-entrance="intro">
          <p className="section-eyebrow">FAQ</p>
          <h2 id={`${id}-heading`} className={`font-section-heading ${styles.heading}`}>
            <span>Your questions.</span>
            <span>Clear answers.</span>
          </h2>
          <p className={`section-supporting-text ${styles.intro}`}>
            Everything you need to know about working with AlphaLinkx, in one place.
          </p>
          <div className={styles.artwork} data-entrance="artwork" aria-hidden="true">
            <Image
              src="/assets/faq-bubble-orange.webp"
              alt=""
              width={720}
              height={522}
              sizes="(min-width: 1000px) 17vw, (min-width: 600px) 240px, 48vw"
              className={styles.orangeBubble}
            />
            <div className={styles.ivoryBubble}>
              <Image
                src="/assets/faq-bubble-ivory.webp"
                alt=""
                width={1080}
                height={792}
                sizes="(min-width: 1000px) 26vw, (min-width: 600px) 380px, 78vw"
                className={styles.ivoryImage}
              />
              <Image src={BRAND_MARK} alt="" width={256} height={264} className={styles.bubbleMark} />
            </div>
          </div>
        </div>

        <div className={styles.accordion}>
          {FAQS.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            const panelId = `${id}-answer-${index}`;

            return (
              <div key={question} className={styles.item} data-entrance="question">
                <h3>
                  <button
                    type="button"
                    className={styles.question}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                  >
                    {question}
                    <Plus aria-hidden="true" className={styles.plus} strokeWidth={1.8} />
                  </button>
                </h3>
                <div id={panelId} inert={!isOpen} className={styles.panel}>
                  <div className={styles.panelContent}>
                    <div className={styles.answer}>
                      <p>{answer}</p>
                    </div>
                    <span className={styles.badge} aria-hidden="true">
                      <Image src={BRAND_MARK} alt="" width={256} height={264} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SectionEntrance>
  );
}

export default Two26Faq;
