import 'server-only';
import { createHash } from 'node:crypto';

// Signed uploads to Cloudinary's REST API (no SDK dependency).
// Enabled only when all three credentials are set; otherwise uploads use /public/uploads.

export const CLOUDINARY_FOLDER = 'mehar-hamza-portfolio';
// Matches the MIME allow-list in lib/uploads.ts (no SVG).
export const CLOUDINARY_ALLOWED_FORMATS = 'jpg,jpeg,png,webp,avif,gif,mp4,webm,mov';

type Credentials = { cloudName: string; apiKey: string; apiSecret: string };

export function cloudinaryConfig(): Credentials | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

/** Cloudinary signature: SHA-1 of alphabetically sorted `key=value` pairs joined by `&`, plus the secret. */
function sign(params: Record<string, string>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return createHash('sha1').update(toSign + apiSecret).digest('hex');
}

/** Parameters the browser needs for a direct signed upload (bypasses the serverless body limit). */
export function signedUploadParams(creds: Credentials) {
  const params = {
    allowed_formats: CLOUDINARY_ALLOWED_FORMATS,
    folder: CLOUDINARY_FOLDER,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(creds.cloudName)}/auto/upload`,
    apiKey: creds.apiKey,
    ...params,
    signature: sign(params, creds.apiSecret),
  };
}

/** Server-side upload of an already-validated file. Returns the HTTPS delivery URL. */
export async function uploadToCloudinary(file: File, creds: Credentials): Promise<string> {
  const signed = signedUploadParams(creds);
  const body = new FormData();
  body.append('file', file);
  body.append('api_key', signed.apiKey);
  body.append('timestamp', signed.timestamp);
  body.append('folder', signed.folder);
  body.append('allowed_formats', signed.allowed_formats);
  body.append('signature', signed.signature);

  const res = await fetch(signed.uploadUrl, { method: 'POST', body });
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) {
    throw new Error(json.error?.message ?? `Cloudinary upload failed (${res.status})`);
  }
  return json.secure_url;
}
