import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminPassword, passwordMatches } from '@/lib/auth';
import { clientKey, rateLimit } from '@/lib/rateLimit';
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from '@/lib/session';

const LoginSchema = z.object({ password: z.string().min(1).max(500) });

export async function POST(req: Request) {
  if (!rateLimit(`login:${clientKey(req)}`, 10, 15 * 60_000) || !rateLimit('login:global', 50, 15 * 60_000)) {
    return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  }

  const expected = adminPassword();
  if (!expected || (process.env.NODE_ENV === 'production' && (process.env.AUTH_SECRET?.length ?? 0) < 32)) {
    return NextResponse.json({ error: 'Admin is not configured. Set ADMIN_PASSWORD and AUTH_SECRET.' }, { status: 503 });
  }

  const parsed = LoginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !passwordMatches(parsed.data.password, expected)) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(), {
    httpOnly: true,
    // Secure cookies are dropped over plain HTTP, so follow the actual protocol.
    secure: (req.headers.get('x-forwarded-proto') ?? new URL(req.url).protocol.replace(':', '')) === 'https',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
