'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, PlayIcon } from '@/components/ui/icons';
import { Modal } from '@/components/ui/Modal';
import type { GallerySize, GalleryVM } from '@/lib/types';
import { cn, shouldSkipOptimization } from '@/lib/utils';

const SPAN: Record<GallerySize, string> = {
  sm: '',
  wide: 'col-span-2',
  tall: 'row-span-2',
  lg: 'col-span-2 row-span-2',
};

function Tile({ item, index, onOpen }: { item: GalleryVM; index: number; onOpen: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const isVideo = item.type === 'video';

  const play = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {
      /* autoplay can be blocked; the poster stays visible */
    });
  };
  const stop = () => video.current?.pause();

  return (
    <motion.li
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn('relative', SPAN[item.size] ?? '')}
    >
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={isVideo ? play : undefined}
        onPointerLeave={isVideo ? stop : undefined}
        onFocus={isVideo ? play : undefined}
        onBlur={isVideo ? stop : undefined}
        data-cursor-label={isVideo ? 'Play' : 'Zoom'}
        aria-label={`${isVideo ? 'Play video' : 'Open photo'}: ${item.title}`}
        className="group relative block h-full w-full overflow-hidden rounded-3xl border border-white/10 bg-obsidian-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
      >
        {isVideo ? (
          <video
            ref={video}
            src={item.src}
            poster={item.posterUrl || undefined}
            muted
            loop
            playsInline
            preload={item.posterUrl ? 'none' : 'metadata'}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <Image src={item.src} alt={item.title} fill sizes="(max-width: 768px) 50vw, 33vw" unoptimized={shouldSkipOptimization(item.src)} className="object-cover transition-transform duration-700 group-hover:scale-105" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
        {isVideo && (
          <span className="glass absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-white">
            <PlayIcon width={14} height={14} />
          </span>
        )}
        <span className="absolute inset-x-4 bottom-4 text-left">
          <span className="block font-display text-base font-semibold text-white md:text-lg">{item.title}</span>
          {item.caption && <span className="mt-0.5 block text-xs text-zinc-300 opacity-0 transition-opacity group-hover:opacity-100">{item.caption}</span>}
        </span>
      </button>
    </motion.li>
  );
}

export function Gallery({ items }: { items: GalleryVM[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState<{ on: boolean; x: number; y: number }>({ on: false, x: 50, y: 50 });
  const active = index === null ? null : items[index];

  const close = useCallback(() => {
    setIndex(null);
    setZoom({ on: false, x: 50, y: 50 });
  }, []);
  const step = useCallback(
    (d: number) => {
      setZoom({ on: false, x: 50, y: 50 });
      setIndex((i) => (i === null ? i : (i + d + items.length) % items.length));
    },
    [items.length],
  );
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    },
    [step],
  );

  const toggleZoom = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom((z) => ({ on: !z.on, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }));
  };

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="relative z-10 py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <p className="kicker">Behind the build</p>
        <h2 id="gallery-title" className="section-title mt-3">
          Media <span className="neon-text">gallery</span>
        </h2>
        <p className="mt-4 max-w-2xl text-zinc-400">Setups, demos, talks and on-site deployments. Hover a video to preview it.</p>

        <ul className="mt-14 grid grid-flow-dense auto-rows-[180px] grid-cols-2 gap-4 md:auto-rows-[240px] md:grid-cols-4">
          {items.map((item, i) => (
            <Tile key={item.id} item={item} index={i} onOpen={() => setIndex(i)} />
          ))}
        </ul>
      </div>

      <Modal open={Boolean(active)} onClose={close} title={active?.title ?? 'Media'} onKeyDown={onKey} className="max-w-6xl bg-black/90">
        {active && (
          <figure>
            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-black">
              {active.type === 'video' ? (
                <video key={active.id} src={active.src} poster={active.posterUrl || undefined} controls autoPlay playsInline className="h-full w-full object-contain" />
              ) : (
                <button
                  type="button"
                  onClick={toggleZoom}
                  aria-label={zoom.on ? 'Zoom out' : 'Zoom in'}
                  data-cursor-label={zoom.on ? 'Out' : 'In'}
                  className={cn('relative h-full w-full', zoom.on ? 'cursor-zoom-out' : 'cursor-zoom-in')}
                >
                  <Image
                    key={active.id}
                    src={active.src}
                    alt={active.title}
                    fill
                    sizes="100vw"
                    unoptimized={shouldSkipOptimization(active.src)}
                    className="object-contain transition-transform duration-500 ease-out"
                    style={{ transform: zoom.on ? 'scale(2.2)' : 'scale(1)', transformOrigin: `${zoom.x}% ${zoom.y}%` }}
                  />
                </button>
              )}
            </div>
            <figcaption className="flex items-center justify-between gap-4 p-5">
              <div>
                <p className="font-display text-lg text-white">{active.title}</p>
                {active.caption && <p className="text-sm text-zinc-400">{active.caption}</p>}
              </div>
              {items.length > 1 && (
                <div className="flex gap-2">
                  <button onClick={() => step(-1)} aria-label="Previous item" className="rounded-full border border-white/15 p-2.5 text-white hover:border-neon-cyan">
                    <ArrowLeft />
                  </button>
                  <button onClick={() => step(1)} aria-label="Next item" className="rounded-full border border-white/15 p-2.5 text-white hover:border-neon-cyan">
                    <ArrowRight />
                  </button>
                </div>
              )}
            </figcaption>
          </figure>
        )}
      </Modal>
    </section>
  );
}
