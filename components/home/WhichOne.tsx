import React from 'react';
import type { PlanKey } from '../../lib/gossPlans';
import { GossLink } from './GossLink';
import { Contours } from './parts';

const CARD = 'flex flex-col gap-[18px] rounded-[28px] p-[clamp(28px,3vw,44px)]';
const TITLE = 'text-[clamp(25px,2.2vw,32px)] leading-[1.18] tracking-[-0.012em]';
const ACTION = 'mt-auto text-[17px] leading-[normal] font-bold';

export const WhichOne: React.FC<{ onStart: (type: PlanKey) => void }> = ({ onStart }) => (
  <section className="relative overflow-hidden bg-lilac text-ink">
    <Contours color="#CDB6F3" flip="x" />
    <div className="oa-section relative">
      <h2 className="oa-h2">Which sounds more like you?</h2>
      <div className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-6">
        <GossLink type="tool" onStart={onStart} className={`${CARD} bg-white`}>
          <strong className={TITLE}>My team runs on spreadsheets and manual work.</strong>
          <span className="text-ink-soft">Approvals get lost, numbers don't match, and every new hire needs a tour of the workarounds.</span>
          <span className={`${ACTION} text-violet-deep`}>Start with internal tools and AI →</span>
        </GossLink>
        <GossLink type="product" onStart={onStart} className={`${CARD} bg-plum text-white`}>
          <strong className={TITLE}>I'm building a product.</strong>
          <span className="text-mist">You have an idea, a prototype or a first version, and need a team that can take it to real users.</span>
          <span className={`${ACTION} text-lavender`}>Start with full product development →</span>
        </GossLink>
      </div>
    </div>
  </section>
);
