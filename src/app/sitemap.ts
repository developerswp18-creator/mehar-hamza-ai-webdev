import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { siteUrl } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let lastModified = new Date();
  try {
    const p = await prisma.profile.findUnique({ where: { id: 1 }, select: { updatedAt: true } });
    if (p) lastModified = p.updatedAt;
  } catch {
    /* database not initialised yet */
  }

  return [
    {
      url: `${siteUrl()}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
