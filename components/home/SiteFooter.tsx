import React from 'react';
import { CONTACT_EMAIL } from '../../lib/cta';
import { LINKS } from '../../lib/links';
import { Wordmark } from './parts';

const COLUMNS = [
  ['Services', [
    ['Internal tools', LINKS.services],
    ['Full product', LINKS.services],
    ['AI engineering', LINKS.services],
    ['Team augmentation', LINKS.services],
  ]],
  ['Company', [
    ['Work', LINKS.work],
    ['Process', LINKS.process],
    ['About', LINKS.about],
    ['Contact', LINKS.goss],
  ]],
  ['Find us', [
    [CONTACT_EMAIL, LINKS.email],
    ['Instagram', LINKS.instagram],
    ['GitHub', LINKS.github],
  ]],
] as const;

export const SiteFooter: React.FC = () => (
  <footer className="border-t border-[#2a1b3d] bg-night text-[17px]">
    <div className="mx-auto max-w-[1280px] px-6 pt-16 pb-8">
      <div className="flex flex-wrap justify-between gap-12">
        <div id="about" className="max-w-[380px] flex-[1_1_280px]">
          <div className="flex items-center gap-2"><Wordmark /></div>
          <p className="mt-[18px] leading-normal text-fog">AI engineering, with foresight. Based in Egypt, working with teams in North America, Europe and the GCC.</p>
        </div>
        <div className="flex flex-wrap gap-x-[72px] gap-y-8">
          {COLUMNS.map(([title, links]) => (
            <div key={title} className="flex flex-col gap-2.5">
              <strong className="text-[15px]">{title}</strong>
              {links.map(([label, href]) => <a key={label} href={href} className="text-fog hover:text-white">{label}</a>)}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-14 flex flex-wrap gap-x-7 gap-y-3 text-[15px] text-[#a99bbe]">
        <span>© 2026 OlanAI</span><span>Privacy</span><span>Terms</span><span>Cookie choices</span>
      </div>
    </div>
  </footer>
);
