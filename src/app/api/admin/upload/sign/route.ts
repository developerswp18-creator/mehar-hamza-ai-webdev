import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { cloudinaryConfig, signedUploadParams } from '@/lib/cloudinary';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Returns signed parameters for a direct browser → Cloudinary upload, or
 * { enabled: false } when Cloudinary is not configured (local fallback).
 * Admin-only; the API secret never leaves the server.
 */
export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const creds = cloudinaryConfig();
  if (!creds) return NextResponse.json({ enabled: false });
  return NextResponse.json({ enabled: true, ...signedUploadParams(creds) });
}
