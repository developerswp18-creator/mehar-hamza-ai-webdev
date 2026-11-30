// Tech Arsenal & Ecosystem: edit this file to change the categories and badges
// shown in the "Tech Arsenal" section (between the story and the projects).

export type TechCategory = {
  id: string;
  title: string;
  description: string;
  accent: 'cyan' | 'violet';
  /** Featured cards span two columns on large screens. */
  featured?: boolean;
  badges: string[];
};

export const TECH_ARSENAL: TechCategory[] = [
  {
    id: 'languages',
    title: 'Languages',
    description: 'Typed, readable code across the stack.',
    accent: 'cyan',
    badges: ['TypeScript', 'JavaScript (ES2024)', 'Python', 'SQL', 'HTML5', 'CSS3 / Sass', 'GLSL', 'Bash', 'GraphQL SDL'],
  },
  {
    id: 'frontend',
    title: 'Frontend & Animations',
    description: 'Fast, accessible interfaces with cinematic motion.',
    accent: 'violet',
    badges: [
      'Next.js (App Router)',
      'React 19',
      'Tailwind CSS',
      'Framer Motion',
      'GSAP + ScrollTrigger',
      'Lenis',
      'Three.js',
      'React Three Fiber',
      'Drei',
      'WebGL Shaders',
      'Zustand',
      'TanStack Query',
      'Radix UI',
      'shadcn/ui',
      'Vite',
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Databases',
    description: 'Typed APIs, solid data models and real-time systems.',
    accent: 'cyan',
    badges: [
      'Node.js',
      'Next.js Route Handlers',
      'Express',
      'FastAPI',
      'tRPC',
      'REST',
      'GraphQL',
      'WebSockets',
      'Zod',
      'Prisma ORM',
      'PostgreSQL',
      'SQLite',
      'MongoDB',
      'Redis',
      'Supabase',
    ],
  },
  {
    id: 'genai',
    title: 'Generative AI & Claude Ecosystem',
    description: 'Production LLM systems: agents, retrieval, tools and evals.',
    accent: 'violet',
    featured: true,
    badges: [
      'Anthropic Claude API',
      'Claude Tool Use',
      'Claude Code',
      'Model Context Protocol (MCP)',
      'Prompt Caching',
      'Structured Outputs',
      'Agentic Workflows',
      'RAG Pipelines',
      'Embeddings',
      'Hybrid Search & Re-ranking',
      'pgvector',
      'Qdrant',
      'Pinecone',
      'LangChain',
      'LlamaIndex',
      'Vercel AI SDK',
      'OpenAI API',
      'LLM Evals',
      'Prompt Engineering',
      'Guardrails',
    ],
  },
  {
    id: 'devops',
    title: 'DevOps & Cloud Tools',
    description: 'Shipping, observing and scaling what I build.',
    accent: 'cyan',
    badges: [
      'Docker',
      'GitHub Actions',
      'Vercel',
      'AWS (EC2, S3, Lambda)',
      'Cloudflare',
      'Linux',
      'Nginx',
      'Terraform',
      'Git',
      'Sentry',
      'Grafana',
      'Playwright',
      'Vitest',
    ],
  },
];
