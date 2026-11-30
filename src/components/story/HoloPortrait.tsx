'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useRef } from 'react';
import { shouldSkipOptimization } from '@/lib/utils';

/** Portrait inside a holographic cyber-glass frame with pointer tilt and glare. */
export function HoloPortrait({ src, name }: { src: string; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [12, -12]), spring);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), transparent 45%)`;

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="[perspective:1200px]">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="group relative aspect-[3/4] w-[min(48vw,230px)] md:w-[min(390px,calc((100svh_-_15rem)*0.75))] xl:w-[min(440px,calc((100svh_-_15rem)*0.75))]"
        data-cursor
        data-cursor-label="Hello"
      >
        {/* Neon gradient border */}
        <div className="absolute -inset-px rounded-[28px] bg-neon-gradient opacity-70 blur-[1px]" />
        <div className="absolute -inset-6 rounded-[40px] bg-neon-gradient opacity-20 blur-3xl animate-pulse-glow" />

        <div className="relative h-full w-full overflow-hidden rounded-[27px] bg-obsidian-900">
          <Image
            src={src}
            alt={`Portrait of ${name}`}
            fill
            priority
            sizes="(max-width: 768px) 48vw, (max-width: 1280px) 390px, 440px"
            unoptimized={shouldSkipOptimization(src)}
            className="object-cover opacity-90 mix-blend-screen"
          />
          {/* Holographic tint, scanlines and moving scan beam */}
          <div className="absolute inset-0 bg-gradient-to-tr from-neon-violet/25 via-transparent to-neon-cyan/20 mix-blend-color" />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.04)_0px,rgba(255,255,255,0.04)_1px,transparent_1px,transparent_4px)]" />
          <div className="absolute inset-x-0 h-1/3 animate-scan bg-gradient-to-b from-transparent via-neon-cyan/15 to-transparent" />
          <motion.div className="absolute inset-0" style={{ background: glare }} />
        </div>

        {/* HUD overlays, lifted in Z for parallax */}
        <div className="pointer-events-none absolute inset-0" style={{ transform: 'translateZ(50px)' }}>
          {['left-3 top-3 border-l border-t', 'right-3 top-3 border-r border-t', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-b border-r'].map((c) => (
            <span key={c} className={`absolute h-6 w-6 border-neon-cyan ${c}`} />
          ))}
          <span className="absolute left-6 top-5 font-mono text-[10px] tracking-[0.25em] text-neon-cyan">ID://MH-01</span>
          <span className="absolute right-6 top-5 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.25em] text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" /> ONLINE
          </span>
          <span className="glass absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-white">
            {name}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
