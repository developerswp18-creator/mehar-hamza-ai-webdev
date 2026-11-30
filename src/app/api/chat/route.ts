import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSiteData } from '@/lib/data';
import { clientKey, rateLimit } from '@/lib/rateLimit';
import { buildSystemPrompt, mockAnswer } from '@/lib/twin';

export const dynamic = 'force-dynamic';

const ChatSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(20)
    .refine((m) => m[m.length - 1]?.role === 'user', 'Last message must be from the user'),
});

export async function POST(req: Request) {
  if (!rateLimit(`chat:${clientKey(req)}`, 20, 60_000) || !rateLimit('chat:global', 300, 60 * 60_000)) {
    return NextResponse.json({ error: 'You are sending messages too quickly. Try again in a minute.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const parsed = ChatSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid chat payload' }, { status: 400 });

  // Claude requires the conversation to start with a user turn.
  const messages = parsed.data.messages.slice(-12);
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const question = messages[messages.length - 1].content;
  const data = await getSiteData();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: mockAnswer(question, data), mode: 'mock' });
  }

  try {
    const client = new Anthropic({ apiKey });
    const res = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
      max_tokens: 700,
      temperature: 0.4,
      system: [{ type: 'text', text: buildSystemPrompt(data), cache_control: { type: 'ephemeral' } }],
      messages,
    });
    const reply = res.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    return NextResponse.json({ reply: reply || mockAnswer(question, data), mode: 'claude' });
  } catch (err) {
    console.error('[chat] Claude request failed, falling back to mock mode:', err instanceof Error ? err.message : err);
    return NextResponse.json({ reply: mockAnswer(question, data), mode: 'mock' });
  }
}
