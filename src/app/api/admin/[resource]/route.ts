import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { readJson } from '@/lib/admin/http';
import { getResource } from '@/lib/admin/resources';

type Ctx = { params: Promise<{ resource: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const res = getResource((await params).resource);
  if (!res) return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });

  const rows = await res.delegate().findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] });
  return NextResponse.json(rows.map(res.fromDb));
}

export async function POST(req: Request, { params }: Ctx) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const res = getResource((await params).resource);
  if (!res) return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });

  const result = await readJson(req, res.schema);
  if ('error' in result) return result.error;

  const delegate = res.delegate();
  const { _max } = await delegate.aggregate({ _max: { order: true } });
  const row = await delegate.create({ data: { ...res.toDb(result.data), order: (_max.order ?? -1) + 1 } });
  return NextResponse.json(res.fromDb(row), { status: 201 });
}
