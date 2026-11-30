// Generates the neon placeholder SVGs in /public/placeholder.
// Run: node scripts/generate-placeholders.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = join(process.cwd(), 'public', 'placeholder');
mkdirSync(out, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function defs(id) {
  return `<defs>
    <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#22e5ff"/><stop offset="0.55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#f472b6"/>
    </linearGradient>
    <radialGradient id="r${id}" cx="0.5" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#1b1036"/><stop offset="1" stop-color="#050505"/>
    </radialGradient>
    <pattern id="grid${id}" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#22e5ff" stroke-opacity="0.08"/>
    </pattern>
  </defs>`;
}

// Deterministic pseudo-random so output is stable between runs.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function network(id, w, h, seed, count = 26) {
  const r = rng(seed);
  const pts = Array.from({ length: count }, () => [r() * w, r() * h]);
  let lines = '';
  pts.forEach(([x, y], i) => {
    pts.slice(i + 1).forEach(([x2, y2]) => {
      if (Math.hypot(x - x2, y - y2) < Math.min(w, h) * 0.28)
        lines += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="url(#g${id})" stroke-opacity="0.35"/>`;
    });
  });
  const dots = pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + r() * 3).toFixed(1)}" fill="#22e5ff" fill-opacity="0.8"/>`).join('');
  return lines + dots;
}

function card({ file, w, h, title, subtitle, seed, kicker }) {
  const id = file.replace(/\W/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  ${defs(id)}
  <rect width="${w}" height="${h}" fill="url(#r${id})"/>
  <rect width="${w}" height="${h}" fill="url(#grid${id})"/>
  ${network(id, w, h, seed)}
  <rect x="24" y="24" width="${w - 48}" height="${h - 48}" rx="22" fill="none" stroke="url(#g${id})" stroke-opacity="0.5"/>
  ${kicker ? `<text x="56" y="${h - 132}" font-family="monospace" font-size="20" letter-spacing="4" fill="#22e5ff">${esc(kicker)}</text>` : ''}
  <text x="56" y="${h - 84}" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${Math.round(w / 22)}" fill="#ffffff">${esc(title)}</text>
  <text x="56" y="${h - 48}" font-family="Helvetica, Arial, sans-serif" font-size="20" fill="#a1a1aa">${esc(subtitle)}</text>
</svg>`;
  writeFileSync(join(out, file), svg);
}

// Portrait: abstract holographic silhouette.
function portrait() {
  const id = 'portrait';
  const w = 800, h = 1000;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  ${defs(id)}
  <rect width="${w}" height="${h}" fill="url(#r${id})"/>
  <rect width="${w}" height="${h}" fill="url(#grid${id})"/>
  ${network(id, w, h, 7, 34)}
  <g fill="none" stroke="url(#g${id})" stroke-width="3">
    <ellipse cx="400" cy="380" rx="150" ry="180" fill="#0b0b14" fill-opacity="0.85"/>
    <path d="M140 1000 C150 760 260 650 400 650 C540 650 650 760 660 1000" fill="#0b0b14" fill-opacity="0.85"/>
    <path d="M300 340 Q340 320 370 345 M430 345 Q460 320 500 340" stroke-opacity="0.8"/>
    <path d="M350 470 Q400 500 450 470" stroke-opacity="0.8"/>
  </g>
  <g stroke="#22e5ff" stroke-opacity="0.18">
    ${Array.from({ length: 40 }, (_, i) => `<line x1="0" y1="${i * 25}" x2="${w}" y2="${i * 25}"/>`).join('')}
  </g>
  <text x="400" y="940" text-anchor="middle" font-family="monospace" font-size="22" letter-spacing="6" fill="#22e5ff">MEHAR HAMZA • FDE</text>
</svg>`;
  writeFileSync(join(out, 'portrait.svg'), svg);
}

portrait();

const projects = [
  ['project-1.svg', 'Claude Contract Copilot', 'RAG • Tool use • Structured outputs'],
  ['project-2.svg', 'RAG Knowledge Hub', 'Hybrid search • Re-ranking • Citations'],
  ['project-3.svg', 'Commerce OS', 'Multi-tenant • tRPC • Stripe'],
  ['project-4.svg', 'Realtime Ops Dashboard', 'WebSockets • TimescaleDB • Maps'],
  ['project-5.svg', 'Claude Support Agent', 'MCP • Guardrails • Evals'],
  ['project-6.svg', 'Document Intake AI', 'OCR • Extraction • Review queue'],
];
projects.forEach(([file, title, subtitle], i) => card({ file, w: 1200, h: 750, title, subtitle, seed: 11 + i, kicker: 'CASE STUDY' }));

const certs = [
  ['cert-claude.svg', 'Building with the Claude API', 'Anthropic Academy'],
  ['cert-mcp.svg', 'Model Context Protocol', 'Anthropic Academy'],
  ['cert-genai.svg', 'Generative AI with LLMs', 'DeepLearning.AI'],
  ['cert-rag.svg', 'Retrieval Augmented Generation', 'DeepLearning.AI'],
  ['cert-fullstack.svg', 'Full-Stack Web Development', 'Meta'],
  ['cert-nextjs.svg', 'Next.js App Router', 'Vercel'],
];
certs.forEach(([file, title, subtitle], i) => card({ file, w: 1200, h: 850, title, subtitle, seed: 31 + i, kicker: 'CERTIFICATE OF COMPLETION' }));

const gallery = [
  ['gallery-setup.svg', 'Dev setup', 'Where the agents get built', 1200, 1200],
  ['gallery-demo.svg', 'Agent demo', 'Video • Claude support agent', 1600, 900],
  ['gallery-talk.svg', 'Tech talk', 'RAG evals meetup', 900, 1400],
  ['gallery-dashboard.svg', 'Dashboard', 'Video • Realtime ops', 1200, 900],
  ['gallery-award.svg', 'Hackathon win', 'GenAI build sprint', 1200, 900],
  ['gallery-onsite.svg', 'On-site deployment', 'Video • FDE', 1600, 900],
];
gallery.forEach(([file, title, subtitle, w, h], i) => card({ file, w, h, title, subtitle, seed: 51 + i }));

console.log('Placeholders written to', out);
