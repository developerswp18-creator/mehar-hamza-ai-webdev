import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

// Static segment: takes precedence over /api/admin/[resource].
export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const messages = await prisma.message.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
  return NextResponse.json(messages);
}
