import React, { useEffect } from 'react';
import { PLAN_KEYS, PLANS, type PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import { useGossChat } from '../../lib/useGossChat';
import { DESKTOP, useMediaQuery } from '../../lib/useMediaQuery';
import { Conversation } from './Conversation';
import { GossChat } from './GossChat';
import { Says } from './gossParts';
import type { Opening } from './HomePage';

interface GossSectionProps {
  opening: Opening;
  chatOpen: boolean;
  onOpen: (type: PlanKey) => void;
  onClose: () => void;
}

const INLINE_LINK = 'inline-block px-0.5 py-2.5 font-semibold text-white underline';

/** "Let's Talk": inline chat on desktop, openers for the full-screen chat on phones. One conversation behind both. */
const GossSection: React.FC<GossSectionProps> = ({ opening, chatOpen, onOpen, onClose }) => {
  const desktop = useMediaQuery(DESKTOP);
  const { type, goal, locked, lock, reset } = opening;
  const chat = useGossChat(type);

  // Both questions answered, here or from the hero board: start the real conversation.
  // Once anything has been said, the opening's answers can't change.
  useEffect(() => {
    if (locked) return;
    if (chat.live) lock();
    else if (type !== null && goal !== null) {
      lock();
      chat.startTalk(type, goal);
    }
  }, [type, goal, locked, chat.live]);

  const startOver = () => {
    chat.startOver();
    reset();
  };

  const person = (
    <p className="mt-4 text-center text-[17px] text-[#e6ddf4]">
      Prefer a person? <a href={LINKS.bookCall} className={INLINE_LINK}>Book a call</a> or <a href={LINKS.email} className={INLINE_LINK}>email us</a>
    </p>
  );

  if (desktop) {
    return (
      <div className="oa-section">
        <h2 className="text-center text-[clamp(42px,5vw,72px)] leading-[1.05] font-extrabold tracking-[-0.022em]">Let's Talk</h2>
        <p className="mx-auto mt-[18px] max-w-[30em] text-center text-[21px] leading-[1.45] text-[#e6ddf4]">Tell us what's slowing you down. No commitment required.</p>
        <div className="mx-auto mt-9 flex h-[min(540px,75vh)] min-h-[400px] max-w-[720px] flex-col overflow-hidden rounded-[28px] bg-deep">
          <Conversation chat={chat} opening={opening} onStartOver={startOver} />
        </div>
        {person}
      </div>
    );
  }

  return (
    <div className="px-6 pt-[52px] pb-10">
      <h2 className="text-center text-[44px] leading-[1.05] font-extrabold tracking-[-0.022em]">Let's Talk</h2>
      <p className="mx-auto mt-3 max-w-[19em] text-center text-[19px] leading-[1.42] text-[#e6ddf4]">Tell us what's slowing you down. No commitment required.</p>
      <div className="mt-[26px] rounded-[28px] bg-deep p-[18px]">
        <Says>Hi, what are you working on?</Says>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {PLAN_KEYS.map((key) => (
            <button key={key} type="button" aria-haspopup="dialog" onClick={() => onOpen(key)} className="min-h-[58px] rounded-2xl border border-[#7a58a6] bg-bubble px-2.5 py-2 text-[17px] leading-[1.2] font-semibold active:bg-violet-brand">{PLANS[key].label}</button>
          ))}
        </div>
      </div>
      {person}
      <GossChat chat={chat} opening={opening} open={chatOpen} onClose={onClose} onStartOver={startOver} />
    </div>
  );
};

export default GossSection;
