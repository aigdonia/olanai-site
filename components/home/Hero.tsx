import React from 'react';
import type { PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import { DESKTOP, useMediaQuery } from '../../lib/useMediaQuery';
import { NotesBoard } from './NotesBoard';
import { Arrow } from './parts';

export const Hero: React.FC<{ onStart: (type: PlanKey, goal: number) => void }> = ({ onStart }) => {
  // Not just hidden on phones: its images shouldn't load there.
  const desktop = useMediaQuery(DESKTOP);

  return (
    <section id="hero" className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-14 px-6 pt-[clamp(40px,6vw,84px)] pb-[clamp(64px,8vw,112px)]">
      <div className="min-w-0 flex-[1_1_340px]">
        <h1 className="text-[clamp(46px,5.7vw,82px)] leading-[1.03] font-light tracking-[-0.022em] text-mist">
          AI Engineering, with <span className="font-extrabold text-white">foresight.</span>
        </h1>
        <p className="mt-7 max-w-[30em] text-[clamp(20px,1.7vw,23px)] leading-[1.45] text-mist">
          We build SaaS products, internal tools and AI systems for growing businesses. Every project has a fixed price per milestone, and you own the code.
        </p>
        <div className="mt-[34px] flex flex-wrap items-center gap-x-[30px] gap-y-[18px] text-xl leading-[1.2] font-semibold">
          <a href={LINKS.goss} className="oa-cta rounded-[14px] px-5 py-4 text-xl shadow-[0_5px_0_var(--color-cta-edge)] active:shadow-none">Let's discuss your project <Arrow size={22} /></a>
          <a href={LINKS.work} className="oa-scribble relative py-3">
            See what we've built
            <svg viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" className="absolute bottom-px left-0 h-2.5 w-full"><path d="M3 7c40-5 80-4 110-3s55 2 84-1" /></svg>
          </a>
        </div>
      </div>
      {desktop && <NotesBoard onStart={(goal) => onStart('tool', goal)} />}
    </section>
  );
};
