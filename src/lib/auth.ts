import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from './session';

/** Configured admin password; a dev-only default keeps local setup zero-config. */
export function adminPassword(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (pw) return pw;
  return process.env.NODE_ENV !== 'production' ? 'admin' : null;
}

export function passwordMatches(input: string, expected: string): boolean {
  // Hash both sides so lengths match and comparison is constant-time.
  const a = createHash('sha256').update(input).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/**
 * Guard for admin API routes. Returns an error response, or null when allowed.
 * Mutations also require a same-origin request (defence in depth on top of SameSite=Lax).
 */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const origin = req.headers.get('origin');
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
    if (origin && host) {
      let originHost = '';
      try {
        originHost = new URL(origin).host;
      } catch {
        /* "null" or malformed origin → treated as cross-origin */
      }
      if (originHost !== host) return NextResponse.json({ error: 'Cross-origin request blocked' }, { status: 403 });
    }
  }
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return null;
}
