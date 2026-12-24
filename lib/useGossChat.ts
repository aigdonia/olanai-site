import { useCallback, useMemo, useRef, useState } from 'react';
import { useChat, fetchServerSentEvents, type UIMessage } from '@tanstack/ai-react';
import { captureLeadTool, type CaptureLeadInput } from '../src/tools/definitions';
import { PLANS, talkRequest, type PlanKey } from './gossPlans';

// Chat API endpoint. In production the Cloudflare Pages Function serves it at the
// same origin (/api/chat); in dev it's the local Express server on :3001. An explicit
// VITE_CHAT_API_URL overrides both if ever needed.
const CHAT_API_URL =
  (import.meta.env.VITE_CHAT_API_URL as string | undefined) ??
  (import.meta.env.DEV ? 'http://localhost:3001/api/chat' : '/api/chat');

// Cloudflare Turnstile sitekey (public). When unset (local dev), the widget and the
// server-side check are both skipped, so dev stays frictionless.
const TURNSTILE_SITEKEY = import.meta.env.VITE_TURNSTILE_SITEKEY as string | undefined;

// Soft-close before the server's hard cap (16) so the UX degrades gracefully.
const MAX_USER_MESSAGES = 12;

// --- Funnel (deterministic, client-side — these forks cost zero LLM tokens) ---

type Stage = 'welcome' | 'discovery' | 'qualify' | 'closed';

interface FunnelContext {
  funnelStage: Stage;
  serviceCategory?: string;
  budgetBand?: string;
  timeline?: string;
}

const BUDGET_OPTIONS = [
  { key: 'under_10k', label: 'Under $10k' },
  { key: '10k_25k', label: '$10k–25k' },
  { key: '25k_50k', label: '$25k–50k' },
  { key: '50k_100k', label: '$50k–100k' },
  { key: 'over_100k', label: '$100k+' },
  { key: 'not_specified', label: 'Not sure yet' },
] as const;

const TIMELINE_OPTIONS = ['ASAP', '1–3 months', '3–6 months', 'Just exploring'] as const;

const GREETING_ID = 'greeting';

// Sent to the model as conversation history. The UI draws its own.
const createGreeting = (): UIMessage => ({
  id: GREETING_ID,
  role: 'assistant',
  parts: [{
    type: 'text',
    content: "Hi, I'm Goss, OlanAI's AI assistant. What are you working on?",
  }],
  createdAt: new Date(),
});

const getMessageText = (message: UIMessage): string =>
  (message.parts ?? [])
    .filter((part): part is { type: 'text'; content: string } => part.type === 'text')
    .map((part) => part.content)
    .join('');

// The server refuses a lead with invalid details; the chat must stay open to fix them.
const leadWasSaved = (toolResult: string): boolean => {
  try {
    const result = JSON.parse(toolResult);
    return result?.success === true && !!result.leadId;
  } catch {
    return false;
  }
};

// Client-side tool for UI feedback - the actual capture happens on the server.
const captureLeadClient = captureLeadTool.client(async (rawArgs) => {
  const args = rawArgs as CaptureLeadInput;
  return {
    success: true,
    message: `Information captured for ${args.name}`,
    leadId: undefined,
  };
});

const lastQuestion = (text: string): string => text.match(/[^.?!]*\?/g)?.pop() ?? '';

/** One-tap answers to Goss's last question. */
export interface QuickReplies {
  label: string;
  options: Array<{ label: string; pick: () => void }>;
}

/**
 * The real Goss: streaming chat, sales funnel, lead capture, limits and bot protection.
 * Rendered twice by the design (inline on desktop, full screen on phones), so it must be
 * called once, above both, to keep a single conversation.
 *
 * `type` is the project type picked in the opening, if any.
 */
