'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { GitHubIcon, LinkedInIcon, MailIcon, SendIcon } from '@/components/ui/icons';
import { Magnetic } from '@/components/ui/Magnetic';
import type { ProfileVM } from '@/lib/types';

type Status = { state: 'idle' | 'sending' | 'sent' | 'error'; message?: string };

export function Contact({ profile }: { profile: ProfileVM }) {
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ state: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Something went wrong');
      form.reset();
      setStatus({ state: 'sent', message: 'Message received. I will reply within 24 hours.' });
    } catch (err) {
      setStatus({ state: 'error', message: err instanceof Error ? err.message : 'Something went wrong' });
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative z-10 py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-2 md:px-10">
        <div>
          <p className="kicker">Contact</p>
          <h2 id="contact-title" className="section-title mt-3">
            Let&apos;s build <span className="neon-text">something intelligent.</span>
          </h2>
          <p className="mt-6 max-w-md text-zinc-400">
            Hiring for a Forward Deployed Engineer, a full-stack lead, or someone to ship your first Claude-powered product? Send a note.
          </p>
          <ul className="mt-10 flex flex-wrap gap-3">
            {profile.email && (
              <li>
                <Magnetic>
                  <a href={`mailto:${profile.email}`} className="btn-ghost">
                    <MailIcon /> {profile.email}
                  </a>
                </Magnetic>
              </li>
            )}
            {profile.githubUrl && (
              <li>
                <Magnetic>
                  <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer me" className="btn-ghost" aria-label="GitHub">
                    <GitHubIcon />
                  </a>
                </Magnetic>
              </li>
            )}
            {profile.linkedinUrl && (
              <li>
                <Magnetic>
                  <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer me" className="btn-ghost" aria-label="LinkedIn">
                    <LinkedInIcon />
                  </a>
                </Magnetic>
              </li>
            )}
          </ul>
          {profile.location && <p className="mt-6 font-mono text-xs uppercase tracking-widest text-zinc-500">{profile.location}</p>}
        </div>

        <form onSubmit={onSubmit} className="glass relative space-y-4 rounded-3xl p-6 md:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs text-zinc-400">Name</span>
              <input name="name" required maxLength={100} autoComplete="name" className="input" placeholder="Ada Lovelace" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs text-zinc-400">Email</span>
              <input name="email" type="email" required maxLength={200} autoComplete="email" className="input" placeholder="ada@company.com" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs text-zinc-400">Company (optional)</span>
            <input name="company" maxLength={120} autoComplete="organization" className="input" placeholder="Company / team" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs text-zinc-400">Message</span>
            <textarea name="message" required minLength={10} maxLength={5000} rows={5} className="input resize-none" placeholder="Tell me about the role or project…" />
          </label>
          {/* Honeypot */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

          <button type="submit" disabled={status.state === 'sending'} className="btn-neon w-full justify-center disabled:opacity-60">
            {status.state === 'sending' ? 'Sending…' : 'Send message'} <SendIcon width={16} height={16} />
          </button>

          <AnimatePresence>
            {status.message && (
              <motion.p
                role="status"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={status.state === 'error' ? 'text-sm text-pink-300' : 'text-sm text-emerald-300'}
              >
                {status.message}
              </motion.p>
            )}
          </AnimatePresence>
        </form>
      </div>
    </section>
  );
}
