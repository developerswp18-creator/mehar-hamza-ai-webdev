'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { ArrowUpRight, ShieldIcon } from '@/components/ui/icons';
import { Modal } from '@/components/ui/Modal';
import { CERT_CATEGORY_LABEL, type CertificateVM } from '@/lib/types';
import { shouldSkipOptimization } from '@/lib/utils';

function HoloCard({ cert, index, onOpen }: { cert: CertificateVM; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);

  // CSS variables drive tilt + glare, so pointer moves never re-render React.
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
    el.style.setProperty('--go', '1');
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--go', '0');
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="[perspective:1000px]"
    >
      <button
        ref={ref}
        type="button"
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        data-cursor-label="View"
        aria-label={`View certificate: ${cert.title}`}
        style={{ transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))', transformStyle: 'preserve-3d' }}
        className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-obsidian-800/80 text-left transition-transform duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
      >
        <div className="relative aspect-[12/8.5] w-full overflow-hidden">
          {cert.imageUrl && (
            <Image src={cert.imageUrl} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized={shouldSkipOptimization(cert.imageUrl)} className="object-cover transition-transform duration-500 group-hover:scale-105" />
          )}
        </div>
        <div className="relative p-5" style={{ transform: 'translateZ(30px)' }}>
          <span className="chip border-neon-violet/30 text-[10px]">{CERT_CATEGORY_LABEL[cert.category] ?? cert.category}</span>
          <h3 className="mt-3 font-display text-lg font-semibold text-white">{cert.title}</h3>
          <p className="mt-1 text-sm text-zinc-400">
            {cert.issuer}
            {cert.issuedAt && ` • ${cert.issuedAt}`}
          </p>
        </div>
        {/* Holographic foil + specular glare */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-color-dodge transition-opacity duration-300"
          style={{
            opacity: 'calc(var(--go, 0) * 0.55)',
            background:
              'linear-gradient(115deg, transparent 20%, rgba(34,229,255,0.5) 35%, rgba(139,92,246,0.5) 45%, rgba(244,114,182,0.45) 55%, transparent 70%)',
            backgroundSize: '200% 200%',
            backgroundPosition: 'var(--gx,50%) var(--gy,50%)',
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: 'var(--go, 0)', background: 'radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgba(255,255,255,0.25), transparent 40%)' }}
        />
      </button>
    </motion.li>
  );
}

export function Certificates({ certificates }: { certificates: CertificateVM[] }) {
  const [active, setActive] = useState<CertificateVM | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <section id="certificates" aria-labelledby="certs-title" className="relative z-10 py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <p className="kicker">Credentials vault</p>
        <h2 id="certs-title" className="section-title mt-3">
          Certificates <span className="neon-text">& courses</span>
        </h2>
        <p className="mt-4 max-w-2xl text-zinc-400">Generative AI, Anthropic Claude and full-stack web development credentials. Select a card to preview and verify.</p>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c, i) => (
            <HoloCard key={c.id} cert={c} index={i} onOpen={() => setActive(c)} />
          ))}
        </ul>
      </div>

      <Modal open={Boolean(active)} onClose={close} title={active?.title ?? 'Certificate'}>
        {active && (
          <div className="grid md:grid-cols-[1.3fr_1fr]">
            <div className="relative aspect-[12/8.5] bg-black md:aspect-auto md:min-h-[420px]">
              {active.imageUrl && <Image src={active.imageUrl} alt={`${active.title} certificate`} fill sizes="(max-width: 768px) 100vw, 60vw" unoptimized={shouldSkipOptimization(active.imageUrl)} className="object-contain" />}
            </div>
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <span className="chip w-fit border-neon-violet/30">{CERT_CATEGORY_LABEL[active.category] ?? active.category}</span>
              <h3 className="font-display text-2xl font-semibold text-white">{active.title}</h3>
              <p className="text-sm text-zinc-400">
                Issued by <span className="text-zinc-200">{active.issuer}</span>
                {active.issuedAt && ` • ${active.issuedAt}`}
              </p>
              {active.description && <p className="text-sm text-zinc-300">{active.description}</p>}
              {active.credentialId && (
                <p className="font-mono text-xs text-zinc-500">
                  Credential ID: <span className="text-zinc-300">{active.credentialId}</span>
                </p>
              )}
              {active.verifyUrl && (
                <a href={active.verifyUrl} target="_blank" rel="noopener noreferrer" className="btn-neon mt-auto w-fit">
                  <ShieldIcon width={16} height={16} /> Verify credential <ArrowUpRight width={16} height={16} />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
