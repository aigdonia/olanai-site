import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import type { PlanKey } from '../../lib/gossPlans';
import { LINKS } from '../../lib/links';
import { DESKTOP, useMediaQuery } from '../../lib/useMediaQuery';
import { Faq } from './Faq';
import { FixedPrice } from './FixedPrice';
import { Hero } from './Hero';
import { Rings } from './parts';
import { Services } from './Services';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { Steps } from './Steps';
import { WhichOne } from './WhichOne';
import { WorkPreview } from './WorkPreview';

// Carries the chat library, which nothing above it needs.
const GossSection = lazy(() => import('./GossSection'));

/** Answers to the chat's two opening questions. Shared because service cards and the hero board can fill them in. */
export interface Opening {
  type: PlanKey | null;
  goal: number | null;
  /** The conversation has started, so the answers behind it can't change. */
  locked: boolean;
  /** Without a goal, picking the same type again changes nothing. */
  begin: (type: PlanKey, goal?: number) => void;
  lock: () => void;
  reset: () => void;
}

const UNANSWERED = { type: null as PlanKey | null, goal: null as number | null, locked: false };

function useOpening(): Opening {
  const [answers, setAnswers] = useState(UNANSWERED);
  return useMemo(() => ({
    ...answers,
    begin: (type, goal) => setAnswers((a) =>
      a.locked || (goal === undefined && a.type === type) ? a : { ...a, type, goal: goal ?? null }),
    lock: () => setAnswers((a) => ({ ...a, locked: true })),
    reset: () => setAnswers(UNANSWERED),
  }), [answers]);
}

const CHAT_BUTTON = 'fixed right-5 bottom-5 z-30 flex items-center gap-2.5 rounded-full bg-violet-brand py-3 pr-5 pl-3.5 text-base leading-[normal] font-semibold shadow-[0_8px_24px_rgba(5,2,8,0.45)] hover:bg-cta';

export const HomePage: React.FC = () => {
  const desktop = useMediaQuery(DESKTOP);
  const opening = useOpening();
  const [chatOpen, setChatOpen] = useState(false);
  const closeChat = useCallback(() => setChatOpen(false), []);
  const nearGoss = useNearGoss();

  // Turning a tablet to desktop width drops the full-screen chat; the conversation carries on inline.
  useEffect(() => { if (desktop) setChatOpen(false); }, [desktop]);

  const start = (type: PlanKey, goal?: number) => {
    opening.begin(type, goal);
    if (!desktop) setChatOpen(true);
  };

  return (
    <div className="overflow-x-clip">
      <SiteHeader />
      <main>
        <Hero onStart={start} />
        <WhichOne onStart={start} />
        <Services onStart={start} />
        <WorkPreview />
        <Steps />
        <FixedPrice />
        <Faq />
        <section id="goss" className="min-h-[600px] bg-linear-[180deg,#240e3c_0%,#2a1145_40%,#3a1866_100%] max-desk:min-h-0">
          <Suspense fallback={null}>
            <GossSection opening={opening} chatOpen={chatOpen} onOpen={start} onClose={closeChat} />
          </Suspense>
        </section>
      </main>
      <SiteFooter />
      {!nearGoss && (desktop
        ? <a href={LINKS.goss} className={CHAT_BUTTON}><Rings size={24} />Chat with Us</a>
        : <button type="button" aria-haspopup="dialog" onClick={() => setChatOpen(true)} className={CHAT_BUTTON}><Rings size={24} />Chat with Us</button>)}
    </div>
  );
};

/** True while the hero or the Goss section is on screen, when a floating button would repeat them. */
function useNearGoss(): boolean {
  const [near, setNear] = useState(true);
  useEffect(() => {
    const visible = new Set<Element>();
    const eye = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setNear(visible.size > 0);
    });
    ['hero', 'goss'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) eye.observe(el);
    });
    return () => eye.disconnect();
  }, []);
  return near;
}
