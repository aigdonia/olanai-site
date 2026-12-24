import React from 'react';
import { LINKS } from '../../lib/links';
import { Contours } from './parts';

export const FixedPrice: React.FC = () => (
  <section className="relative overflow-hidden bg-plum">
    <Contours color="#4A2873" />
    <div className="relative mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-[72px] gap-y-10 px-6 py-[clamp(64px,7vw,100px)]">
      <h2 className="flex-[1.2_1_340px] text-[clamp(42px,5.6vw,82px)] leading-none font-extrabold tracking-[-0.022em]">
        <span className="block">Fixed price.</span><span className="block">Your code.</span>
      </h2>
      <div className="flex-[1_1_320px] text-[21px] leading-[1.45]">
        <p>We scope your project together and split it into milestones. Each one has a price you agree to before we start it, and you only pay for what gets delivered.</p>
        <p className="mt-[18px]">The code, the infrastructure and the accounts belong to you.</p>
        <a href={LINKS.process} className="mt-[26px] inline-block rounded-full bg-white px-[26px] py-4 text-[17px] leading-[normal] font-semibold text-[#12061f] hover:bg-lilac">How a quote is built</a>
      </div>
    </div>
  </section>
);
