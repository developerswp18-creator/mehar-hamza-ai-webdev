import 'server-only';
import { NextResponse } from 'next/server';
import type { z } from 'zod';

export async function readJson<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<{ data: z.infer<T> } | { error: NextResponse }> {
  const body = await req.json().catch(() => undefined);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue?.path.join('.') || 'body';
    return { error: NextResponse.json({ error: `${where}: ${issue?.message ?? 'Invalid input'}` }, { status: 400 }) };
  }
  return { data: parsed.data };
}

export function isNotFound(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code?: string }).code === 'P2025';
}
