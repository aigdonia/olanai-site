import React, { useEffect, useRef, useState } from 'react';
import { LINKS } from '../../lib/links';
import { DESKTOP, useMediaQuery } from '../../lib/useMediaQuery';
import { useSwipeIndex } from '../../lib/useSwipeIndex';
import { StepRing } from './parts';

const STEPS = [
  { name: 'Understand', text: 'We learn your business, your goals and what success looks like.', get: 'a scope document' },
  { name: 'Plan', text: 'We design the solution and split it into milestones.', get: 'a fixed price for each milestone' },
  { name: 'Build', text: 'We work in iterations. You see progress and give feedback.', get: 'a working preview' },
  { name: 'Test', text: 'We make sure it works before it goes live.', get: 'a test report' },
  { name: 'Launch & Support', text: 'We deploy, train your team and stick around.', get: 'a live system and the handover' },
];
const PERCENT = 100 / STEPS.length;

export const Steps: React.FC = () => {
  const desktop = useMediaQuery(DESKTOP);
  const { index, onScroll } = useSwipeIndex(STEPS.length);
  const listRef = useRef<HTMLOListElement>(null);
  const [seen, setSeen] = useState(false);

  // The rings fill the first time the steps come into view.
  useEffect(() => {
    if (!listRef.current) return;
    const eye = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      setSeen(true);
      eye.disconnect();
    }, { threshold: 0.35 });
    eye.observe(listRef.current);
    return () => eye.disconnect();
  }, []);

  return (
    <section id="steps" className="oa-section">
      <h2 className="oa-h2 max-w-[15em]">Every step ends with something in your hands</h2>
      <div className="mt-8 flex items-center gap-5 text-[22px] font-semibold text-lavender desk:hidden" aria-hidden="true">
        <StepRing size={104} n={index + 1} percent={(index + 1) * PERCENT} on={seen} bold />
        <span>Step {index + 1} of {STEPS.length}</span>
      </div>
      <ol ref={listRef} className="oa-steps oa-swipe" tabIndex={desktop ? undefined : 0} aria-label="Our process, five steps" onScroll={onScroll}>
        {STEPS.map((s, i) => (
          <li key={s.name} className="flex flex-col gap-2.5 max-desk:rounded-[28px] max-desk:bg-panel max-desk:p-[26px]">
            <div className="max-desk:hidden"><StepRing size={64} n={i + 1} percent={(i + 1) * PERCENT} on={seen} delay={i * 0.3} /></div>
            <h3 className="text-[28px] leading-[1.15] font-bold desk:mt-2 desk:text-[22px] desk:leading-[1.55]">{s.name}</h3>
            <p className="text-xl leading-[1.4] text-mist desk:text-lg desk:leading-[1.4]">{s.text}</p>
            <p className="mt-auto pt-2.5 text-xl leading-[1.35] text-lavender desk:mt-1 desk:pt-0 desk:text-lg desk:leading-[1.35]"><strong>You get:</strong> {s.get}</p>
          </li>
        ))}
      </ol>
      <a href={LINKS.process} className="mt-11 inline-block text-[17px] leading-[normal] font-semibold text-lavender underline">See the full process</a>
    </section>
  );
};
