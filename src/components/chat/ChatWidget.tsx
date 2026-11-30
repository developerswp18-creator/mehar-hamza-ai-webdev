'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Fragment, useEffect, useRef, useState } from 'react';
import { CloseIcon, SendIcon, SparkIcon } from '@/components/ui/icons';
import { OPEN_TWIN_EVENT } from '@/lib/events';

type Msg = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = ['What is his Claude experience?', 'Show me his projects', 'Which certificates does he hold?', 'How can I hire him?'];

/** Renders **bold** and line breaks without using dangerouslySetInnerHTML. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j} className="text-white">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}

export function ChatWidget({ name }: { name: string }) {
  const first = name.trim().split(/\s+/).pop() ?? name; // "Hamza"
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'claude' | 'mock' | null>(null);
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: `Hi! I'm ${first}'s AI twin. Ask me about his full-stack work, Generative AI & Claude projects, certificates, or how to hire him.` },
  ]);
  const list = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_TWIN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_TWIN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250);
  }, [open]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text: string) {
    const content = text.trim().slice(0, 2000);
    if (!content || loading) return;
    const next = [...messages, { role: 'user' as const, content }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // The greeting is UI-only; the API expects the conversation to start with the user.
        body: JSON.stringify({ messages: next.slice(1).slice(-12) }),
      });
      const json = (await res.json()) as { reply?: string; mode?: 'claude' | 'mock'; error?: string };
      if (!res.ok || !json.reply) throw new Error(json.error ?? 'No reply');
      setMode(json.mode ?? null);
      setMessages((m) => [...m, { role: 'assistant', content: json.reply! }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', content: err instanceof Error ? `Sorry, ${err.message}.` : 'Sorry, something went wrong.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="ai-twin-panel"
        data-cursor-label="Ask"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-full border border-neon-cyan/40 bg-obsidian-800/80 px-5 py-3 text-sm font-medium text-white shadow-neon backdrop-blur-xl transition-colors hover:border-neon-cyan"
      >
        {open ? <CloseIcon width={16} height={16} /> : <SparkIcon width={16} height={16} className="text-neon-cyan" />}
        <span className="hidden sm:inline">{open ? 'Close' : `Ask ${first}'s AI Twin`}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="ai-twin-panel"
            role="dialog"
            aria-label={`${first}'s AI Twin`}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="glass-strong fixed bottom-20 right-3 z-[70] flex h-[min(620px,calc(100svh-7rem))] w-[calc(100vw-1.5rem)] max-w-[400px] origin-bottom-right flex-col overflow-hidden rounded-3xl sm:right-5"
          >
            <header className="flex items-center gap-3 border-b border-white/10 p-4">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-neon-gradient text-obsidian">
                <SparkIcon width={16} height={16} />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-obsidian-800 bg-emerald-400" />
              </span>
              <div className="flex-1">
                <p className="font-display text-sm font-semibold text-white">{first}&apos;s AI Twin</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  {mode === 'mock' ? 'Offline demo mode' : mode === 'claude' ? 'Powered by Claude' : 'Claude-powered assistant'}
                </p>
              </div>
            </header>

            <div ref={list} data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <p
                    className={
                      m.role === 'user'
                        ? 'max-w-[85%] rounded-2xl rounded-br-md bg-neon-cyan/15 px-4 py-2.5 text-sm text-white'
                        : 'max-w-[85%] rounded-2xl rounded-bl-md border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-200'
                    }
                  >
                    <RichText text={m.content} />
                  </p>
                </div>
              ))}
              {loading && (
                <div className="flex gap-1 px-2 py-3" aria-label="Typing">
                  {[0, 1, 2].map((d) => (
                    <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-neon-cyan" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }} />
                  ))}
                </div>
              )}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-neon-cyan/50 hover:text-white">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={2000}
                placeholder="Ask about skills, projects, courses…"
                aria-label="Your question"
                className="input flex-1 py-2.5"
              />
              <button type="submit" disabled={loading || !input.trim()} aria-label="Send" className="rounded-xl bg-neon-cyan p-2.5 text-obsidian transition-opacity disabled:opacity-40">
                <SendIcon width={16} height={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
