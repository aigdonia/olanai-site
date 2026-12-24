// Runtime-agnostic chat core, shared by the local Express dev server
// (server/index.ts) and the Cloudflare Pages Function (functions/api/chat.ts).
// Uses only the global `fetch` + an injected `env` object — no Node built-ins —
// so it runs unchanged on Node and on the Workers runtime.
import { chat, toServerSentEventsStream } from '@tanstack/ai';
import { captureLeadInputSchema, captureLeadTool } from '../tools/definitions';
import { ClaudeChatAdapter } from './claude';
import { OLANAI_SYSTEM_PROMPT } from './system-prompt';

export interface ChatEnv {
  ANTHROPIC_API_KEY?: string;
  SHEET_WEBHOOK_URL?: string;
  SHEET_WEBHOOK_TOKEN?: string;
  DISCORD_WEBHOOK_URL?: string;
  SLACK_WEBHOOK_URL?: string;
  TURNSTILE_SECRET?: string;
}

// Abuse caps. Per-turn cap stops one session running up the bill; the size caps
// stop oversized-prompt cost-inflation attacks.
export const MAX_USER_MESSAGES = 16;
export const MAX_MESSAGES = 50;          // total entries in the conversation
export const MAX_MESSAGE_CHARS = 4000;   // per single message
export const MAX_TOTAL_CHARS = 16000;    // combined across the conversation

/** Thrown when the conversation exceeds the message cap (adapters map this to 429). */
export class MessageCapError extends Error {}
/** Thrown when the model API key is missing/placeholder (adapters map this to 500). */
export class ConfigError extends Error {}
/** Thrown on a malformed/oversized request body (adapters map this to 400). */
export class BadRequestError extends Error {}
/** Thrown when bot verification (Turnstile) fails (adapters map this to 403). */
export class ForbiddenError extends Error {}

/**
 * Verify a Cloudflare Turnstile token when TURNSTILE_SECRET is configured.
 * No-op when unset (e.g. local dev) so development stays frictionless.
 * Throws ForbiddenError on a missing/invalid token.
 */
export async function verifyTurnstileIfConfigured(
  body: any,
  env: ChatEnv,
  remoteIp?: string | null,
): Promise<void> {
  const secret = env.TURNSTILE_SECRET;
  if (!secret) return; // not configured — skip (dev/local)

  const token = typeof body?.turnstileToken === 'string' ? body.turnstileToken : '';
  if (!token) throw new ForbiddenError('Verification required.');

  const form = new URLSearchParams();
  form.set('secret', secret);
  form.set('response', token);
  if (remoteIp) form.set('remoteip', remoteIp);

  try {
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    const result = (await resp.json()) as { success?: boolean };
    if (!result.success) throw new ForbiddenError('Verification failed.');
  } catch (err) {
    if (err instanceof ForbiddenError) throw err;
    // Network/parse failure verifying — fail closed.
    throw new ForbiddenError('Verification unavailable.');
  }
}

interface Lead {
  id: string;
  name: string;
  email: string;
  projectSummary: string;
  budget?: string;
  priority?: string;
  timeline?: string;
  companyName?: string;
  serviceCategory?: string;
  fitScore?: string;
  fitReason?: string;
  additionalNotes?: string;
  capturedAt: Date;
}

// The only values the page can send. Anything else is dropped: these end up in the system prompt.
const CONTEXT_FIELDS = [
  ['funnelStage', 'Current funnel stage', ['welcome', 'discovery', 'qualify', 'closed']],
  ['serviceCategory', 'Visitor selected service', captureLeadInputSchema.shape.serviceCategory.unwrap().options],
  ['budgetBand', 'Visitor indicated budget', captureLeadInputSchema.shape.budget.unwrap().options],
  ['timeline', 'Visitor indicated timeline', ['ASAP', '1–3 months', '3–6 months', 'Just exploring']],
] as const;

// Build a short, dynamic context system prompt from the funnel state the client sends.
function buildContextPrompt(body: any): string | null {
  const parts = CONTEXT_FIELDS
    .filter(([field, , allowed]) => (allowed as readonly unknown[]).includes(body?.[field]))
    .map(([field, label]) => `${label}: ${body[field]}.`);
  if (parts.length === 0) return null;
  if (body.funnelStage === 'qualify') {
    // The page shows answer buttons when it finds these words in the question.
    const next = [!body.budgetBand && 'budget (say "budget")', !body.timeline && 'timeline (say "timeline")', 'name and email'];
    parts.push(`Your next question is about ONE thing only: the first of these the visitor hasn't already given: ${next.filter(Boolean).join(', then ')}.`);
  }
  return `CONVERSATION CONTEXT (from the UI):\n${parts.join('\n')}`;
}

