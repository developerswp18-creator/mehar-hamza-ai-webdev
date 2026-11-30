import { ChatWidget } from '@/components/chat/ChatWidget';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SceneBackground } from '@/components/scene/SceneBackground';
import { Certificates } from '@/components/sections/Certificates';
import { Contact } from '@/components/sections/Contact';
import { Gallery } from '@/components/sections/Gallery';
import { Projects } from '@/components/sections/Projects';
import { Story } from '@/components/story/Story';
import { getSiteData } from '@/lib/data';

// Content is edited live from /admin, so always render with fresh data.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { profile, projects, certificates, gallery } = await getSiteData();

  return (
    <>
      <SceneBackground />
      <Header name={profile.name} />
      <main id="main">
        <Story profile={profile} />
        <Projects projects={projects} />
        <Certificates certificates={certificates} />
        <Gallery items={gallery} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
      <ChatWidget name={profile.name} />
    </>
  );
}
