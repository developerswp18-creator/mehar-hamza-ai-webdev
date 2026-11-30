// Edge-safe session helpers (used by middleware and server code).
import { jwtVerify, SignJWT } from 'jose';

export const SESSION_COOKIE = 'mh_admin_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const DEV_SECRET = 'dev-only-insecure-secret-change-me-in-env-0123456789';

function secretKey(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 32) return new TextEncoder().encode(secret);
  // Allow zero-config local development only.
  if (process.env.NODE_ENV !== 'production') return new TextEncoder().encode(DEV_SECRET);
  return null;
}

export async function signSession(): Promise<string> {
  const key = secretKey();
  if (!key) throw new Error('AUTH_SECRET must be set (32+ characters) in production');
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key);
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  const key = secretKey();
  if (!token || !key) return false;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    return payload.role === 'admin';
  } catch {
    return false;
  }
}
