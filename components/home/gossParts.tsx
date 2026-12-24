import React from 'react';
import { CONTACT_EMAIL } from '../../lib/cta';
import { LINKS } from '../../lib/links';
import type { GossChatState } from '../../lib/useGossChat';
import { Rings } from './parts';

export const Avatar: React.FC = () => (
  <span className="grid size-[42px] flex-none place-items-center rounded-full bg-goss"><Rings size={24} /></span>
);

const BUBBLE = 'rounded-[6px_20px_20px_20px]';

export const Says: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className={`oa-in w-fit max-w-[min(32em,92%)] bg-bubble px-[18px] py-3.5 leading-[1.45] wrap-anywhere whitespace-pre-wrap ${BUBBLE}`}>{children}</p>
);

/** `data-mine` lets the transcript scroll to the visitor's last message. */
export const Mine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p data-mine className="oa-in max-w-[min(30em,82%)] self-end rounded-[20px_20px_6px_20px] bg-violet-brand px-[18px] py-3.5 leading-[1.45] wrap-anywhere whitespace-pre-wrap">{children}</p>
);

export const Chips: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div role="group" aria-label={label} className="oa-in flex flex-wrap gap-2">{children}</div>
);

export const TypingDots: React.FC = () => (
  <p role="status" aria-label="Typing a reply" className={`flex w-fit gap-1.5 bg-bubble p-[18px] ${BUBBLE}`}>
    {[0, 0.15, 0.3].map((delay) => <span key={delay} className="oa-dot" style={{ animationDelay: `${delay}s` }} />)}
  </p>
);

/** Message box, or how the conversation ended. */
export const Composer: React.FC<{ chat: GossChatState; placeholder: string }> = ({ chat, placeholder }) => {
  if (chat.leadCaptured) {
    return <p role="status" className="flex-1 py-3.5 text-center leading-[1.45]"><strong>You're all set.</strong> We'll be in touch soon.</p>;
  }
  if (chat.over) {
    return (
      <div className="flex-1 text-center">
        <p className="mb-3 text-mist">Let's continue this over email so the team can give it proper attention.</p>
        <a href={LINKS.email} className="oa-cta px-5 py-[13px] text-lg">{CONTACT_EMAIL}</a>
      </div>
    );
  }

  return (
    <form className="flex flex-1 gap-2.5" onSubmit={(e) => { e.preventDefault(); chat.sendDraft(); }}>
      <input
        type="text"
        aria-label="Your message"
        autoComplete="off"
        placeholder={chat.unavailable ? 'Chat is unavailable right now' : placeholder}
        value={chat.draft}
        onChange={(e) => chat.setDraft(e.target.value)}
        disabled={chat.unavailable}
        className="min-h-[54px] min-w-0 flex-1 rounded-full border border-[#6a5189] bg-panel px-5 text-lg font-normal placeholder:text-[#b9a8cf] disabled:opacity-60"
      />
      <button type="submit" aria-label="Send" disabled={!chat.canSend} className="grid size-[54px] flex-none place-items-center rounded-full bg-goss disabled:cursor-default disabled:opacity-60">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" /></svg>
      </button>
    </form>
  );
};
