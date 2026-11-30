import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isNotFound, readJson } from '@/lib/admin/http';
import { getResource } from '@/lib/admin/resources';

type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res) return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });

  const result = await readJson(req, res.schema);
  if ('error' in result) return result.error;

  try {
    const row = await res.delegate().update({ where: { id }, data: res.toDb(result.data) });
    return NextResponse.json(res.fromDb(row));
  } catch (err) {
    if (isNotFound(err)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    throw err;
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res) return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });

  try {
    await res.delegate().delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (isNotFound(err)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    throw err;
  }
}
