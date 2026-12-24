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

/** Goss's opening answers. Shared because the hero board and service cards can fill them in. */
export interface Opening {
  type: PlanKey | null;
  goal: number | null;
  /** The visitor has started talking about it, so the answers behind it can't change. */
  locked: boolean;
  pick: (type: PlanKey, goal: number) => void;
  /** Picks a type and asks for the goal again, unless it's the same type. */
  pickType: (type: PlanKey) => void;
  pickGoal: (goal: number) => void;
  lock: (type: PlanKey, goal: number) => void;
  reset: () => void;
}

const UNANSWERED = { type: null as PlanKey | null, goal: null as number | null, locked: false };

function useOpening(): Opening {
  const [answers, setAnswers] = useState(UNANSWERED);
  return useMemo(() => {
    const change = (next: (a: typeof UNANSWERED) => Partial<typeof UNANSWERED>) =>
      setAnswers((a) => (a.locked ? a : { ...a, ...next(a) }));
    return {
      ...answers,
      pick: (type, goal) => change(() => ({ type, goal })),
      pickType: (type) => change((a) => (a.type === type ? {} : { type, goal: null })),
      pickGoal: (goal) => change(() => ({ goal })),
      lock: (type, goal) => setAnswers({ type, goal, locked: true }),
      reset: () => setAnswers(UNANSWERED),
    };
  }, [answers]);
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

  const start = (type: PlanKey) => {
    if (desktop) {
      if (opening.type !== type) opening.pick(type, 0);
    } else {
      opening.pickType(type);
      setChatOpen(true);
    }
  };

  return (
    <div className="overflow-x-clip">
      <SiteHeader />
      <main>
        <Hero onPickGoal={(goal) => opening.pick('tool', goal)} />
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
