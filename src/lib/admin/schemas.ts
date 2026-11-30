import { z } from 'zod';

/** Accepts '', a site-relative path ("/uploads/x.png") or an absolute http(s) URL. */
export const urlOrPath = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === '' || (v.startsWith('/') && !v.startsWith('//')) || /^https?:\/\/[^\s]+$/i.test(v), {
    message: 'Must be an http(s) URL or a /path',
  });

const text = (max: number) => z.string().trim().max(max);
const list = (maxItems: number, maxLen: number) => z.array(z.string().trim().min(1).max(maxLen)).max(maxItems);

export const ProfileSchema = z.object({
  name: text(100).min(1),
  headline: text(200).min(1),
  badge: text(200),
  tagline: text(300),
  bio: text(3000),
  webStory: text(2000),
  aiStory: text(2000),
  philosophy: text(1000),
  portraitUrl: urlOrPath,
  location: text(120),
  email: z.union([z.literal(''), z.string().trim().email().max(200)]),
  githubUrl: urlOrPath,
  linkedinUrl: urlOrPath,
  resumeUrl: urlOrPath,
  metrics: z.array(z.object({ value: text(20).min(1), label: text(80).min(1) })).max(8),
  webSkills: list(40, 40),
  aiSkills: list(40, 40),
});

export const ProjectSchema = z.object({
  title: text(160).min(1),
  category: z.enum(['ai', 'fullstack', 'fde']),
  summary: text(500),
  problem: text(2000),
  solution: text(2000),
  architecture: list(20, 80),
  techStack: list(30, 40),
  imageUrl: urlOrPath,
  liveUrl: urlOrPath,
  githubUrl: urlOrPath,
});

export const CertificateSchema = z.object({
  title: text(200).min(1),
  issuer: text(120).min(1),
  category: z.enum(['genai', 'claude', 'fullstack']),
  issuedAt: text(40),
  credentialId: text(120),
  description: text(1000),
  imageUrl: urlOrPath,
  verifyUrl: urlOrPath,
});

export const GallerySchema = z.object({
  type: z.enum(['photo', 'video']),
  src: urlOrPath.refine((v) => v.length > 0, 'Media source is required'),
  posterUrl: urlOrPath,
  title: text(160).min(1),
  caption: text(500),
  size: z.enum(['sm', 'wide', 'tall', 'lg']),
});

export const ReorderSchema = z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(500) });
