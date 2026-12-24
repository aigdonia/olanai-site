import React from 'react';
import { LINKS } from '../../lib/links';
import { Contours } from './parts';

// PLACEHOLDER: replace every [BRACKETED] value and the screenshot box with a real project before launch.
const PROJECT = {
  screenshot: 'Screenshot of your internal tool',
  name: '[YOUR INTERNAL TOOL]',
  problem: '[WHAT WAS SLOW OR BROKEN]',
  built: '[WHAT YOU MADE]',
  result: '[WHAT CHANGED]',
};

export const WorkPreview: React.FC = () => (
  <section id="work" className="relative overflow-hidden bg-panel">
    <Contours color="#3D2162" flip="y" />
    <div className="oa-section relative">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className="oa-h2 max-w-[15em] flex-[1_1_420px] max-desk:flex-[1_1_100%]">We build our own tools this way first. Take a look.</h2>
        <a href={LINKS.work} className="text-[17px] leading-[normal] font-semibold text-lavender underline">All work</a>
      </div>
      <a href={LINKS.project} className="mt-11 flex flex-wrap overflow-hidden rounded-[28px] bg-lilac text-ink">
        <div className="grid h-[420px] w-full flex-[1.5_1_340px] place-items-center bg-[#d9c7f7] text-[17px] font-semibold text-[#43285f] max-desk:flex-[1_1_100%]">{PROJECT.screenshot}</div>
        <div className="flex flex-[1_1_300px] flex-col gap-4 p-[clamp(28px,3.4vw,48px)]">
          <h3 className="text-[30px] leading-[1.15] font-bold tracking-[-0.012em]">{PROJECT.name}</h3>
          <p><strong>Problem:</strong> {PROJECT.problem}</p>
          <p><strong>Built:</strong> {PROJECT.built}</p>
          <p><strong>Result:</strong> {PROJECT.result}</p>
          <span className="mt-auto text-[17px] leading-[normal] font-bold text-violet-deep">Read the story →</span>
        </div>
      </a>
    </div>
  </section>
);
