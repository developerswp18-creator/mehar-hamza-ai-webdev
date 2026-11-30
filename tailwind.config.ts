import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: { DEFAULT: '#050505', 900: '#0a0a0c', 800: '#101014', 700: '#17171d' },
        neon: { cyan: '#22e5ff', violet: '#8b5cf6', pink: '#f472b6' },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 24px rgba(34,229,255,0.35), 0 0 64px rgba(139,92,246,0.25)',
        glass: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 20px 60px rgba(0,0,0,0.5)',
      },
      backgroundImage: {
        'neon-gradient': 'linear-gradient(135deg, #22e5ff 0%, #8b5cf6 55%, #f472b6 100%)',
      },
      keyframes: {
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100%)' } },
        pulseGlow: { '0%,100%': { opacity: '0.55' }, '50%': { opacity: '1' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        scan: 'scan 4s linear infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
