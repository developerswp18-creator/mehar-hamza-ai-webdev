import 'server-only';
import { cache } from 'react';
import { prisma } from './db';
import { parseJson, parseStringList } from './json';
import {
  placeholderCertificates,
  placeholderGallery,
  placeholderProfile,
  placeholderProjects,
} from './placeholder';
import type {
  CertificateCategory,
  CertificateVM,
  GallerySize,
  GalleryVM,
  Metric,
  ProfileVM,
  ProjectCategory,
  ProjectVM,
  SiteData,
} from './types';

export async function getProfile(): Promise<ProfileVM> {
  const p = await prisma.profile.findUnique({ where: { id: 1 } });
  if (!p) return placeholderProfile;
  return {
    name: p.name,
    headline: p.headline,
    badge: p.badge,
    tagline: p.tagline,
    bio: p.bio,
    webStory: p.webStory,
    aiStory: p.aiStory,
    philosophy: p.philosophy,
    portraitUrl: p.portraitUrl,
    location: p.location,
    email: p.email,
    githubUrl: p.githubUrl,
    linkedinUrl: p.linkedinUrl,
    resumeUrl: p.resumeUrl,
    metrics: parseJson<Metric[]>(p.metrics, []),
    webSkills: parseStringList(p.webSkills),
    aiSkills: parseStringList(p.aiSkills),
  };
}

async function getProjects(): Promise<ProjectVM[]> {
  const rows = await prisma.project.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category as ProjectCategory,
    summary: r.summary,
    problem: r.problem,
    solution: r.solution,
    architecture: parseStringList(r.architecture),
    techStack: parseStringList(r.techStack),
    imageUrl: r.imageUrl,
    liveUrl: r.liveUrl,
    githubUrl: r.githubUrl,
  }));
}

async function getCertificates(): Promise<CertificateVM[]> {
  const rows = await prisma.certificate.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    category: r.category as CertificateCategory,
    issuedAt: r.issuedAt,
    credentialId: r.credentialId,
    description: r.description,
    imageUrl: r.imageUrl,
    verifyUrl: r.verifyUrl,
  }));
}

async function getGallery(): Promise<GalleryVM[]> {
  const rows = await prisma.galleryItem.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
  return rows.map((r) => ({
    id: r.id,
    type: r.type === 'video' ? 'video' : 'photo',
    src: r.src,
    posterUrl: r.posterUrl,
    title: r.title,
    caption: r.caption,
    size: r.size as GallerySize,
  }));
}

/**
 * Loads all public site content. If the database is missing or not yet
 * migrated (first run before `npm run setup`), falls back to placeholder data
 * so the site still renders.
 */
export const getSiteData = cache(async (): Promise<SiteData> => {
  try {
    const [profile, projects, certificates, gallery] = await Promise.all([
      getProfile(),
      getProjects(),
      getCertificates(),
      getGallery(),
    ]);
    return { profile, projects, certificates, gallery };
  } catch (err) {
    console.warn('[data] Database unavailable, using placeholder content. Run `npm run setup`.', err instanceof Error ? err.message : err);
    return {
      profile: placeholderProfile,
      projects: placeholderProjects,
      certificates: placeholderCertificates,
      gallery: placeholderGallery,
    };
  }
});
