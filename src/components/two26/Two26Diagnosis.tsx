import {
  AppWindow,
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  ChartNoAxesCombined,
  Cpu,
  Crosshair,
  MessageCircle,
  MessageCircleHeart,
  Mountain,
  Search,
  UserRound,
} from 'lucide-react';
import { Two26Button } from '@/components/common/Two26Button';
import { SectionEntrance } from '@/components/common/SectionEntrance';
import styles from './two26-diagnosis.module.css';

const challenges = [
  {
    label: 'Visibility',
    title: 'Customers can’t find my business online',
    description: 'Help the right people discover your business through search and local maps.',
    icon: <><Search /><ChartNoAxesColumnIncreasing className={styles.searchBars} /></>,
  },
  {
    label: 'Website',
    title: 'My website isn’t turning visitors into enquiries',
    description: 'Get a performance-focused website that builds trust and conversions.',
    icon: <><AppWindow /><Mountain className={styles.websiteImage} /></>,
  },
  {
    label: 'Social Marketing',
    title: 'My social media isn’t bringing business',
    description: 'Build a consistent presence that attracts the right audience and creates demand.',
    icon: <><MessageCircle className={styles.backBubble} /><MessageCircleHeart className={styles.frontBubble} /></>,
  },
  {
    label: 'Ads & Lead Gen',
    title: 'My ads aren’t reaching the right customers',
    description: 'Improve targeting, messaging and ad performance across Google, Meta and more.',
    icon: <><Crosshair className={styles.reticle} /><UserRound className={styles.audience} /></>,
  },
  {
    label: 'Performance',
    title: 'I’m spending on marketing without knowing what works',
    description: 'Connect campaigns, conversion tracking and real data to understand what drives results.',
    icon: <ChartNoAxesCombined className={styles.performanceChart} />,
  },
  {
    label: 'AI Automation',
    title: 'Repetitive tasks and slow replies hold us back',
    description: 'Streamline routine work and customer follow-ups so your team can focus on growth.',
    icon: <><Cpu className={styles.chip} /><span className={styles.chipLabel}>AI</span></>,
  },
];

export function Two26Diagnosis() {
  return (
    <SectionEntrance id="diagnosis" className={styles.section} aria-labelledby="diagnosis-title">
      <div className={styles.inner}>
        <header className={styles.header} data-entrance="intro">
          <p className={`section-eyebrow ${styles.eyebrow}`}>The Diagnosis</p>
          <h2 id="diagnosis-title" className={`font-section-heading ${styles.title}`}>
            Where is your growth<br /> chain <em>breaking?</em>
          </h2>
          <div className={`section-supporting-text ${styles.intro}`}>
            <p>Recognize any of these challenges? Here’s where growth can get held back.</p>
            <a className={styles.servicesLink} href="#services">
              See our services <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <Two26Button
            to="#free-audit"
            variant="black"
            className={`${styles.auditLink} !font-display !normal-case !tracking-normal`}
          >
            Get a Free Audit
          </Two26Button>
        </header>

        <ol className={styles.tiles} role="list">
          {challenges.map(({ label, title, description, icon }) => (
            <li key={label} className={styles.tileItem} data-entrance="tile">
              <div className={styles.tile}>
                <div className={styles.iconTile} aria-hidden="true">
                  <div className={styles.icon}>{icon}</div>
                </div>
                <p className={styles.category}>{label}</p>
                <h3 className={styles.challenge}>{title}</h3>
                <p className={styles.description}>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </SectionEntrance>
  );
}
