import React, { useEffect, useRef, useState } from 'react';
import { PLAN_KEYS, PLANS, type PlanKey } from '../../lib/gossPlans';
import { useFollowConversation } from '../../lib/useFollowConversation';
import type { GossChatState } from '../../lib/useGossChat';
import { Avatar, Chips, Composer, Mine, PlanCard, Says, Transcript, Turn, TypingDots } from './gossParts';
import type { Opening } from './HomePage';

const THINK_MS = 750;

interface GossChatProps {
  chat: GossChatState;
  opening: Opening;
  open: boolean;
  onClose: () => void;
  onSendPlan: (() => void) | null;
  onStartOver: () => void;
}

/** Goss on phones: the whole screen, one question at a time. */
export const GossChat: React.FC<GossChatProps> = ({ open, onClose, ...rest }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // A native modal: focus stays inside, Escape closes, and focus returns to the opener.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Chat with Goss"
      onClose={onClose}
      className="oa-chat-full fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-deep leading-normal text-white open:flex"
    >
      {open && <Conversation {...rest} onClose={onClose} />}
    </dialog>
  );
};

const Conversation: React.FC<Omit<GossChatProps, 'open'>> = ({ chat, opening, onClose, onSendPlan, onStartOver }) => {
  const { type, goal, pickType, pickGoal } = opening;
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const live = chat.said.length > 0;

  // A short pause before Goss's fixed replies, so they read as answers.
  const [pausing, setPausing] = useState(type !== null && goal === null && !live);
  useEffect(() => {
    if (!pausing) return;
    const timer = setTimeout(() => setPausing(false), THINK_MS);
    return () => clearTimeout(timer);
  }, [pausing, type, goal]);

  useEffect(() => closeRef.current?.focus({ preventScroll: true }), []);
  useFollowConversation(bodyRef, type, goal, pausing, chat.said.length, chat.thinking, chat.quickReplies?.label, chat.leadCaptured, chat.unavailable);

  const choose = (type: PlanKey) => { pickType(type); setPausing(true); };
  const answer = (goal: number) => { pickGoal(goal); setPausing(true); };
  const typing = pausing && !live;

  return (
    <>
      <div className="flex flex-none items-center gap-3 border-b border-line py-3 pr-2.5 pl-[18px]">
        <Avatar />
        <div className="min-w-0 flex-1 leading-[1.25]"><strong className="text-[19px]">Goss</strong><br /><span className="text-[15px] text-fog">AI sales engineer</span></div>
        {(type || live) && !chat.unavailable && !chat.isLoading && (
          <button type="button" onClick={onStartOver} className="min-h-11 px-2.5 text-base font-semibold text-lavender">Start over</button>
        )}
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close chat" className="grid size-12 flex-none place-items-center">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      <div ref={bodyRef} aria-live="polite" className="oa-quiet-scroll relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-5 pb-6">
        <Turn full>
          <Says>Hi, I'm Goss. What are you working on?</Says>
          {!type && !live && (
            <Chips>
              {PLAN_KEYS.map((key) => <button key={key} type="button" className="oa-chip" onClick={() => choose(key)}>{PLANS[key].label}</button>)}
              <button type="button" className="oa-chip" onClick={chat.justExploring}>Just exploring</button>
            </Chips>
          )}
        </Turn>
        {type && <Mine>{PLANS[type].label}</Mine>}
        {type && (goal !== null || !typing) && (goal !== null || !live) && (
          <Turn full>
            <Says>{PLANS[type].question}</Says>
            {goal === null && (
              <Chips>
                {PLANS[type].goals.map((label, i) => <button key={label} type="button" className="oa-chip" onClick={() => answer(i)}>{label}</button>)}
              </Chips>
            )}
          </Turn>
        )}
        {type && goal !== null && <Mine>{PLANS[type].goals[goal]}</Mine>}
        {type && goal !== null && !typing && (
          <Turn full><PlanCard full type={type} goal={goal} stagger={live ? 0 : 0.16} onSend={onSendPlan} /></Turn>
        )}
        {typing && <Turn full><TypingDots /></Turn>}
        <Transcript chat={chat} full />
      </div>

      <div ref={chat.turnstileRef} className="flex flex-none justify-center" />
      <div className="flex flex-none border-t border-line px-3.5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))]">
        <Composer chat={chat} placeholder="Or type your question" />
      </div>
    </>
  );
};
