export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** next/image cannot optimise SVGs or arbitrary remote hosts without config. */
export function shouldSkipOptimization(src: string): boolean {
  return src.endsWith('.svg') || /^https?:\/\//.test(src);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
