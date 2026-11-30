import 'server-only';
import path from 'node:path';

export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

// SVG is intentionally excluded: it can carry scripts.
export const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

export const EXT_TO_MIME: Record<string, string> = Object.fromEntries(Object.entries(MIME_TO_EXT).map(([m, e]) => [e, m]));

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB

export const SAFE_FILENAME = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/;
