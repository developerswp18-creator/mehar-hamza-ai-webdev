export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

export function absoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return siteUrl();
  return /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${siteUrl()}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

export const SITE_KEYWORDS = [
  'Mehar Hamza',
  'Full-Stack Web Developer',
  'AI Engineer',
  'Forward Deployed Engineer',
  'FDE',
  'Generative AI',
  'Anthropic Claude',
  'Claude Specialist',
  'LLM Engineer',
  'RAG',
  'Next.js Developer',
  'TypeScript',
];
