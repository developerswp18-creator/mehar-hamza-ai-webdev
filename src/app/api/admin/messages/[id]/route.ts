import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { isNotFound, readJson } from '@/lib/admin/http';
import { prisma } from '@/lib/db';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const result = await readJson(req, z.object({ read: z.boolean() }));
  if ('error' in result) return result.error;
  try {
    const msg = await prisma.message.update({ where: { id: (await params).id }, data: { read: result.data.read } });
    return NextResponse.json(msg);
  } catch (err) {
    if (isNotFound(err)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    throw err;
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  try {
    await prisma.message.delete({ where: { id: (await params).id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (isNotFound(err)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    throw err;
  }
}
