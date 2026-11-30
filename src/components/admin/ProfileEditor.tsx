'use client';

import { useEffect, useState } from 'react';
import type { Metric, ProfileVM } from '@/lib/types';
import { api } from './api';
import { Field, fromFormValues, toFormValues, type FieldDef, type FormValues } from './fields';

const FIELDS: FieldDef[] = [
  { name: 'portraitUrl', label: 'Profile photo', type: 'media', accept: 'image', hint: 'Upload a portrait (4:5 works best) or paste an image URL.' },
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'headline', label: 'Headline', type: 'text', required: true },
  { name: 'badge', label: 'Sub-badge', type: 'text', full: true },
  { name: 'tagline', label: 'Tagline', type: 'textarea', rows: 2 },
  { name: 'bio', label: 'Bio (used by the AI twin and SEO description)', type: 'textarea', rows: 4 },
  { name: 'webStory', label: 'Chapter 2 — Full-stack story', type: 'textarea', rows: 3 },
  { name: 'aiStory', label: 'Chapter 3 — GenAI & Claude story', type: 'textarea', rows: 3 },
  { name: 'philosophy', label: 'Chapter 4 — Engineering philosophy', type: 'textarea', rows: 3 },
  { name: 'metrics', label: 'Metrics', type: 'list', hint: 'One per line: value | label   e.g.  30+ | Production apps shipped' },
  { name: 'webSkills', label: 'Full-stack skills', type: 'list', hint: 'One per line' },
  { name: 'aiSkills', label: 'AI skills', type: 'list', hint: 'One per line' },
  { name: 'email', label: 'Email', type: 'text' },
  { name: 'location', label: 'Location', type: 'text' },
  { name: 'githubUrl', label: 'GitHub URL', type: 'url' },
  { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url' },
  { name: 'resumeUrl', label: 'Resume URL (optional)', type: 'url' },
];

export function ProfileEditor({ notify }: { notify: (msg: string, error?: boolean) => void }) {
  const [values, setValues] = useState<FormValues | null>(null);
  const [saving, setSaving] = useState(false);

  const hydrate = (p: ProfileVM) =>
    setValues(toFormValues(FIELDS, { ...p, metrics: p.metrics.map((m) => `${m.value} | ${m.label}`) }));

  useEffect(() => {
    api<ProfileVM>('/api/admin/profile')
      .then(hydrate)
      .catch((e: Error) => notify(e.message, true));
  }, [notify]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!values) return;
    setSaving(true);
    try {
      const data = fromFormValues(FIELDS, values);
      const metrics: Metric[] = (data.metrics as string[]).map((line) => {
        const [value, ...label] = line.split('|');
        return { value: value.trim(), label: label.join('|').trim() || value.trim() };
      });
      hydrate(await api<ProfileVM>('/api/admin/profile', { method: 'PUT', json: { ...data, metrics } }));
      notify('Profile saved');
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setSaving(false);
    }
  }

  if (!values) return <p className="text-sm text-zinc-500">Loading…</p>;

  return (
    <form onSubmit={save} className="glass rounded-3xl p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <Field key={f.name} field={f} value={values[f.name] ?? ''} onChange={(v) => setValues((s) => (s ? { ...s, [f.name]: v } : s))} />
        ))}
      </div>
      <button type="submit" disabled={saving} className="btn-neon mt-8 disabled:opacity-60">
        {saving ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  );
}
