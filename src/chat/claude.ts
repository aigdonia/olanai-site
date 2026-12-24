// Connects TanStack AI's chat() to Claude through the official SDK.
//
// Not using @tanstack/ai-anthropic: the release that matches our @tanstack/ai (0.2) predates
// current Claude models. It drops the effort setting, can't use fallbacks, and shows a
// refusal as an empty reply. Revisit when moving to TanStack AI 1.x.
import Anthropic from '@anthropic-ai/sdk';
import { BaseTextAdapter } from '@tanstack/ai/adapters';
import type { DefaultMessageMetadataByModality, ModelMessage, StreamChunk, TextOptions } from '@tanstack/ai';

type Beta = Anthropic.Beta.Messages.BetaMessageParam;
type Block = Anthropic.Beta.Messages.BetaContentBlockParam;

export const CHAT_MODEL = 'claude-sonnet-5-6';

// Claude's (hidden) thinking counts toward this, so it needs far more room than the
// one to three sentences the visitor sees.
const MAX_TOKENS = 4096;

/** One adapter per request: it remembers the turns Claude produced during that request. */
export class ClaudeChatAdapter extends BaseTextAdapter<
  typeof CHAT_MODEL,
  Record<string, never>,
  readonly ['text'],
  DefaultMessageMetadataByModality
> {
  readonly name = 'claude' as const;

  private client: Anthropic;
  // Turns that called a tool, by tool call id. Claude needs them back exactly as it wrote
  // them, thinking included, and TanStack's message format has no place for that.
  private toolTurns = new Map<string, Block[]>();

  constructor(apiKey: string) {
    super({}, CHAT_MODEL);
    this.client = new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 });
  }

  async *chatStream(options: TextOptions<Record<string, never>>): AsyncIterable<StreamChunk> {
    const base = () => ({ id: this.generateId(), model: CHAT_MODEL, timestamp: Date.now() });

    // API errors are thrown on purpose: the caller logs them and shows visitors safe copy.
    const stream = this.client.beta.messages.stream(
      {
        model: CHAT_MODEL,
        max_tokens: MAX_TOKENS,
        output_config: { effort: 'low' }, // short, scripted replies: favour speed
        // If Claude's safety checks decline a message, retry on the model Anthropic recommends.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        // The first prompt is the same for everyone, so it is cached (along with the tools).
        // Anything that varies by visitor must come after it.
        system: (options.systemPrompts ?? []).map((text, i) => ({
          type: 'text' as const,
          text,
          ...(i === 0 && { cache_control: { type: 'ephemeral' as const } }),
        })),
        tools: (options.tools ?? []).map((tool) => ({
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema as Anthropic.Beta.Messages.BetaTool.InputSchema,
        })),
        messages: this.toClaudeMessages(options.messages),
      },
      { signal: options.request?.signal ?? undefined },
    );

    let content = '';
    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        content += event.delta.text;
        yield { ...base(), type: 'content', role: 'assistant', delta: event.delta.text, content };
      }
    }

    const message = await stream.finalMessage();
    const usage = {
      promptTokens:
        message.usage.input_tokens +
        (message.usage.cache_read_input_tokens ?? 0) +
        (message.usage.cache_creation_input_tokens ?? 0),
      completionTokens: message.usage.output_tokens,
      totalTokens: 0,
    };
    usage.totalTokens = usage.promptTokens + usage.completionTokens;

    switch (message.stop_reason) {
      case 'end_turn':
      case 'stop_sequence':
        yield { ...base(), type: 'done', finishReason: 'stop', usage };
        return;

      // The only case where tool calls are complete and safe to run.
      case 'tool_use': {
        // Calls from before a fallback belong to the declined attempt.
        const fallbackAt = message.content.map((block) => block.type).lastIndexOf('fallback');
        const calls = message.content
          .slice(fallbackAt + 1)
          .filter((block): block is Anthropic.Beta.Messages.BetaToolUseBlock => block.type === 'tool_use');
        for (const [index, call] of calls.entries()) {
          if (fallbackAt === -1) this.toolTurns.set(call.id, message.content as Block[]);
          yield {
            ...base(),
            type: 'tool_call',
            index,
            toolCall: {
              id: call.id,
              type: 'function',
              function: { name: call.name, arguments: JSON.stringify(call.input) },
            },
          };
        }
        yield { ...base(), type: 'done', finishReason: 'tool_calls', usage };
        return;
      }

      // Declined, cut off, or anything new: never present it as a finished reply.
      default: {
        const category = message.stop_details?.type === 'refusal' ? ` (${message.stop_details.category})` : '';
        throw new Error(`Claude stopped early: ${message.stop_reason}${category}`);
      }
    }
  }

  async structuredOutput(): Promise<never> {
    throw new Error('Structured output is not used by this chat.');
  }

  private toClaudeMessages(messages: ReadonlyArray<ModelMessage>): Beta[] {
    const result: Beta[] = [];
    for (const message of messages) {
      const text = typeof message.content === 'string' ? message.content : '';

      if (message.role === 'tool') {
        if (!message.toolCallId) continue;
        result.push({
          role: 'user',
          content: [{ type: 'tool_result', tool_use_id: message.toolCallId, content: text }],
        });
        continue;
      }

      const calls = message.role === 'assistant' ? message.toolCalls ?? [] : [];
      const original = calls.length ? this.toolTurns.get(calls[0].id) : undefined;
      const content: Block[] = original ?? [
        ...(text.trim() ? [{ type: 'text' as const, text }] : []),
        ...calls.map((call) => ({
          type: 'tool_use' as const,
          id: call.id,
          name: call.function.name,
          input: JSON.parse(call.function.arguments || '{}'),
        })),
      ];
      // Claude rejects empty messages, and needs the visitor to speak first, so the
      // greeting drawn by the UI is left out.
      if (!content.length || (!result.length && message.role === 'assistant')) continue;
      result.push({ role: message.role, content });
    }
    return result;
  }
}
