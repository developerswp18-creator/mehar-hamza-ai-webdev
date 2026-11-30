'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLenis } from '@/components/providers/SmoothScroll';
import { ArrowRight, ArrowUpRight, GitHubIcon } from '@/components/ui/icons';
import { Magnetic } from '@/components/ui/Magnetic';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { PROJECT_CATEGORIES, type ProjectCategory, type ProjectVM } from '@/lib/types';
import { cn, shouldSkipOptimization } from '@/lib/utils';

type Filter = 'all' | ProjectCategory;

const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  ai: 'AI Web App & Claude',
  fullstack: 'Full-Stack System',
  fde: 'FDE Deployment',
};

export function Projects({ projects }: { projects: ProjectVM[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const list = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)), [projects, filter]);

  // Desktop: pin the section and map vertical scroll to horizontal translation.
  // Mobile: native horizontal swipe with scroll-snap.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const el = track.current;
      if (!el) return;
      const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);
      gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          id: 'projects-pin',
          trigger: section.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [list]);

  const changeFilter = (f: Filter) => {
    if (f === filter) return;
    setFilter(f);
    // Re-pinning changes page height; jump back to the section start.
    const st = ScrollTrigger.getById('projects-pin');
    if (st && window.scrollY > st.start) {
      if (lenis) lenis.scrollTo(st.start, { immediate: true });
      else window.scrollTo({ top: st.start });
    }
  };

  return (
    <section ref={section} id="projects" aria-labelledby="projects-title" className="relative z-10 flex min-h-[100svh] flex-col justify-center overflow-hidden py-20 md:h-[100svh] md:py-0">
      <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
        <p className="kicker">Selected work</p>
        <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="projects-title" className="section-title">
            Case <span className="neon-text">studies</span>
          </h2>
          <div role="tablist" aria-label="Filter projects" className="glass flex flex-wrap gap-1 rounded-full p-1">
            {PROJECT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={filter === c.id}
                onClick={() => changeFilter(c.id)}
                className={cn(
                  'relative rounded-full px-4 py-2 text-xs font-medium transition-colors',
                  filter === c.id ? 'text-obsidian' : 'text-zinc-300 hover:text-white',
                )}
              >
                {filter === c.id && <motion.span layoutId="project-filter" className="absolute inset-0 rounded-full bg-neon-cyan" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 overflow-x-auto md:overflow-visible [scrollbar-width:none] snap-x snap-mandatory md:snap-none">
        <div ref={track} className="flex w-max gap-6 px-6 md:px-10">
          {list.length === 0 && <p className="py-20 text-zinc-500">No projects in this category yet.</p>}
          {list.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="glass-strong grid w-[86vw] shrink-0 snap-center overflow-hidden rounded-3xl md:w-[min(78vw,1000px)] md:grid-cols-[0.9fr_1.1fr]"
            >
              <div className="relative flex flex-col">
                <div className="relative aspect-[16/10] w-full overflow-hidden md:aspect-auto md:min-h-[160px] md:flex-1 [@media(min-width:768px)_and_(max-height:760px)]:hidden">
                  {p.imageUrl && (
                    <Image src={p.imageUrl} alt={`${p.title} preview`} fill sizes="(max-width: 768px) 86vw, 450px" unoptimized={shouldSkipOptimization(p.imageUrl)} className="object-cover transition-transform duration-700 hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian-800 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 font-mono text-xs text-zinc-300">
                    {String(i + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
                  </span>
                </div>
                <div className="p-6">
                  <span className="chip border-neon-cyan/30 text-neon-cyan">{CATEGORY_LABEL[p.category] ?? p.category}</span>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-white md:text-3xl">{p.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{p.summary}</p>
                </div>
              </div>

              <div className="flex flex-col gap-5 border-t border-white/5 p-6 md:border-l md:border-t-0">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="kicker text-[10px] text-pink-300">Problem</h4>
                    <p className="mt-2 text-sm text-zinc-300">{p.problem}</p>
                  </div>
                  <div>
                    <h4 className="kicker text-[10px]">Solution</h4>
                    <p className="mt-2 text-sm text-zinc-300">{p.solution}</p>
                  </div>
                </div>

                {p.architecture.length > 0 && (
                  <div>
                    <h4 className="kicker text-[10px] text-neon-violet">Architecture</h4>
                    <ol className="mt-3 flex flex-wrap items-center gap-1.5">
                      {p.architecture.map((step, j) => (
                        <li key={j} className="flex items-center gap-1.5">
                          <span className="rounded-lg border border-neon-violet/30 bg-neon-violet/10 px-2.5 py-1.5 font-mono text-[10px] text-zinc-100">{step}</span>
                          {j < p.architecture.length - 1 && <ArrowRight width={12} height={12} className="text-neon-cyan" />}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
                  {p.techStack.map((t) => (
                    <li key={t} className="chip text-[10px]">
                      {t}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-wrap gap-3 pt-2">
                  {p.liveUrl && (
                    <Magnetic>
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-neon py-2.5" data-cursor-label="Live">
                        Live demo <ArrowUpRight width={16} height={16} />
                      </a>
                    </Magnetic>
                  )}
                  {p.githubUrl && (
                    <Magnetic>
                      <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost py-2.5" data-cursor-label="Code">
                        <GitHubIcon width={16} height={16} /> GitHub
                      </a>
                    </Magnetic>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
