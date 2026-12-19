import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config({ path: 'd:/Website/SentinalAI/server/.env' });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not configured');
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const cameras = await prisma.camera.findMany({ orderBy: { id: 'asc' } });
  console.log('Current cameras:');
  cameras.forEach(c => {
    console.log(`  ${c.id} | code=${c.code} | name=${c.name} | status=${c.status} | videoFile=${c.videoFile}`);
  });

  if (cameras.length === 0) {
    console.log('No cameras found in DB!');
    return;
  }

  const videoFiles = [
    'Platform1.mp4',
    'Crowd Surge Test.mp4',
    'People Counting + Tracking Test.mp4',
    'Baggage  Abandoned Object Test.mp4',
  ];

  console.log('\nUpdating video file assignments...');
  for (let i = 0; i < cameras.length; i++) {
    const cam = cameras[i];
    const videoFile = videoFiles[i % videoFiles.length];
    await prisma.camera.update({
      where: { id: cam.id },
      data: { videoFile },
    });
    console.log(`  Updated ${cam.id} (${cam.name}) -> ${videoFile}`);
  }

  console.log('\n✅ Final camera state:');
  const updated = await prisma.camera.findMany({ orderBy: { id: 'asc' } });
  updated.forEach(c => {
    console.log(`  ${c.id} | status=${c.status} | videoFile=${c.videoFile}`);
  });
}

main().catch(console.error).finally(() => {
  prisma.$disconnect();
  pool.end();
});
