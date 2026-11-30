import type { ProfileVM } from '@/lib/types';

export function Footer({ profile }: { profile: ProfileVM }) {
  return (
    <footer className="relative z-10 border-t border-white/5">
      <div className="overflow-hidden py-10" aria-hidden>
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap font-display text-5xl font-bold text-white/[0.06] md:text-8xl">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              Full-Stack Web • Generative AI • Anthropic Claude • Forward Deployed Engineering •&nbsp;
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 pb-10 text-xs text-zinc-500 md:flex-row md:px-10">
        <p>
          © {new Date().getFullYear()} {profile.name}. {profile.headline}.
        </p>
        <a href="#story" className="font-mono uppercase tracking-widest hover:text-neon-cyan">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
