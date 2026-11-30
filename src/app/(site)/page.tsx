import type { Metadata } from 'next';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SceneBackground } from '@/components/scene/SceneBackground';
import { Certificates } from '@/components/sections/Certificates';
import { Contact } from '@/components/sections/Contact';
import { Gallery } from '@/components/sections/Gallery';
import { Projects } from '@/components/sections/Projects';
import { TechArsenal } from '@/components/sections/TechArsenal';
import { JsonLd } from '@/components/seo/JsonLd';
import { Story } from '@/components/story/Story';
import { getSiteData } from '@/lib/data';

// Content is edited live from /admin, so always render with fresh data.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteData();
  const title = `${profile.name} — ${profile.headline} (FDE)`;
  const description = `${profile.tagline} ${profile.badge}.`.slice(0, 300);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/' },
    openGraph: { type: 'profile', url: '/', siteName: profile.name, locale: 'en_US', title, description, firstName: profile.name.split(' ')[0], lastName: profile.name.split(' ').slice(1).join(' ') },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function HomePage() {
  const data = await getSiteData();
  const { profile, projects, certificates, gallery } = data;

  return (
    <>
      <SceneBackground />
      <Header name={profile.name} />
      <main id="main">
        <Story profile={profile} />
        <TechArsenal />
        <Projects projects={projects} />
        <Certificates certificates={certificates} />
        <Gallery items={gallery} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
      <ChatWidget name={profile.name} />
      <JsonLd data={data} />
    </>
  );
}