export function useGossChat(type: PlanKey | null) {
  const [draft, setDraft] = useState('');
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [stage, setStage] = useState<Stage>('welcome');
  const [openingRequest, setOpeningRequest] = useState<string | undefined>();
  const [budgetBand, setBudgetBand] = useState<string | undefined>();
  const [timeline, setTimeline] = useState<string | undefined>();
  // Mirrors the funnel state so each request ships the latest selections
  // (state updates are async).
  const ctxRef = useRef<FunnelContext>({ funnelStage: 'welcome' });

  const { turnstileRef, getTurnstileToken } = useTurnstile();

  const { messages, sendMessage, isLoading, error, setMessages } = useChat({
    // Resolved per request, so ctxRef.current is current and every request
    // carries a fresh Turnstile token.
    connection: fetchServerSentEvents(CHAT_API_URL, async () => ({
      body: { ...ctxRef.current, turnstileToken: await getTurnstileToken() },
    })),
    initialMessages: useMemo(() => [createGreeting()], []),
    tools: [captureLeadClient],
    onFinish: (message) => {
      if (message.parts?.some((part) => part.type === 'tool-result' && leadWasSaved(part.content))) {
        setLeadCaptured(true);
        setStage('closed');
      }
    },
    onError: (err) => {
      console.error('Chat error:', err);
    },
  });

  const capReached = messages.filter((m) => m.role === 'user').length >= MAX_USER_MESSAGES;
  const over = leadCaptured || stage === 'closed' || capReached;
  // Any request error (provider down, billing, network) locks the chat; the visitor
  // is pointed to email. Raw error text is never shown.
  const unavailable = !!error;
  const canSend = !isLoading && !over && !unavailable;

  /** Send with the funnel moved to `next` (ref updated synchronously, before the request). */
  const send = (text: string, next: Stage, patch?: Partial<FunnelContext>) => {
    ctxRef.current = {
      ...ctxRef.current,
      ...(type && { serviceCategory: PLANS[type].serviceCategory }),
      ...patch,
      funnelStage: next,
    };
    setStage(next);
    void sendMessage(text);
  };

  const sendDraft = () => {
    const text = draft.trim();
    if (!text || !canSend) return;
    setDraft('');
    // The first answer in discovery IS the project description. Only then do we move
    // to qualify, so the budget/timeline replies can't short-circuit discovery.
    send(text, stage === 'welcome' ? 'discovery' : 'qualify');
  };

  /** Both opening questions are answered. */
  const startTalk = (planType: PlanKey, goal: number) => {
    if (!canSend) return;
    const request = talkRequest(planType, goal);
    setOpeningRequest(request);
    send(request, stage === 'welcome' ? 'discovery' : stage, {
      serviceCategory: PLANS[planType].serviceCategory,
    });
  };

  const startOver = () => {
    setMessages([createGreeting()]);
    setDraft('');
    setLeadCaptured(false);
    setStage('welcome');
    setOpeningRequest(undefined);
    setBudgetBand(undefined);
    setTimeline(undefined);
    ctxRef.current = { funnelStage: 'welcome' };
  };

  const said = messages
    .filter((m) => m.id !== GREETING_ID)
    .map((m) => ({ id: m.id, mine: m.role === 'user', text: getMessageText(m) }))
    // The opening request repeats the two answers already on screen.
    .filter((m) => m.text && !(m.mine && m.text === openingRequest));

  // Answer buttons follow the question Goss actually asked, so the two can't disagree.
  const last = said[said.length - 1];
  const asked = canSend && last && !last.mine ? lastQuestion(last.text) : '';
  let quickReplies: QuickReplies | null = null;
  if (!budgetBand && /\bbudget\b/i.test(asked)) {
    quickReplies = {
      label: 'Budget',
      options: BUDGET_OPTIONS.map(({ key, label }) => ({
        label,
        pick: () => {
          setBudgetBand(key);
          send(`My budget is around: ${label}.`, 'qualify', { budgetBand: key });
        },
      })),
    };
  } else if (!timeline && /\btimeline\b/i.test(asked)) {
    quickReplies = {
      label: 'Timeline',
      options: TIMELINE_OPTIONS.map((label) => ({
        label,
        pick: () => {
          setTimeline(label);
          send(`My timeline: ${label}.`, 'qualify', { timeline: label });
        },
      })),
    };
  }

  return {
    /** Everything after the opening. */
    said,
    /** The visitor has sent something. */
    live: messages.some((m) => m.role === 'user'),
    /** True until the reply starts to stream in. */
    thinking: isLoading && last?.mine !== false,
    draft,
    setDraft,
    sendDraft,
    startTalk,
    startOver,
    quickReplies,
    canSend,
    isLoading,
    leadCaptured,
    capReached,
    over,
    unavailable,
    /** Attach to an empty element inside the visible chat. */
    turnstileRef,
  };
}

export type GossChatState = ReturnType<typeof useGossChat>;

/**
 * Cloudflare Turnstile (bot protection). The widget follows whichever chat is on screen:
 * a challenge drawn behind the phone's modal chat could not be reached.
 */
function useTurnstile() {
  const widgetId = useRef<string | null>(null);
  const waiting = useRef<Array<(token: string) => void>>([]);

  const execute = useCallback(() => {
    const ts = (window as any).turnstile;
    try {
      ts.reset(widgetId.current);
      ts.execute(widgetId.current);
    } catch {
      waiting.current.splice(0).forEach((resolve) => resolve(''));
    }
  }, []);

  // Resolves to '' when Turnstile isn't configured/ready (dev), in which case the
  // server skips verification.
  const getTurnstileToken = useCallback((): Promise<string> => {
    if (!TURNSTILE_SITEKEY || !(window as any).turnstile || !widgetId.current) return Promise.resolve('');
    return new Promise((resolve) => {
      waiting.current.push(resolve);
      execute();
    });
  }, [execute]);

  const turnstileRef = useCallback((el: HTMLDivElement | null) => {
    if (!TURNSTILE_SITEKEY || !el) return;
    let gone = false;
    const flush = (token: string) => waiting.current.splice(0).forEach((resolve) => resolve(token));

    const render = () => {
      const ts = (window as any).turnstile;
      if (gone || !ts || widgetId.current) return;
      widgetId.current = ts.render(el, {
        sitekey: TURNSTILE_SITEKEY,
        execution: 'execute',
        appearance: 'interaction-only',
        callback: flush,
        'error-callback': () => flush(''),
      });
      // A message was still waiting for its token when the previous chat closed.
      if (waiting.current.length) execute();
    };

    // The script may still be loading — poll briefly until it's available.
    const tryRender = () => {
      const ts = (window as any).turnstile;
      if (!ts?.ready) return false;
      ts.ready(render);
      return true;
    };
    const poll = tryRender() ? undefined : setInterval(() => { if (tryRender()) clearInterval(poll); }, 300);

    return () => {
      gone = true;
      clearInterval(poll);
      if (widgetId.current) (window as any).turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [execute]);

  return { turnstileRef, getTurnstileToken };
}
