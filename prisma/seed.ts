
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const coverImages = [
  'https://images.unsplash.com/photo-1543310469-f04efbb38c6b',
  'https://images.unsplash.com/photo-1587314204282-07d8a8b4cc92',
  'https://images.unsplash.com/photo-1511376777868-611b54f68947',
  'https://images.unsplash.com/photo-1497032205916-ac775f0649ae',
  'https://images.unsplash.com/photo-1544785349-c4a5301826fd',
  'https://images.unsplash.com/photo-1508976378723-778f5f960334',
];

const GENRES = [
  'Electronic',
  'House',
  'Deep House',
  'Techno',
  'Ambient',
  'Experimental',
  'Downtempo',
  'Leftfield',
  'Electro',
  'Breakbeat',
  'Disco',
  'Funk',
  'Soul',
  'Jazz',
  'Latin',
  'Afrobeat',
  'World',
  'Dub',
  'Reggae',
  'Dancehall',
  'Hip-Hop',
  'Trap',
  'IDM',
  'Bass',
  'Garage',
  'Grime',
  'Lo-fi',
  'Synthwave',
  'Italo',
  'Balearic',
  'Minimal',
  'New Age',
  'Industrial',
  'Noise',
  'Field Recordings',
  'Chillout',
  'Soundtrack',
  'Vaporwave',
  'Electropop',
  'Tribal',
];

async function main() {
  // Crear géneros únicos
  const genreRecords = await Promise.all(
    GENRES.map((name) =>
      prisma.genre.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    )
  );

  for (let i = 1; i <= 3; i++) {
    const email = `user${i}@example.com`;
    const username = `user${i}`;
    const password = `password${i}`;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        username,
        email,
        password: hashedPassword,
      },
    });

    for (let j = 1; j <= 2; j++) {
      const releaseTitle = `Release ${j} by ${user.username}`;
      const coverImage = coverImages[(i * j) % coverImages.length];

      const existingRelease = await prisma.release.findFirst({
        where: {
          title: releaseTitle,
          userId: user.id,
        },
      });

      const release = existingRelease ?? await prisma.release.create({
        data: {
          title: releaseTitle,
          description: `Descripción del release ${j}`,
          label: `Label ${j}`,
          releaseDate: new Date(),
          coverImage,
          userId: user.id,
        },
      });

      for (let k = 1; k <= 2; k++) {
        const trackTitle = `Track ${k} - ${release.title}`;
        const fileUrl = `https://example.com/track-${i}${j}${k}.wav`;

        const existingTrack = await prisma.track.findFirst({
          where: { title: trackTitle, releaseId: release.id },
        });

        if (!existingTrack) {
          const randomGenres = genreRecords
            .sort(() => 0.5 - Math.random())
            .slice(0, 2);

          const track = await prisma.track.create({
            data: {
              trackNumber: k,
              title: trackTitle,
              duration: 200 + k * 10,
              fileUrl,
              previewUrl: `${fileUrl.replace('.wav', '-preview.mp3')}`,
              userId: user.id,
              releaseId: release.id,
              genres: {
                connect: randomGenres.map((g) => ({ id: g.id })),
              },
            },
          });

          if (k === 1) {
            const existingLike = await prisma.like.findFirst({
              where: {
                userId: user.id,
                trackId: track.id,
              },
            });

            if (!existingLike) {
              await prisma.like.create({
                data: {
                  userId: user.id,
                  trackId: track.id,
                },
              });
            }

            const referenceId = `ORD-${i}${j}`;
            const existingOrder = await prisma.order.findUnique({
              where: { referenceId },
            });

            if (!existingOrder) {
              await prisma.order.create({
                data: {
                  price: 9.99,
                  condition: 'mint',
                  referenceId,
                  userId: user.id,
                  tracks: {
                    connect: [{ id: track.id }],
                  },
                },
              });
            }
          }
        }
      }
    }
  }

  console.log('✅ Seed completado con géneros y sin duplicados.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());