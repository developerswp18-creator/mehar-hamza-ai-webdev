'use client';

export async function api<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    headers: json !== undefined ? { 'Content-Type': 'application/json', ...rest.headers } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  if (res.status === 401) {
    window.location.href = '/admin/login';
    throw new Error('Session expired');
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

type SignResponse =
  | { enabled: false }
  | { enabled: true; uploadUrl: string; apiKey: string; timestamp: string; folder: string; allowed_formats: string; signature: string };

/**
 * Uploads a file and returns its URL. With Cloudinary configured, the browser
 * sends the file straight to Cloudinary using a server-signed request (avoids
 * serverless request-size limits) and gets back the secure_url. Otherwise the
 * file is posted to /api/admin/upload and stored in /public/uploads.
 */
export async function uploadFile(file: File): Promise<string> {
  const sign = await api<SignResponse>('/api/admin/upload/sign', { method: 'POST' });

  if (sign.enabled) {
    const body = new FormData();
    body.append('file', file);
    body.append('api_key', sign.apiKey);
    body.append('timestamp', sign.timestamp);
    body.append('folder', sign.folder);
    body.append('allowed_formats', sign.allowed_formats);
    body.append('signature', sign.signature);
    const res = await fetch(sign.uploadUrl, { method: 'POST', body });
    const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
    if (!res.ok || !json.secure_url) throw new Error(json.error?.message ?? `Cloudinary upload failed (${res.status})`);
    return json.secure_url;
  }

  const body = new FormData();
  body.append('file', file);
  const { url } = await api<{ url: string }>('/api/admin/upload', { method: 'POST', body });
  return url;
}

export const isVideoUrl = (u: string) => /\.(mp4|webm|mov)(\?|#|$)/i.test(u);
