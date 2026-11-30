import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { clientKey, rateLimit } from '@/lib/rateLimit';

const ContactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Enter a valid email').max(200),
  company: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(10, 'Message should be at least 10 characters').max(5000),
  // Honeypot: real users never fill this hidden field.
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientKey(req)}`, 5, 10 * 60_000) || !rateLimit('contact:global', 100, 60 * 60_000)) {
    return NextResponse.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
  }

  const { name, email, company, message } = parsed.data;
  try {
    await prisma.message.create({ data: { name, email, company, body: message } });
  } catch (err) {
    console.error('[contact] failed to save message', err);
    return NextResponse.json({ error: 'Could not save your message. Please email directly.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
