import 'server-only';

// Simple in-memory fixed-window limiter. Good enough for a single-instance
// portfolio; swap for Redis/Upstash if you deploy multiple instances.
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    }
    return true;
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}

/**
 * Best-effort client identifier. The leftmost X-Forwarded-For entry is
 * client-controlled, so we use the hop appended by the nearest proxy (rightmost)
 * or the platform-set X-Real-IP. Pair with a global bucket as a backstop.
 */
export function clientKey(req: Request): string {
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const hops = req.headers.get('x-forwarded-for')?.split(',').map((h) => h.trim()).filter(Boolean);
  return hops?.[hops.length - 1] || 'local';
}
