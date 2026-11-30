'use client';

import { useCallback, useEffect, useState } from 'react';
import { CERT_CATEGORY_LABEL, PROJECT_CATEGORIES } from '@/lib/types';
import { CollectionEditor, type CollectionConfig } from './CollectionEditor';
import { MessagesPanel } from './MessagesPanel';
import { ProfileEditor } from './ProfileEditor';

const PROJECT_OPTIONS = PROJECT_CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({ value: c.id, label: c.label }));
const CERT_OPTIONS = Object.entries(CERT_CATEGORY_LABEL).map(([value, label]) => ({ value, label }));

const COLLECTIONS: Record<'projects' | 'certificates' | 'gallery', CollectionConfig> = {
  projects: {
    resource: 'projects',
    singular: 'Project',
    titleField: 'title',
    thumbField: 'imageUrl',
    subtitle: (i) => `${PROJECT_OPTIONS.find((o) => o.value === i.category)?.label ?? i.category} • ${(i.techStack as string[] | undefined)?.join(', ') ?? ''}`,
    defaults: { category: 'ai', architecture: [], techStack: [] },
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: PROJECT_OPTIONS },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 2 },
      { name: 'problem', label: 'Problem', type: 'textarea' },
      { name: 'solution', label: 'Solution', type: 'textarea' },
      { name: 'architecture', label: 'Architecture flow', type: 'list', hint: 'One step per line, in order' },
      { name: 'techStack', label: 'Tech stack', type: 'list', hint: 'One technology per line' },
      { name: 'imageUrl', label: 'Cover image', type: 'media', accept: 'image' },
      { name: 'liveUrl', label: 'Live demo URL', type: 'url' },
      { name: 'githubUrl', label: 'GitHub URL', type: 'url' },
    ],
  },
  certificates: {
    resource: 'certificates',
    singular: 'Certificate',
    titleField: 'title',
    thumbField: 'imageUrl',
    subtitle: (i) => `${String(i.issuer)} • ${CERT_CATEGORY_LABEL[i.category as keyof typeof CERT_CATEGORY_LABEL] ?? i.category}`,
    defaults: { category: 'claude' },
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'issuer', label: 'Issuer', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: CERT_OPTIONS },
      { name: 'issuedAt', label: 'Issued (e.g. Mar 2026)', type: 'text' },
      { name: 'credentialId', label: 'Credential ID', type: 'text' },
      { name: 'verifyUrl', label: 'Verification URL', type: 'url' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'imageUrl', label: 'Certificate image', type: 'media', accept: 'image' },
    ],
  },
  gallery: {
    resource: 'gallery',
    singular: 'Gallery item',
    titleField: 'title',
    thumbField: 'src',
    subtitle: (i) => `${i.type === 'video' ? 'Video' : 'Photo'} • size: ${String(i.size)}`,
    defaults: { type: 'photo', size: 'sm' },
    fields: [
      { name: 'type', label: 'Type', type: 'select', options: [{ value: 'photo', label: 'Photo' }, { value: 'video', label: 'Video' }] },
      {
        name: 'size',
        label: 'Bento size',
        type: 'select',
        options: [
          { value: 'sm', label: 'Small (1×1)' },
          { value: 'wide', label: 'Wide (2×1)' },
          { value: 'tall', label: 'Tall (1×2)' },
          { value: 'lg', label: 'Large (2×2)' },
        ],
      },
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'caption', label: 'Caption', type: 'text' },
      { name: 'src', label: 'Photo or video', type: 'media', accept: 'image,video', required: true, hint: 'Upload a file or paste a URL (mp4/webm for video).' },
      { name: 'posterUrl', label: 'Video poster (optional)', type: 'media', accept: 'image' },
    ],
  },
};

const TABS = [
  { id: 'profile', label: 'Profile & Story' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'messages', label: 'Messages' },
] as const;

type Tab = (typeof TABS)[number]['id'];

export function AdminStudio() {
  const [tab, setTab] = useState<Tab>('profile');
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);
  const [unread, setUnread] = useState(0);

  const notify = useCallback((msg: string, error?: boolean) => setToast({ msg, error }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="kicker">Admin Studio</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-white">Portfolio CMS</h1>
        </div>
        <div className="flex gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn-ghost px-4 py-2 text-xs">
            View site ↗
          </a>
          <button onClick={logout} className="btn-ghost px-4 py-2 text-xs">
            Log out
          </button>
        </div>
      </header>

      <nav role="tablist" aria-label="Sections" className="glass mb-8 flex flex-wrap gap-1 rounded-2xl p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2.5 text-sm transition-colors ${tab === t.id ? 'bg-neon-cyan text-obsidian' : 'text-zinc-300 hover:bg-white/5 hover:text-white'}`}
          >
            {t.label}
            {t.id === 'messages' && unread > 0 && <span className="ml-2 rounded-full bg-neon-violet px-1.5 py-0.5 text-[10px] text-white">{unread}</span>}
          </button>
        ))}
      </nav>

      <section role="tabpanel">
        {tab === 'profile' && <ProfileEditor notify={notify} />}
        {(tab === 'projects' || tab === 'certificates' || tab === 'gallery') && <CollectionEditor key={tab} config={COLLECTIONS[tab]} notify={notify} />}
        {tab === 'messages' && <MessagesPanel notify={notify} onUnread={setUnread} />}
      </section>

      {toast && (
        <div role="status" className={`fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full px-5 py-3 text-sm shadow-glass ${toast.error ? 'bg-pink-500/90 text-white' : 'bg-emerald-400/90 text-obsidian'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
