import { PrismaClient } from '@prisma/client';
import {
  placeholderCertificates,
  placeholderGallery,
  placeholderProfile,
  placeholderProjects,
} from '../src/lib/placeholder';

const prisma = new PrismaClient();

async function main() {
  const { metrics, webSkills, aiSkills, ...profile } = placeholderProfile;
  const profileData = {
    ...profile,
    metrics: JSON.stringify(metrics),
    webSkills: JSON.stringify(webSkills),
    aiSkills: JSON.stringify(aiSkills),
  };
  await prisma.profile.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...profileData } });

  // Only seed collections that are empty, so re-running never wipes admin edits.
  if ((await prisma.project.count()) === 0) {
    await prisma.project.createMany({
      data: placeholderProjects.map(({ id: _id, architecture, techStack, ...p }, order) => ({
        ...p,
        architecture: JSON.stringify(architecture),
        techStack: JSON.stringify(techStack),
        order,
      })),
    });
  }

  if ((await prisma.certificate.count()) === 0) {
    await prisma.certificate.createMany({
      data: placeholderCertificates.map(({ id: _id, ...c }, order) => ({ ...c, order })),
    });
  }

  if ((await prisma.galleryItem.count()) === 0) {
    await prisma.galleryItem.createMany({
      data: placeholderGallery.map(({ id: _id, ...g }, order) => ({ ...g, order })),
    });
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
