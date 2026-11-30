import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { readJson } from '@/lib/admin/http';
import { ProfileSchema } from '@/lib/admin/schemas';
import { getProfile } from '@/lib/data';
import { prisma } from '@/lib/db';

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return NextResponse.json(await getProfile());
}

export async function PUT(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const result = await readJson(req, ProfileSchema);
  if ('error' in result) return result.error;

  const { metrics, webSkills, aiSkills, ...rest } = result.data;
  const data = { ...rest, metrics: JSON.stringify(metrics), webSkills: JSON.stringify(webSkills), aiSkills: JSON.stringify(aiSkills) };
  await prisma.profile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  return NextResponse.json(await getProfile());
}
