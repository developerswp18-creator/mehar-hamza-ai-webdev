'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const password = new FormData(e.currentTarget).get('password');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) {
      router.replace('/admin');
      router.refresh();
    } else {
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      setError(json.error ?? 'Login failed');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.15),transparent_60%)] p-6">
      <form onSubmit={onSubmit} className="glass w-full max-w-sm space-y-5 rounded-3xl p-8">
        <div>
          <p className="kicker">Admin Studio</p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-white">Sign in</h1>
          <p className="mt-1 text-sm text-zinc-400">Enter the admin password to manage your portfolio.</p>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-xs text-zinc-400">Password</span>
          <input name="password" type="password" required autoComplete="current-password" autoFocus className="input" />
        </label>
        {error && (
          <p role="alert" className="text-sm text-pink-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className="btn-neon w-full justify-center disabled:opacity-60">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
