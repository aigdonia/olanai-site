import React from 'react';
import { CONTACT_EMAIL } from '../../lib/cta';
import { PLANS, outlineTitle, type PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import type { GossChatState } from '../../lib/useGossChat';
import { Arrow, Rings } from './parts';

export const Avatar: React.FC<{ small?: boolean }> = ({ small }) => (
  <span className={`grid flex-none place-items-center rounded-full bg-goss ${small ? 'size-[34px]' : 'size-[42px]'}`}><Rings size={small ? 20 : 24} /></span>
);

const BUBBLE = 'rounded-[6px_20px_20px_20px]';

/** One of Goss's turns: avatar, then whatever he says or shows. */
export const Turn: React.FC<{ full?: boolean; children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>> = ({ full, children, ...rest }) => (
  <div {...rest} className={`oa-in flex items-start ${full ? 'gap-2.5' : 'gap-3.5'}`}>
    <Avatar small={full} />
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);

export const Says: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className={`w-fit bg-bubble px-[18px] py-3.5 leading-[1.45] wrap-anywhere whitespace-pre-wrap ${BUBBLE}`}>{children}</p>
);

/** `data-mine` lets the transcript scroll to the visitor's last message. */
export const Mine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p data-mine className="max-w-[min(30em,82%)] self-end rounded-[20px_20px_6px_20px] bg-violet-brand px-[18px] py-3.5 leading-[1.45] wrap-anywhere whitespace-pre-wrap">{children}</p>
);

export const Chips: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mt-3 flex flex-wrap gap-2">{children}</div>
);

export const TypingDots: React.FC = () => (
  <p role="status" aria-label="Typing a reply" className={`flex w-fit gap-1.5 bg-bubble p-[18px] ${BUBBLE}`}>
    {[0, 0.15, 0.3].map((delay) => <span key={delay} className="oa-dot" style={{ animationDelay: `${delay}s` }} />)}
  </p>
);

interface OutlineCardProps {
  type: PlanKey;
  goal: number;
  /** Seconds between steps appearing; 0 shows them all at once. */
  stagger: number;
  /** Null once the conversation has started or the chat is closed. */
  onTalk: (() => void) | null;
  full?: boolean;
}

export const OutlineCard: React.FC<OutlineCardProps> = ({ type, goal, stagger, onTalk, full }) => (
  <div className={`bg-lilac text-ink ${BUBBLE} ${full ? 'p-[18px]' : 'p-[22px]'}`}>
    <strong className="block text-[19px] leading-[1.3]">{outlineTitle(type, goal)}</strong>
    <ol key={`${type}-${goal}`} className={full ? 'mt-3.5 flex flex-col gap-3' : 'mt-[18px] grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-x-8 gap-y-[18px]'}>
      {PLANS[type].steps.map((step, i) => (
        <li key={step.name} className={`flex items-start gap-3.5 text-[17px] leading-[1.35] ${stagger ? 'oa-in' : ''}`} style={{ animationDelay: `${(i + 1) * stagger}s` }}>
          <span className="size-[30px] flex-none rounded-full bg-violet-brand text-center text-sm leading-[30px] font-bold text-white">{i + 1}</span>
          <span><strong>{step.name}</strong><br /><span className="text-ink-soft">You get: {step.get}</span></span>
        </li>
      ))}
    </ol>
    <div className={full ? 'mt-[18px] flex flex-col-reverse gap-4' : 'mt-[22px] flex flex-wrap items-center justify-between gap-x-5 gap-y-3.5'}>
      <span className={`text-ink-soft ${full ? 'text-[15px] leading-[1.4]' : 'flex-[1_1_220px] text-base'}`}>Every project is different. The team will talk yours through with you.</span>
      {onTalk && (
        <button type="button" onClick={onTalk} className={`oa-cta ${full ? 'px-[18px] py-[15px] text-[19px]' : 'px-5 py-[13px] text-lg'}`}>Talk about my project <Arrow size={19} /></button>
      )}
    </div>
  </div>
);

/** The live conversation with Goss, after the opening. */
export const Transcript: React.FC<{ chat: GossChatState; full?: boolean }> = ({ chat, full }) => (
  <>
    {chat.said.map((m) => m.mine
      ? <Mine key={m.id}>{m.text}</Mine>
      : <Turn key={m.id} full={full}><Says>{m.text}</Says></Turn>)}
    {chat.thinking && <Turn full={full}><TypingDots /></Turn>}
    {/* Never the raw error: it may carry provider details. */}
    {chat.unavailable && !chat.isLoading && (
      <Turn full={full} role="alert">
        <Says>I'm taking a short break right now. Email <a href={LINKS.email} className="underline">{CONTACT_EMAIL}</a> and the team will reply within 24 hours.</Says>
      </Turn>
    )}
    {chat.leadCaptured && (
      <p role="status" className="oa-in rounded-[20px] border border-spark bg-grape px-[18px] py-3.5 leading-[1.45]">
        <strong>Thanks for your interest!</strong> Our team will reach out within 24 hours.
      </p>
    )}
    {chat.quickReplies && (
      <div className={`oa-in ${full ? 'pl-11' : 'pl-14'}`}>
        <span className="text-[15px] text-fog">{chat.quickReplies.label}</span>
        <Chips>
          {chat.quickReplies.options.map((o) => <button key={o.label} type="button" className="oa-chip" onClick={o.pick}>{o.label}</button>)}
        </Chips>
      </div>
    )}
  </>
);

/** Message box, or the email hand-off once the conversation is over. */
export const Composer: React.FC<{ chat: GossChatState; placeholder: string }> = ({ chat, placeholder }) => {
  if (chat.over && !chat.leadCaptured) {
    return (
      <div className="flex-1 text-center">
        <p className="mb-3 text-mist">
          {chat.capReached
            ? "Let's continue this over email so the team can give it proper attention."
            : "Whenever you're ready to talk, we're here."}
        </p>
        <a href={LINKS.email} className="oa-cta px-5 py-[13px] text-lg">{CONTACT_EMAIL}</a>
      </div>
    );
  }

  const locked = chat.leadCaptured || chat.unavailable;
  return (
    <form className="flex flex-1 gap-2.5" onSubmit={(e) => { e.preventDefault(); chat.sendDraft(); }}>
      <input
        type="text"
        aria-label="Your message"
        autoComplete="off"
        placeholder={chat.unavailable ? 'Chat is unavailable right now' : placeholder}
        value={chat.draft}
        onChange={(e) => chat.setDraft(e.target.value)}
        disabled={locked}
        className="min-h-[54px] min-w-0 flex-1 rounded-full border border-[#6a5189] bg-panel px-5 text-lg font-normal placeholder:text-[#b9a8cf] disabled:opacity-60"
      />
      <button type="submit" aria-label="Send" disabled={!chat.canSend} className="grid size-[54px] flex-none place-items-center rounded-full bg-goss disabled:cursor-default disabled:opacity-60">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" /></svg>
      </button>
    </form>
  );
};
