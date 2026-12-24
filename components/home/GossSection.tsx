import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL } from '../../lib/cta';
import { PLAN_KEYS, PLANS, type PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import { useFollowConversation } from '../../lib/useFollowConversation';
import { useGossChat, type GossChatState } from '../../lib/useGossChat';
import { DESKTOP, useMediaQuery } from '../../lib/useMediaQuery';
import { GossChat } from './GossChat';
import { Avatar, Chips, Composer, PlanCard, Says, Transcript, Turn } from './gossParts';
import type { Opening } from './HomePage';

interface GossSectionProps {
  opening: Opening;
  chatOpen: boolean;
  onOpen: (type: PlanKey) => void;
  onClose: () => void;
}

/** "Let's Talk": inline chat on desktop, openers for the full-screen chat on phones. One conversation behind both. */
const GossSection: React.FC<GossSectionProps> = ({ opening, chatOpen, onOpen, onClose }) => {
  const desktop = useMediaQuery(DESKTOP);
  const chat = useGossChat(opening.type);

  const startOver = () => {
    chat.startOver();
    opening.reset();
  };
  const sendPlan = (type: PlanKey, goal: number) => () => {
    opening.lock(type, goal);
    chat.sendPlan(type, goal);
  };
  const canSendPlan = chat.canSend && !opening.locked;

  if (desktop) {
    // The design opens on a worked example until the visitor picks something.
    const type = opening.type ?? 'tool';
    const goal = opening.goal ?? 0;
    return (
      <div className="oa-section">
        <h2 className="text-center text-[clamp(42px,5vw,72px)] leading-[1.05] font-extrabold tracking-[-0.022em]">Let's Talk</h2>
        <p className="mx-auto mt-[18px] max-w-[30em] text-center text-[21px] leading-[1.45] text-[#e6ddf4]">Tell Goss what's slowing you down. He'll draft a plan with you, no commitment required.</p>
        <InlineChat chat={chat} opening={opening} type={type} goal={goal} onSendPlan={canSendPlan ? sendPlan(type, goal) : null} onStartOver={startOver} />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <span className="text-[#e6ddf4]">Prefer a person?</span>
          <a href={LINKS.bookCall} className="rounded-full border border-[#8d6bb5] px-6 py-3.5 text-base leading-[normal] font-semibold hover:bg-grape">Book a call</a>
          <a href={LINKS.email} className="py-3 text-base leading-[normal] font-semibold underline">{CONTACT_EMAIL}</a>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-[52px] pb-10">
      <h2 className="text-center text-[44px] leading-[1.05] font-extrabold tracking-[-0.022em]">Let's Talk</h2>
      <p className="mx-auto mt-3 max-w-[19em] text-center text-[19px] leading-[1.42] text-[#e6ddf4]">Two quick questions, then a draft plan. No commitment required.</p>
      <div className="mt-[26px] rounded-[28px] bg-deep p-[18px]">
        <div className="flex items-start gap-3"><Avatar /><Says>Hi, I'm Goss. What are you working on?</Says></div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {PLAN_KEYS.map((key) => (
            <button key={key} type="button" aria-haspopup="dialog" onClick={() => onOpen(key)} className="min-h-[58px] rounded-2xl border border-[#7a58a6] bg-bubble px-2.5 py-2 text-[17px] leading-[1.2] font-semibold active:bg-violet-brand">{PLANS[key].label}</button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center text-[17px] text-[#e6ddf4]">
        Prefer a person? <a href={LINKS.bookCall} className="inline-block px-0.5 py-2.5 font-semibold text-white underline">Book a call</a> or <a href={LINKS.email} className="inline-block px-0.5 py-2.5 font-semibold text-white underline">email us</a>
      </p>
      <GossChat
        chat={chat}
        opening={opening}
        open={chatOpen}
        onClose={onClose}
        onSendPlan={canSendPlan && opening.type && opening.goal !== null ? sendPlan(opening.type, opening.goal) : null}
        onStartOver={startOver}
      />
    </div>
  );
};

export default GossSection;

interface InlineChatProps {
  chat: GossChatState;
  opening: Opening;
  type: PlanKey;
  goal: number;
  onSendPlan: (() => void) | null;
  onStartOver: () => void;
}

const InlineChat: React.FC<InlineChatProps> = ({ chat, opening, type, goal, onSendPlan, onStartOver }) => {
  const transcriptRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  // The plan draws itself in when changed here, not on first sight or from the hero board.
  const [animate, setAnimate] = useState(false);
  const live = chat.said.length > 0;
  const fixed = opening.locked || !chat.canSend;

  useFollowConversation(transcriptRef, chat.said.length, chat.thinking, chat.quickReplies?.label, chat.leadCaptured, chat.unavailable);

  // The conversation appears under a tall plan: bring it into view when it starts.
  useEffect(() => {
    if (live) composerRef.current?.scrollIntoView({ block: 'nearest' });
  }, [live]);

  return (
    <div className="mt-11 overflow-hidden rounded-[28px] bg-deep">
      <div className="flex flex-col gap-[22px] p-[clamp(20px,3vw,36px)]">
        <Turn>
          <Says>Hi, I'm Goss, OlanAI's AI sales engineer. What are you working on?</Says>
          <Chips>
            {PLAN_KEYS.map((key) => (
              <button key={key} type="button" className="oa-chip" aria-pressed={key === type} disabled={fixed} onClick={() => { setAnimate(true); opening.pick(key, 0); }}>{PLANS[key].label}</button>
            ))}
            {!live && <button type="button" className="oa-chip" onClick={chat.justExploring}>Just exploring</button>}
          </Chips>
        </Turn>
        <Turn>
          <Says>{PLANS[type].question}</Says>
          <Chips>
            {PLANS[type].goals.map((label, i) => (
              <button key={label} type="button" className="oa-chip is-soft" aria-pressed={i === goal} disabled={fixed} onClick={() => { setAnimate(true); opening.pick(type, i); }}>{label}</button>
            ))}
          </Chips>
        </Turn>
        <Turn><PlanCard type={type} goal={goal} stagger={animate ? 0.38 : 0} onSend={onSendPlan} /></Turn>
      </div>

      <div
        ref={transcriptRef}
        aria-live="polite"
        tabIndex={live ? 0 : undefined}
        className={live || chat.unavailable ? 'relative flex max-h-[460px] flex-col gap-[22px] overflow-y-auto border-t border-line p-[clamp(20px,3vw,36px)]' : ''}
      >
        <Transcript chat={chat} />
      </div>

      <div ref={chat.turnstileRef} className="flex justify-center" />
      <div ref={composerRef} className="scroll-mb-6 border-t border-line px-[clamp(16px,3vw,36px)] py-4">
        <div className="flex"><Composer chat={chat} placeholder="Ask about your project or our process" /></div>
        {live && !chat.unavailable && !chat.isLoading && (
          <button type="button" onClick={onStartOver} className="mt-2 min-h-11 text-base font-semibold text-lavender">Start over</button>
        )}
      </div>
    </div>
  );
};