// The history comes from the browser, so keep only what was said. Tool calls and results in
// it could be forged: TanStack would run them, saving fake leads without the model.
function spokenMessages(messages: any[]): Array<{ role: 'user' | 'assistant'; content: string }> {
  return messages
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content }));
}

// Visitors influence these values, and Sheets runs text that starts like a formula.
const asSheetText = (value = ''): string => (/^\s*[=+\-@]/.test(value) ? `'${value}` : value);

// Append the lead as a row in a Google Sheet via an Apps Script web-app webhook.
async function appendLeadToSheet(lead: Lead, env: ChatEnv) {
  const sheetUrl = env.SHEET_WEBHOOK_URL;
  if (!sheetUrl) {
    console.log('No SHEET_WEBHOOK_URL configured. Lead not written to sheet.');
    return;
  }
  try {
    const resp = await fetch(sheetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: env.SHEET_WEBHOOK_TOKEN || '',
        capturedAt: lead.capturedAt.toISOString(),
        name: asSheetText(lead.name),
        email: asSheetText(lead.email),
        companyName: asSheetText(lead.companyName),
        serviceCategory: lead.serviceCategory || '',
        projectSummary: asSheetText(lead.projectSummary),
        budget: lead.budget || '',
        timeline: asSheetText(lead.timeline),
        priority: lead.priority || '',
        fitScore: lead.fitScore || '',
        fitReason: asSheetText(lead.fitReason),
        additionalNotes: asSheetText(lead.additionalNotes),
        leadId: lead.id,
      }),
    });
    // Apps Script returns 200 even on rejection, so inspect the body.
    const body = await resp.text();
    if (body.includes('"ok":true')) {
      console.log('Lead appended to Google Sheet');
    } else {
      console.error('Google Sheet rejected the lead:', resp.status, body.slice(0, 200));
    }
  } catch (error) {
    console.error('Failed to append lead to Google Sheet:', error);
  }
}

// Optional Discord/Slack notification.
async function sendLeadNotification(lead: Lead, env: ChatEnv) {
  const webhookUrl = env.DISCORD_WEBHOOK_URL || env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) return;

  const fitLabel = lead.fitScore ? lead.fitScore.toUpperCase() : 'UNSCORED';
  const message = {
    content: `**New Lead Captured — ${fitLabel}** \n\n` +
      `**Name:** ${lead.name}\n` +
      `**Email:** ${lead.email}\n` +
      `**Service:** ${lead.serviceCategory || 'Not specified'}\n` +
      `**Project:** ${lead.projectSummary}\n` +
      `**Budget:** ${lead.budget || 'Not specified'}\n` +
      `**Priority:** ${lead.priority || 'Not specified'}\n` +
      `**Timeline:** ${lead.timeline || 'Not specified'}\n` +
      `**Company:** ${lead.companyName || 'Not specified'}\n` +
      `**Fit:** ${fitLabel}${lead.fitReason ? ` — ${lead.fitReason}` : ''}\n` +
      `**Lead ID:** ${lead.id}\n` +
      `**Captured At:** ${lead.capturedAt.toISOString()}`,
  };
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
  } catch (error) {
    console.error('Failed to send webhook notification:', error);
  }
}

