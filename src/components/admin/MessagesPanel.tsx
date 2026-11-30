'use client';

import { useEffect, useState } from 'react';
import { api } from './api';

type Message = { id: string; name: string; email: string; company: string; body: string; read: boolean; createdAt: string };

export function MessagesPanel({ notify, onUnread }: { notify: (msg: string, error?: boolean) => void; onUnread: (n: number) => void }) {
  const [messages, setMessages] = useState<Message[] | null>(null);

  useEffect(() => {
    api<Message[]>('/api/admin/messages')
      .then(setMessages)
      .catch((e: Error) => notify(e.message, true));
  }, [notify]);

  useEffect(() => {
    if (messages) onUnread(messages.filter((m) => !m.read).length);
  }, [messages, onUnread]);

  async function toggle(m: Message) {
    try {
      await api(`/api/admin/messages/${m.id}`, { method: 'PATCH', json: { read: !m.read } });
      setMessages((list) => list?.map((x) => (x.id === m.id ? { ...x, read: !m.read } : x)) ?? null);
    } catch (e) {
      notify((e as Error).message, true);
    }
  }

  async function remove(m: Message) {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    try {
      await api(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
      setMessages((list) => list?.filter((x) => x.id !== m.id) ?? null);
      notify('Message deleted');
    } catch (e) {
      notify((e as Error).message, true);
    }
  }

  if (!messages) return <p className="text-sm text-zinc-500">Loading…</p>;
  if (messages.length === 0) return <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-zinc-500">No messages yet.</p>;

  return (
    <ul className="space-y-3">
      {messages.map((m) => (
        <li key={m.id} className={`glass rounded-2xl p-5 ${m.read ? 'opacity-70' : 'border-neon-cyan/30'}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium text-white">
                {!m.read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-neon-cyan" aria-label="Unread" />}
                {m.name} {m.company && <span className="text-zinc-500">• {m.company}</span>}
              </p>
              <a href={`mailto:${m.email}`} className="text-xs text-neon-cyan hover:underline">
                {m.email}
              </a>
            </div>
            <time className="font-mono text-[11px] text-zinc-500" dateTime={m.createdAt}>
              {new Date(m.createdAt).toLocaleString()}
            </time>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-300">{m.body}</p>
          <div className="mt-4 flex gap-2">
            <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message')}`} className="rounded-lg px-3 py-1.5 text-xs text-neon-cyan hover:bg-neon-cyan/10">
              Reply
            </a>
            <button onClick={() => toggle(m)} className="rounded-lg px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5">
              Mark as {m.read ? 'unread' : 'read'}
            </button>
            <button onClick={() => remove(m)} className="rounded-lg px-3 py-1.5 text-xs text-pink-300 hover:bg-pink-400/10">
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
