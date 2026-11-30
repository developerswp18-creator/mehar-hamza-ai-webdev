import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { cloudinaryConfig, uploadToCloudinary } from '@/lib/cloudinary';
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, MIME_TO_EXT, UPLOAD_DIR } from '@/lib/uploads';

export const runtime = 'nodejs';

/**
 * multipart/form-data with a single `file` field → { url }.
 * With Cloudinary credentials set, the file goes to Cloudinary and `url` is its secure_url;
 * otherwise it is written to /public/uploads and `url` is "/uploads/<name>".
 * (The admin UI sends large files straight to Cloudinary via /api/admin/upload/sign.)
 */
export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const declared = Number(req.headers.get('content-length') ?? 0);
  if (declared > MAX_VIDEO_BYTES + 1024 * 1024) {
    return NextResponse.json({ error: 'File too large' }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
  }
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  // Extension comes from the validated MIME type, never from the client filename.
  const ext = MIME_TO_EXT[file.type];
  if (!ext) return NextResponse.json({ error: `Unsupported file type: ${file.type || 'unknown'}` }, { status: 415 });

  const limit = file.type.startsWith('video/') ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) {
    return NextResponse.json({ error: `File too large (max ${Math.round(limit / 1024 / 1024)} MB)` }, { status: 413 });
  }

  const cloud = cloudinaryConfig();
  if (cloud) {
    try {
      const url = await uploadToCloudinary(file, cloud);
      return NextResponse.json({ url, type: file.type, size: file.size }, { status: 201 });
    } catch (err) {
      console.error('[upload] Cloudinary upload failed', err);
      return NextResponse.json({ error: err instanceof Error ? err.message : 'Cloudinary upload failed' }, { status: 502 });
    }
  }

  // Serverless filesystems (e.g. Vercel) are read-only and ephemeral.
  if (process.env.VERCEL) {
    return NextResponse.json({ error: 'Uploads need Cloudinary on this host. Set CLOUDINARY_* env vars.' }, { status: 501 });
  }

  const name = `${Date.now().toString(36)}-${randomBytes(8).toString('hex')}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${name}`, type: file.type, size: file.size }, { status: 201 });
}