// The capture_lead server tool, closing over env for the Sheet/notification writes.
function createCaptureLeadServer(env: ChatEnv) {
  let saved = false; // one lead per request
  return captureLeadTool.server(async (rawArgs) => {
    if (saved) return { success: false, message: 'The lead is already saved. Do not call this again.' };
    // The model fills these in, so check them before anything reaches the Sheet.
    const parsed = captureLeadInputSchema.safeParse(
      Object.fromEntries(Object.entries(rawArgs ?? {}).filter(([, value]) => value !== null)),
    );
    if (!parsed.success) {
      const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      console.error('Lead not saved, invalid details:', problems);
      return {
        success: false,
        message: `NOT saved. Fix these and call capture_lead again, asking the visitor only for what is missing or wrong: ${problems}`,
      };
    }
    const args = parsed.data;
    saved = true;
    const leadId = `LEAD_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    const lead: Lead = {
      id: leadId,
      name: args.name,
      email: args.email,
      projectSummary: args.projectSummary,
      budget: args.budget,
      priority: args.priority,
      timeline: args.timeline,
      companyName: args.companyName,
      serviceCategory: args.serviceCategory,
      fitScore: args.fitScore,
      fitReason: args.fitReason,
      additionalNotes: args.additionalNotes,
      capturedAt: new Date(),
    };

    console.log('\n=== NEW LEAD CAPTURED ===');
    console.log(JSON.stringify(lead, null, 2));
    console.log('=========================\n');

    await Promise.allSettled([
      appendLeadToSheet(lead, env),
      sendLeadNotification(lead, env),
    ]);

    return {
      success: true,
      message: `Thanks ${args.name}! Your information has been saved. Our team will reach out to ${args.email} within 24 hours to discuss your project.`,
      leadId,
    };
  });
}

/**
 * Build the chat SSE stream for a request body. Pure logic — the caller (Express
 * or the Pages Function) handles transport. Throws BadRequestError / MessageCapError /
 * ConfigError for the caller to map to HTTP status codes.
 */
export function runChatStream(body: any, env: ChatEnv): ReadableStream<Uint8Array> {
  if (!Array.isArray(body?.messages)) {
    throw new BadRequestError('Messages array is required');
  }
  const messages = spokenMessages(body.messages);

  // Size caps — reject oversized payloads before spending any model tokens.
  if (messages.length > MAX_MESSAGES) {
    throw new BadRequestError('Too many messages.');
  }
  let totalChars = 0;
  for (const m of messages) {
    if (m.content.length > MAX_MESSAGE_CHARS) throw new BadRequestError('Message too long.');
    totalChars += m.content.length;
  }
  if (totalChars > MAX_TOTAL_CHARS) throw new BadRequestError('Conversation too long.');

  const userMessageCount = messages.filter((m) => m.role === 'user').length;
  if (messages.at(-1)?.role !== 'user') {
    throw new BadRequestError('The last message must be from the visitor.');
  }
  if (userMessageCount > MAX_USER_MESSAGES) {
    throw new MessageCapError(
      "Let's continue this over email — reach us at hello@olanai.tech and the team will pick it up.",
    );
  }

  // Passed in explicitly: process.env doesn't exist on the Cloudflare Workers runtime.
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new ConfigError('ANTHROPIC_API_KEY not configured.');
  }

  const contextPrompt = buildContextPrompt(body);
  const systemPrompts = contextPrompt
    ? [OLANAI_SYSTEM_PROMPT, contextPrompt]
    : [OLANAI_SYSTEM_PROMPT];

  const response = chat({
    adapter: new ClaudeChatAdapter(apiKey),
    messages,
    systemPrompts,
    tools: [createCaptureLeadServer(env)],
  });

  return toServerSentEventsStream(sanitizeErrors(response)) as ReadableStream<Uint8Array>;
}

// Visitor-safe copy for any upstream/provider failure. The raw provider error
// (billing, quota, keys, stack traces) is logged server-side only.
export const PUBLIC_CHAT_ERROR =
  "Goss is taking a short break. Please try again in a moment, or email hello@olanai.tech and we'll reply within 24 hours.";

// Provider adapters yield `{ type: 'error', error: { message } }` chunks with the
// raw upstream message (e.g. billing errors), and toServerSentEventsStream
// forwards thrown errors' messages verbatim. Replace both with PUBLIC_CHAT_ERROR.
async function* sanitizeErrors<T>(stream: AsyncIterable<T>): AsyncIterable<T> {
  try {
    for await (const chunk of stream) {
      const c = chunk as any;
      if (c?.type === 'error' || c?.type === 'RUN_ERROR') {
        console.error('Chat provider error:', JSON.stringify(c.error ?? c));
        yield { ...c, error: { message: PUBLIC_CHAT_ERROR } } as T;
        continue;
      }
      yield chunk;
    }
  } catch (err) {
    console.error('Chat stream error:', err);
    yield { type: 'error', timestamp: Date.now(), error: { message: PUBLIC_CHAT_ERROR } } as T;
  }
}
