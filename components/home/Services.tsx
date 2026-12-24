import React from 'react';
import type { PlanKey } from '../../lib/gossPlans';
import { useSwipeIndex } from '../../lib/useSwipeIndex';
import { DESKTOP, useMediaQuery } from '../../lib/useMediaQuery';
import { GossLink } from './GossLink';

interface Service {
  type: PlanKey;
  title: string;
  text: string;
  action: string;
  image: string;
  alt: string;
  /** Space around the art inside its 8:5 frame. */
  artPadding: string;
  card: string;
  textColor: string;
  linkColor: string;
}

const SERVICES: Service[] = [
  {
    type: 'tool',
    title: 'Internal Tools & Automation',
    text: 'Replace the spreadsheet everyone is afraid to touch.',
    action: 'See how it works',
    image: 'tools',
    alt: 'Clay spreadsheets drop into a round purple machine and come out as one tidy dashboard',
    artPadding: '7% 7% 3%',
    card: 'is-tools bg-panel',
    textColor: 'text-mist',
    linkColor: 'text-lavender',
  },
  {
    type: 'product',
    title: 'Full Product Development',
    text: 'From first idea to paying users, with one team responsible for all of it.',
    action: "See what's included",
    image: 'product',
    alt: 'A clay web page and phone app standing on three soft stacked layers',
    artPadding: '5% 6% 3%',
    card: 'is-product bg-grape',
    textColor: 'text-[#e6ddf4]',
    linkColor: 'text-[#e2ceff]',
  },
  {
    type: 'ai',
    title: 'AI Engineering',
    text: 'Put AI inside the work your team already does, with checks you can trust.',
    action: 'See where it fits',
    image: 'ai',
    alt: 'Clay documents ride a belt through a round AI core and come out checked',
    artPadding: '5% 4% 5% 6%',
    card: 'is-ai bg-lilac text-ink',
    textColor: 'text-ink-soft',
    linkColor: 'text-violet-deep',
  },
  {
    type: 'team',
    title: 'Team Augmentation',
    text: 'Consulting, training and remote engineers for the team you already have.',
    action: 'Talk to us',
    image: 'team',
    alt: 'A purple clay figure with a laptop joins a team already sitting at a table',
    artPadding: '7% 2% 4%',
    card: 'is-team border border-line bg-dusk',
    textColor: 'text-mist',
    linkColor: 'text-lavender',
  },
];

export const Services: React.FC<{ onStart: (type: PlanKey) => void }> = ({ onStart }) => {
  const desktop = useMediaQuery(DESKTOP);
  const { index, onScroll } = useSwipeIndex(SERVICES.length);

  return (
    <section id="services" className="oa-section">
      <h2 className="oa-h2">Four ways we can help</h2>
      <div className="oa-services oa-swipe" role="region" aria-label="Our services" tabIndex={desktop ? undefined : 0} onScroll={onScroll}>
        {SERVICES.map((s) => {
          // The team card is the small one on desktop.
          const small = s.type === 'team';
          return (
            <article key={s.type} className={`oa-service ${s.card}`}>
              <div className="oa-service-art">
                <div className="aspect-[8/5] w-full" style={{ padding: s.artPadding }}>
                  <img src={`/home/services/${s.image}.webp`} alt={s.alt} loading="lazy" className="oa-clay size-full object-contain" />
                </div>
              </div>
              <div className="oa-service-text">
                <h3 className={`font-bold tracking-[-0.016em] ${small ? 'text-[clamp(27px,2vw,29px)] leading-[1.15]' : 'text-[clamp(29px,2.6vw,37px)] leading-[1.14]'}`}>{s.title}</h3>
                <p className={`leading-[1.42] ${small ? 'mt-2.5 mb-4 text-xl leading-[1.42]' : 'mt-3 mb-5 text-[clamp(20px,1.6vw,23px)]'} ${s.textColor}`}>{s.text}</p>
                <GossLink type={s.type} onStart={onStart} className={`leading-[normal] font-semibold underline ${small ? 'text-[19px]' : 'text-xl'} ${s.linkColor}`}>{s.action}</GossLink>
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-[22px] flex justify-center gap-2 desk:hidden" aria-hidden="true">
        {SERVICES.map((s, i) => (
          <span key={s.type} className={`h-2 rounded-lg transition-[width,background-color] duration-250 ${i === index ? 'w-[26px] bg-spark' : 'w-2 bg-[#4a3463]'}`} />
        ))}
      </div>
    </section>
  );
};
