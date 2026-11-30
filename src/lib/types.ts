// View models used by the public site. JSON columns are already parsed.

export type Metric = { value: string; label: string };

export type ProfileVM = {
  name: string;
  headline: string;
  badge: string;
  tagline: string;
  bio: string;
  webStory: string;
  aiStory: string;
  philosophy: string;
  portraitUrl: string;
  location: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  metrics: Metric[];
  webSkills: string[];
  aiSkills: string[];
};

export type ProjectCategory = 'ai' | 'fullstack' | 'fde';

export type ProjectVM = {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  problem: string;
  solution: string;
  architecture: string[];
  techStack: string[];
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
};

export type CertificateCategory = 'genai' | 'claude' | 'fullstack';

export type CertificateVM = {
  id: string;
  title: string;
  issuer: string;
  category: CertificateCategory;
  issuedAt: string;
  credentialId: string;
  description: string;
  imageUrl: string;
  verifyUrl: string;
};

export type GallerySize = 'sm' | 'wide' | 'tall' | 'lg';

export type GalleryVM = {
  id: string;
  type: 'photo' | 'video';
  src: string;
  posterUrl: string;
  title: string;
  caption: string;
  size: GallerySize;
};

export type SiteData = {
  profile: ProfileVM;
  projects: ProjectVM[];
  certificates: CertificateVM[];
  gallery: GalleryVM[];
};

export const PROJECT_CATEGORIES: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI Web Apps & Claude' },
  { id: 'fullstack', label: 'Full-Stack Systems' },
  { id: 'fde', label: 'FDE Deployments' },
];

export const CERT_CATEGORY_LABEL: Record<CertificateCategory, string> = {
  genai: 'Generative AI',
  claude: 'Anthropic Claude',
  fullstack: 'Full-Stack Web',
};
