'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { sceneState } from '@/components/scene/sceneState';
import { ArrowRight, GitHubIcon, LinkedInIcon, MailIcon, SparkIcon } from '@/components/ui/icons';
import { Magnetic } from '@/components/ui/Magnetic';
import { OPEN_TWIN_EVENT } from '@/lib/events';
import { gsap } from '@/lib/gsap';
import type { ProfileVM } from '@/lib/types';
import { HoloPortrait } from './HoloPortrait';

const CHAPTERS = ['The Identity', 'The Full-Stack Web Builder', 'The GenAI & Claude Specialist', 'The FDE Impact'];
const WEB_LAYERS = [
  { name: 'Interface', desc: 'Next.js, React, motion & accessibility' },
  { name: 'API', desc: 'Typed REST / tRPC, auth, validation' },
  { name: 'Data', desc: 'PostgreSQL, Prisma, caching, queues' },
  { name: 'Infra', desc: 'Docker, AWS, Vercel, CI/CD, observability' },
];
const AI_PIPELINE = ['Ingest', 'Embed', 'Retrieve', 'Claude', 'Tools', 'Evaluate'];

export function Story({ profile }: { profile: ProfileVM }) {
  const outer = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const heroArea = useRef<HTMLElement>(null);
  const heroContent = useRef<HTMLDivElement>(null);
  const heroCard = useRef<HTMLDivElement>(null);
  const heroText = useRef<HTMLDivElement>(null);

  // Chapter 1 always renders at scale(1) on desktop, edge to edge. The header and
  // progress-HUD safe area comes from the article padding, and short desktop
  // viewports tighten spacing with CSS height queries instead of a transform.
  // Only the stacked mobile layout (< md) may scale down so the CTAs clear the HUD.
  // This effect also tells the 3D scene where the text ends and the card begins.
  useEffect(() => {
    const area = heroArea.current;
    const content = heroContent.current;
    if (!area || !content) return;
    const fit = () => {
      const cs = getComputedStyle(area);
      const available = area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const needed = content.offsetHeight; // layout height, unaffected by the transform
      const desktop = window.matchMedia('(min-width: 768px)').matches;
      const scale = !desktop && needed > 0 ? Math.min(1, available / needed) : 1;
      content.style.transform = scale < 1 ? `scale(${scale.toFixed(4)})` : '';

      // Tell the 3D scene where the open gap is: from the widest rendered text line
      // (a Range measures the text itself, not the full-width block) to the card.
      const card = heroCard.current;
      const text = heroText.current;
      if (card && text && desktop) {
        let right = 0;
        const range = document.createRange();
        for (const el of Array.from(text.querySelectorAll(':scope > [data-intro]'))) {
          range.selectNodeContents(el);
          right = Math.max(right, range.getBoundingClientRect().right);
        }
        sceneState.heroCardLeft = card.getBoundingClientRect().left / window.innerWidth;
        sceneState.heroTextRight = right / window.innerWidth;
      } else {
        sceneState.heroCardLeft = -1;
        sceneState.heroTextRight = -1;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(area);
    ro.observe(content);
    window.addEventListener('resize', fit);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
      sceneState.heroCardLeft = -1;
      sceneState.heroTextRight = -1;
    };
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>('[data-chapter]');
      // Chapter 1 is fully visible, unscaled and unshifted at 0% scroll; it only animates out.
      gsap.set(chapters[0], { autoAlpha: 1, x: 0, y: 0, scale: 1 });
      gsap.set(chapters.slice(1), { autoAlpha: 0, y: 80 });

      // Timeline units: chapter k occupies [k, k+1] → 25% of the pinned scroll each.
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: stage.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 4}`,
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            const idx = Math.min(3, Math.floor(self.progress * 4));
            if (label.current) label.current.textContent = `0${idx + 1} — ${CHAPTERS[idx]}`;
          },
        },
      });

      tl.set({}, {}, 4); // keep total duration at 4 units

      // 3D morph: sphere → grid → streams → beam, centred on chapter boundaries.
      for (let k = 0; k < 3; k++) {
        tl.to(sceneState, { progress: k + 1, duration: 0.8, ease: 'none' }, k + 0.6);
      }

      // Chapter text crossfades.
      for (let k = 1; k < 4; k++) {
        tl.to(chapters[k - 1], { autoAlpha: 0, y: -80, filter: 'blur(8px)', duration: 0.3 }, k - 0.2);
        tl.set(chapters[k - 1], { pointerEvents: 'none' }, k - 0.2);
        tl.set(chapters[k], { pointerEvents: 'auto' }, k + 0.05);
        tl.fromTo(chapters[k], { autoAlpha: 0, y: 80, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.3 }, k + 0.05);
        tl.from(chapters[k].querySelectorAll('[data-stagger]'), { autoAlpha: 0, y: 30, stagger: 0.03, duration: 0.25 }, k + 0.15);
      }

      // Dim the 3D layer once the story is over so later sections stay readable.
      gsap.to(document.getElementById('scene-root'), {
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: outer.current, start: 'bottom 90%', end: 'bottom 20%', scrub: true },
      });

      // Intro animation for chapter 1.
      gsap.from('[data-chapter="0"] [data-intro]', { autoAlpha: 0, y: 40, duration: 1.1, stagger: 0.08, ease: 'power3.out', delay: 0.2 });
    }, outer);

    return () => {
      ctx.revert();
      sceneState.progress = 0;
    };
  }, []);

  const openTwin = () => window.dispatchEvent(new Event(OPEN_TWIN_EVENT));

  return (
    <section ref={outer} id="story" aria-label="Mehar Hamza's story" className="relative z-10">
      <div ref={stage} className="relative h-[100svh] w-full overflow-hidden">
        {/* Readability scrim behind the left-side chapter text (shared by chapters 1–4).
            Lives outside the GSAP-animated articles so backdrop-blur samples the canvas. */}
        <div aria-hidden className="story-scrim pointer-events-none absolute inset-0 backdrop-blur-[2px]" />

        {/* Chapter 1 — Identity. pt clears the fixed header, pb clears the progress HUD. */}
        <article ref={heroArea} data-chapter="0" className="absolute inset-0 flex w-full max-w-none pb-24 pt-24 [align-items:safe_center] md:pb-28 lg:pt-28">
          <div ref={heroContent} className="flex w-full max-w-none origin-center flex-col items-center justify-between gap-6 px-8 md:flex-row md:gap-10 lg:px-14">
            <div ref={heroText} className="relative isolate order-2 w-full pb-16 md:order-1 md:w-auto md:min-w-0">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-x-16 -inset-y-14 -z-10 rounded-[50%] bg-[radial-gradient(ellipse_at_45%_58%,rgba(5,5,5,0.82)_0%,rgba(5,5,5,0.6)_40%,rgba(5,5,5,0)_72%)] blur-2xl"
              />
              <p data-intro className="kicker mb-5">Chapter 01 — The Identity</p>
              <h1 data-intro className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-[6.5rem] xl:text-[7.25rem] md:[@media(max-height:800px)]:text-7xl lg:[@media(max-height:800px)]:text-[5.5rem]">
                {profile.name.split(' ').map((w, i) => (
                  <span key={i} className={i === 1 ? 'neon-text block' : 'block'}>
                    {w}
                  </span>
                ))}
              </h1>
              <p data-intro className="mt-6 font-display text-xl text-zinc-200 [text-shadow:0_1px_14px_rgba(5,5,5,0.95)] sm:text-2xl lg:text-3xl md:[@media(max-height:800px)]:mt-4">{profile.headline}</p>
              <p
                data-intro
                style={{ background: 'linear-gradient(rgba(34,229,255,0.06), rgba(34,229,255,0.06)), rgba(5,5,5,0.7)' }}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-neon-cyan/30 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-neon-cyan shadow-neon sm:text-xs lg:text-[13px]">
                <SparkIcon width={14} height={14} /> {profile.badge}
              </p>
              <p data-intro className="mt-6 max-w-xl text-base text-zinc-400 [text-shadow:0_1px_12px_rgba(5,5,5,0.95)] sm:text-lg lg:text-xl md:[@media(max-height:800px)]:mt-4">{profile.tagline}</p>
              <div data-intro className="mt-8 flex flex-wrap gap-3 md:[@media(max-height:800px)]:mt-6">
                <Magnetic>
                  <a href="#projects" className="btn-neon" data-cursor-label="Work">
                    Explore my work <ArrowRight />
                  </a>
                </Magnetic>
                <Magnetic>
                  <button type="button" onClick={openTwin} className="btn-ghost">
                    <SparkIcon width={16} height={16} /> Ask my AI Twin
                  </button>
                </Magnetic>
              </div>
            </div>
            <div ref={heroCard} data-intro className="order-1 flex shrink-0 justify-center md:order-2 md:justify-end">
              <HoloPortrait src={profile.portraitUrl} name={profile.name} />
            </div>
          </div>
        </article>

        {/* Chapter 2 — Full-Stack */}
        <article data-chapter="1" className="pointer-events-none invisible absolute inset-0 flex items-center opacity-0">
          <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
            <p data-stagger className="kicker mb-5">Chapter 02 — The Full-Stack Web Builder</p>
            <h2 data-stagger className="section-title max-w-4xl">
              Production-grade web systems, <span className="neon-text">engineered end-to-end.</span>
            </h2>
            <p data-stagger className="mt-6 max-w-2xl text-zinc-400 md:text-lg">{profile.webStory}</p>
            <div className="mt-8 grid max-w-4xl grid-cols-2 gap-3 md:mt-10 md:grid-cols-4">
              {WEB_LAYERS.map((l, i) => (
                <div data-stagger key={l.name} className="glass rounded-2xl p-4">
                  <span className="font-mono text-[10px] text-neon-cyan">L{i + 1}</span>
                  <h3 className="mt-1 font-display text-lg text-white">{l.name}</h3>
                  <p className="mt-1 text-xs text-zinc-400">{l.desc}</p>
                </div>
              ))}
            </div>
            <ul className="mt-6 hidden max-w-4xl flex-wrap gap-2 sm:flex">
              {profile.webSkills.map((s) => (
                <li data-stagger key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Chapter 3 — GenAI & Claude */}
        <article data-chapter="2" className="pointer-events-none invisible absolute inset-0 flex items-center opacity-0">
          <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
            <p data-stagger className="kicker mb-5">Chapter 03 — The Generative AI & Claude Specialist</p>
            <h2 data-stagger className="section-title max-w-4xl">
              LLM systems that <span className="neon-text">do real work.</span>
            </h2>
            <p data-stagger className="mt-6 max-w-2xl text-zinc-400 md:text-lg">{profile.aiStory}</p>
            <ol className="mt-10 flex max-w-5xl flex-wrap items-center gap-2" aria-label="AI pipeline">
              {AI_PIPELINE.map((step, i) => (
                <li data-stagger key={step} className="flex items-center gap-2">
                  <span className={`glass rounded-xl px-4 py-3 font-mono text-xs uppercase tracking-wider ${step === 'Claude' ? 'border-neon-violet/60 text-white shadow-neon' : 'text-zinc-200'}`}>
                    {step}
                  </span>
                  {i < AI_PIPELINE.length - 1 && <span className="h-px w-6 bg-gradient-to-r from-neon-cyan to-neon-violet md:w-10" />}
                </li>
              ))}
            </ol>
            <ul className="mt-6 hidden max-w-4xl flex-wrap gap-2 sm:flex">
              {profile.aiSkills.map((s) => (
                <li data-stagger key={s} className="chip border-neon-violet/30">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Chapter 4 — FDE Impact */}
        <article data-chapter="3" className="pointer-events-none invisible absolute inset-0 flex items-center opacity-0">
          <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
            <p data-stagger className="kicker mb-5">Chapter 04 — The FDE Impact</p>
            <blockquote data-stagger className="max-w-3xl font-display text-2xl leading-snug text-white md:text-4xl">
              “{profile.philosophy}”
            </blockquote>
            <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
              {profile.metrics.map((m) => (
                <div data-stagger key={m.label} className="glass flex flex-col rounded-2xl p-4">
                  <dt className="order-2 mt-1 text-xs text-zinc-400">{m.label}</dt>
                  <dd className="neon-text font-display text-3xl font-bold md:text-4xl">{m.value}</dd>
                </div>
              ))}
            </dl>
            <div data-stagger className="mt-10 flex flex-wrap gap-3">
              {profile.githubUrl && (
                <Magnetic strength={0.5}>
                  <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer me" className="btn-neon" data-cursor-label="GitHub">
                    <GitHubIcon /> GitHub
                  </a>
                </Magnetic>
              )}
              {profile.linkedinUrl && (
                <Magnetic strength={0.5}>
                  <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer me" className="btn-neon" data-cursor-label="LinkedIn">
                    <LinkedInIcon /> LinkedIn
                  </a>
                </Magnetic>
              )}
              <Magnetic strength={0.5}>
                <a href="#contact" className="btn-ghost">
                  <MailIcon /> Let&apos;s talk
                </a>
              </Magnetic>
            </div>
          </div>
        </article>

        {/* Chapter progress HUD */}
        <div className="pointer-events-none absolute inset-x-6 bottom-6 md:inset-x-10">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
            <span ref={label}>01 — {CHAPTERS[0]}</span>
            <span className="hidden sm:inline">Scroll to explore</span>
          </div>
          <div className="mt-2 h-px w-full bg-white/10">
            <div ref={bar} className="h-px origin-left scale-x-0 bg-neon-gradient" />
          </div>
        </div>
      </div>
    </section>
  );
}
