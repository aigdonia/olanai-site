import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL } from '../../lib/cta';
import { PLAN_KEYS, PLANS, type PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import { useFollowConversation } from '../../lib/useFollowConversation';
import type { GossChatState } from '../../lib/useGossChat';
import { Avatar, Chips, Composer, Mine, Says, TypingDots } from './gossParts';
import type { Opening } from './HomePage';

const THINK_MS = 600;

export interface ConversationProps {
  chat: GossChatState;
  opening: Opening;
  onStartOver: () => void;
  /** Only in the phone's full-screen chat. */
  onClose?: () => void;
}

/** The whole chat, one question at a time. Fills its parent, which must be a flex column. */
export const Conversation: React.FC<ConversationProps> = ({ chat, opening, onStartOver, onClose }) => {
  const { type, goal } = opening;
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const started = type !== null || chat.live;

  // A short pause before the fixed follow-up question, so it reads as an answer.
  const [pausing, setPausing] = useState(!!onClose && type !== null && goal === null && !chat.live);
  useEffect(() => {
    if (!pausing) return;
    const timer = setTimeout(() => setPausing(false), THINK_MS);
    return () => clearTimeout(timer);
  }, [pausing]);

  useEffect(() => closeRef.current?.focus({ preventScroll: true }), []);
  useFollowConversation(bodyRef, type, goal, pausing, chat.said.length, chat.isLoading, chat.quickReplies?.label, chat.unavailable, chat.leadCaptured);

  // Tapped buttons disappear. Focus stays in the conversation, just before whatever comes next.
  const tap = (action: () => void) => () => {
    action();
    bodyRef.current?.focus({ preventScroll: true });
  };
  const choose = (key: PlanKey) => { opening.begin(key); setPausing(true); };
  const typing = chat.thinking || (pausing && !chat.live);

  return (
    <>
      <div className="flex flex-none items-center gap-3 border-b border-line py-3 pr-2.5 pl-[18px]">
        <Avatar />
        <div className="min-w-0 flex-1 leading-[1.25]"><strong className="text-[19px]">Goss</strong><br /><span className="text-[15px] text-fog">OlanAI's AI assistant</span></div>
        {started && !chat.unavailable && !chat.isLoading && (
          <button type="button" onClick={tap(onStartOver)} className="min-h-11 px-2.5 text-base font-semibold text-lavender">Start over</button>
        )}
        {onClose && (
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close chat" className="grid size-12 flex-none place-items-center">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        )}
      </div>

      <div ref={bodyRef} role="log" aria-label="Conversation" tabIndex={0} className="oa-quiet-scroll relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-[18px] pt-5 pb-6">
        <Says>Hi, what are you working on?</Says>
        {!started && (
          <Chips label="Project type">
            {PLAN_KEYS.map((key) => <button key={key} type="button" className="oa-chip" onClick={tap(() => choose(key))}>{PLANS[key].label}</button>)}
          </Chips>
        )}
        {type && <Mine>{PLANS[type].label}</Mine>}
        {type && (!pausing || chat.live) && <Says>{PLANS[type].question}</Says>}
        {type && goal === null && !pausing && !chat.live && (
          <Chips label={PLANS[type].question}>
            {PLANS[type].goals.map((label, i) => <button key={label} type="button" className="oa-chip" onClick={tap(() => opening.begin(type, i))}>{label}</button>)}
          </Chips>
        )}
        {type && goal !== null && <Mine>{PLANS[type].goals[goal]}</Mine>}

        {chat.said.map((m) => m.mine ? <Mine key={m.id}>{m.text}</Mine> : <Says key={m.id}>{m.text}</Says>)}
        {typing && <TypingDots />}
        {chat.quickReplies && (
          <Chips label={chat.quickReplies.label}>
            {chat.quickReplies.options.map((o) => <button key={o.label} type="button" className="oa-chip" onClick={tap(o.pick)}>{o.label}</button>)}
          </Chips>
        )}
        {/* Never the raw error: it may carry provider details. */}
        {chat.unavailable && !chat.isLoading && (
          <Says>I'm taking a short break right now. Email <a href={LINKS.email} className="underline">{CONTACT_EMAIL}</a> and the team will reply within 24 hours.</Says>
        )}
      </div>

      <div ref={chat.turnstileRef} className="flex flex-none justify-center" />
      <div className="flex flex-none border-t border-line px-3.5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))]">
        <Composer chat={chat} placeholder={chat.live ? 'Type your message' : 'Or type your question'} />
      </div>
    </>
  );
};
