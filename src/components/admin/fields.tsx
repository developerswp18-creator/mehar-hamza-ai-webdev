'use client';

import { useRef, useState } from 'react';
import { isVideoUrl, uploadFile } from './api';

export type FieldDef = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'url' | 'select' | 'list' | 'media';
  options?: { value: string; label: string }[];
  /** For media fields: "image" or "image,video". */
  accept?: 'image' | 'image,video';
  required?: boolean;
  hint?: string;
  rows?: number;
  full?: boolean;
};

/** Form values are kept as strings; list fields are newline-separated. */
export type FormValues = Record<string, string>;

export function toFormValues(fields: FieldDef[], item: Record<string, unknown>): FormValues {
  const out: FormValues = {};
  for (const f of fields) {
    const v = item[f.name];
    out[f.name] = Array.isArray(v) ? v.join('\n') : v == null ? '' : String(v);
  }
  return out;
}

export function fromFormValues(fields: FieldDef[], values: FormValues): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.name] ?? '';
    out[f.name] =
      f.type === 'list'
        ? v
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : v.trim();
  }
  return out;
}

function MediaInput({ field, value, onChange }: { field: FieldDef; value: string; onChange: (v: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const accept = field.accept === 'image,video' ? 'image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp,image/avif,image/gif';

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await uploadFile(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          id={field.name}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… or /uploads/…"
          className="input flex-1"
        />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="btn-ghost shrink-0 px-4 py-2 text-xs disabled:opacity-50">
          {busy ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" accept={accept} onChange={onFile} className="hidden" />
      </div>
      {error && <p className="text-xs text-pink-300">{error}</p>}
      {value && (
        <div className="h-28 w-44 overflow-hidden rounded-xl border border-white/10 bg-black">
          {isVideoUrl(value) ? (
            <video src={value} muted playsInline controls className="h-full w-full object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          )}
        </div>
      )}
    </div>
  );
}

export function Field({ field, value, onChange }: { field: FieldDef; value: string; onChange: (v: string) => void }) {
  const common = { id: field.name, value, required: field.required, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(e.target.value) };

  return (
    <div className={field.full || field.type === 'textarea' || field.type === 'list' || field.type === 'media' ? 'sm:col-span-2' : ''}>
      <label htmlFor={field.name} className="mb-1.5 block text-xs font-medium text-zinc-400">
        {field.label}
        {field.required && <span className="text-neon-cyan"> *</span>}
      </label>
      {field.type === 'textarea' || field.type === 'list' ? (
        <textarea {...common} rows={field.rows ?? (field.type === 'list' ? 4 : 3)} className="input resize-y" />
      ) : field.type === 'select' ? (
        <select {...common} className="input">
          {field.options?.map((o) => (
            <option key={o.value} value={o.value} className="bg-obsidian-800">
              {o.label}
            </option>
          ))}
        </select>
      ) : field.type === 'media' ? (
        <MediaInput field={field} value={value} onChange={onChange} />
      ) : (
        <input {...common} type={field.type === 'url' ? 'url' : 'text'} className="input" />
      )}
      {field.hint && <p className="mt-1 text-[11px] text-zinc-500">{field.hint}</p>}
    </div>
  );
}
