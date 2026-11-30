import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isNotFound, readJson } from '@/lib/admin/http';
import { getResource } from '@/lib/admin/resources';
import { ReorderSchema } from '@/lib/admin/schemas';
import { prisma } from '@/lib/db';

type Ctx = { params: Promise<{ resource: string }> };

/** Body: { ids: string[] } in the desired display order. */
export async function POST(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const res = getResource((await params).resource);
  if (!res) return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });

  const result = await readJson(req, ReorderSchema);
  if ('error' in result) return result.error;

  try {
    await prisma.$transaction(async (tx) => {
      const delegate = res.delegate(tx);
      for (const [order, id] of result.data.ids.entries()) {
        await delegate.update({ where: { id }, data: { order } });
      }
    });
  } catch (err) {
    if (isNotFound(err)) return NextResponse.json({ error: 'One or more items no longer exist' }, { status: 404 });
    throw err;
  }
  return NextResponse.json({ ok: true });
}
