import { absoluteUrl, siteUrl } from '@/lib/site';
import type { SiteData } from '@/lib/types';

/** Person + ProfilePage structured data (schema.org) for rich results. */
export function JsonLd({ data }: { data: SiteData }) {
  const { profile, certificates, projects } = data;
  const url = `${siteUrl()}/`;
  const personId = `${url}#person`;

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#profilepage`,
        url,
        name: `${profile.name} — ${profile.headline}`,
        description: profile.bio,
        inLanguage: 'en',
        dateModified: new Date().toISOString(),
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: profile.name,
        url,
        image: absoluteUrl(profile.portraitUrl),
        jobTitle: profile.headline,
        description: profile.bio,
        ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
        ...(profile.location ? { homeLocation: { '@type': 'Place', name: profile.location } } : {}),
        sameAs: [profile.githubUrl, profile.linkedinUrl].filter(Boolean),
        knowsAbout: [...profile.aiSkills, ...profile.webSkills],
        hasOccupation: {
          '@type': 'Occupation',
          name: 'Forward Deployed Engineer',
          description: profile.badge,
          skills: [...profile.aiSkills, ...profile.webSkills].join(', '),
        },
        hasCredential: certificates.map((c) => ({
          '@type': 'EducationalOccupationalCredential',
          name: c.title,
          credentialCategory: 'certificate',
          recognizedBy: { '@type': 'Organization', name: c.issuer },
          ...(c.verifyUrl ? { url: c.verifyUrl } : {}),
        })),
        workExample: projects.map((p) => ({
          '@type': 'CreativeWork',
          name: p.title,
          description: p.summary,
          ...(p.liveUrl ? { url: p.liveUrl } : {}),
          keywords: p.techStack.join(', '),
        })),
      },
    ],
  };

  // Escape "<" so content can never close the script tag.
  const json = JSON.stringify(graph).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
