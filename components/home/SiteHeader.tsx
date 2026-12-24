import React, { useState } from 'react';
import { LINKS } from '../../lib/links';
import { Arrow, Wordmark } from './parts';

const NAV = [
  ['Services', LINKS.services],
  ['Work', LINKS.work],
  ['Process', LINKS.process],
  ['About', LINKS.about],
] as const;

export const SiteHeader: React.FC = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header>
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-6 py-[18px]">
        <a href={LINKS.home} aria-label="OlanAI home" className="flex min-h-11 items-center gap-2"><Wordmark /></a>
        <nav aria-label="Main" className="hidden items-center gap-[34px] text-[17px] font-medium desk:flex">
          {NAV.map(([label, href]) => <a key={label} href={href} className="py-3 text-[#e4dcf2] hover:text-white">{label}</a>)}
          <a href={LINKS.goss} className="oa-cta px-[18px] py-3">Draft my plan <Arrow size={18} /></a>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="grid size-12 place-items-center desk:hidden"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
        </button>
      </div>
      <nav id="mobile-menu" aria-label="Mobile" hidden={!open} className={open ? 'flex flex-col px-6 pt-1 pb-6 text-xl font-semibold desk:hidden' : undefined}>
        {NAV.map(([label, href]) => <a key={label} href={href} onClick={close} className="py-3.5">{label}</a>)}
        <a href={LINKS.goss} onClick={close} className="oa-cta mt-2.5 p-[15px] text-[19px]">Draft my plan <Arrow size={20} /></a>
      </nav>
    </header>
  );
};
