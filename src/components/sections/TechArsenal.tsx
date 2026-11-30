'use client';

import { motion, type Variants } from 'framer-motion';
import { useEffect } from 'react';
import { TECH_ARSENAL } from '@/content/techArsenal';
import { ScrollTrigger } from '@/lib/gsap';
import { cn } from '@/lib/utils';

// Reveal animations only touch opacity/transform, so they never change layout
// height and can't shift the start/end of the pinned ScrollTriggers.
const card: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] } }),
};
const badges: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.025, delayChildren: 0.2 } },
};
const badge: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export function TechArsenal() {
  // This section sits between the pinned story and the pinned projects gallery.
  // Recalculate trigger positions once it has mounted and fonts have settled.
  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    let cancelled = false;
    document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh()).catch(() => {});
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="arsenal" aria-labelledby="arsenal-title" className="relative z-10 py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <p className="kicker">Tools of the trade</p>
          <h2 id="arsenal-title" className="section-title mt-3">
            Tech Arsenal <span className="neon-text">& Ecosystem</span>
          </h2>
          <p className="mt-4 max-w-2xl text-zinc-400">The languages, frameworks, AI tooling and infrastructure I use to take products from idea to production.</p>
        </motion.div>

        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TECH_ARSENAL.map((cat, i) => {
            const violet = cat.accent === 'violet';
            return (
              <motion.li
                key={cat.id}
                custom={i}
                variants={card}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-60px' }}
                className={cn('glass group relative overflow-hidden rounded-3xl p-6 md:p-7', cat.featured && 'md:col-span-2')}
              >
                <span
                  aria-hidden
                  className={cn(
                    'pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-30 blur-3xl transition-opacity duration-500 group-hover:opacity-60',
                    violet ? 'bg-neon-violet' : 'bg-neon-cyan',
                  )}
                />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">{cat.title}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{cat.description}</p>
                  </div>
                  <span className={cn('font-mono text-xs', violet ? 'text-neon-violet' : 'text-neon-cyan')}>{String(i + 1).padStart(2, '0')}</span>
                </div>
                <motion.ul variants={badges} className="relative mt-6 flex flex-wrap gap-2" aria-label={`${cat.title} technologies`}>
                  {cat.badges.map((b) => (
                    <motion.li key={b} variants={badge} className={cn('chip', violet ? 'border-neon-violet/30' : 'border-neon-cyan/20')}>
                      {b}
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
