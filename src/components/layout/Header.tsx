'use client';

import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState } from 'react';
import { Magnetic } from '@/components/ui/Magnetic';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '#story', label: 'Story' },
  { href: '#arsenal', label: 'Stack' },
  { href: '#projects', label: 'Work' },
  { href: '#certificates', label: 'Certificates' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ name }: { name: string }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > prev && y > 400);
  });

  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.header
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8"
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-neon-cyan focus:px-4 focus:py-2 focus:text-obsidian">
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className={cn(
          'mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-500 md:px-6',
          scrolled ? 'glass' : 'border border-transparent',
        )}
      >
        <Magnetic>
          <a href="#story" className="flex items-center gap-2.5" aria-label={`${name} — home`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neon-gradient font-display text-sm font-bold text-obsidian">{initials}</span>
            <span className="hidden font-display text-sm font-medium text-white sm:inline">{name}</span>
          </a>
        </Magnetic>
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-full px-4 py-2 text-sm text-zinc-400 transition-colors hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Magnetic>
          <a href="#contact" className="btn-neon px-4 py-2 text-xs">
            Hire me
          </a>
        </Magnetic>
      </nav>
    </motion.header>
  );
}
