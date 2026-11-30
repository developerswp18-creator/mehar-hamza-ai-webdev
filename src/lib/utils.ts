export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * next/image cannot optimise SVGs or arbitrary remote hosts without config, and
 * runtime uploads are served through a rewrite (not present at build time), so
 * those are rendered as-is.
 */
export function shouldSkipOptimization(src: string): boolean {
  if (src.startsWith('https://res.cloudinary.com/')) return src.endsWith('.svg');
  return src.endsWith('.svg') || /^https?:\/\//.test(src) || src.startsWith('/uploads/');
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
