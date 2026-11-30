import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { EXT_TO_MIME, SAFE_FILENAME, UPLOAD_DIR } from '@/lib/uploads';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ path: string[] }> };

/**
 * Serves files from /public/uploads that were added after the build
 * (reached via the /uploads/* rewrite in next.config.ts). Supports HTTP Range
 * requests so uploaded videos can seek.
 */
export async function GET(req: Request, { params }: Ctx) {
  const segments = (await params).path;
  const name = segments.length === 1 ? segments[0] : '';
  if (!SAFE_FILENAME.test(name)) return new Response('Not found', { status: 404 });

  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const type = EXT_TO_MIME[ext];
  if (!type) return new Response('Not found', { status: 404 });

  const file = path.join(UPLOAD_DIR, name);
  let size: number;
  try {
    const s = await stat(file);
    if (!s.isFile()) throw new Error('not a file');
    size = s.size;
  } catch {
    return new Response('Not found', { status: 404 });
  }

  const headers: Record<string, string> = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  };

  const range = req.headers.get('range');
  const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null;
  if (match && (match[1] || match[2])) {
    let start = match[1] ? Number(match[1]) : size - Number(match[2]);
    let end = match[1] && match[2] ? Number(match[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(end, size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });

    const stream = Readable.toWeb(createReadStream(file, { start, end })) as unknown as ReadableStream;
    return new Response(stream, {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }

  const stream = Readable.toWeb(createReadStream(file)) as unknown as ReadableStream;
  return new Response(stream, { status: 200, headers: { ...headers, 'Content-Length': String(size) } });
}
