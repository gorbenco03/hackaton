import { PrismaClient } from '/Users/kirill/Desktop/Hackaton/node_modules/.pnpm/@prisma+client@5.22.0_prisma@5.22.0/node_modules/.prisma/client/index.js';
import bcrypt from '/Users/kirill/Desktop/Hackaton/node_modules/.pnpm/bcryptjs@2.4.3/node_modules/bcryptjs/dist/bcrypt.js';

const prisma = new PrismaClient({
  datasources: { db: { url: 'postgresql://postgres:postgres@localhost:5432/showup2move' } }
});

const tennis = await prisma.sport.findFirst({ where: { icon: 'tennis' } });
console.log('Tennis sport:', tennis?.name, tennis?.id);

// Get Andrei
const andrei = await prisma.user.findFirst({ where: { name: { contains: 'Andrei' } } });
console.log('Andrei:', andrei?.id, andrei?.name);

const today = new Date();
today.setUTCHours(0, 0, 0, 0);

// Add Tennis to Andrei
const existingTennis = await prisma.userSport.findFirst({ where: { userId: andrei.id, sportId: tennis.id } });
if (!existingTennis) {
  await prisma.userSport.create({ data: { userId: andrei.id, sportId: tennis.id, skillLevel: 'INTERMEDIATE' } });
  console.log('Tennis adaugat la Andrei');
} else {
  console.log('Andrei deja are Tennis');
}

// Create test user
const hash = await bcrypt.hash('test123', 10);
const testUser = await prisma.user.upsert({
  where: { email: 'test@showup.dev' },
  update: {},
  create: {
    email: 'test@showup.dev',
    username: 'testplayer',
    name: 'Test Player',
    passwordHash: hash,
    latitude: 44.4268,
    longitude: 26.1025,
  }
});
console.log('Test user creat:', testUser.id);

// Add Tennis to test user
await prisma.userSport.upsert({
  where: { userId_sportId: { userId: testUser.id, sportId: tennis.id } },
  update: {},
  create: { userId: testUser.id, sportId: tennis.id, skillLevel: 'INTERMEDIATE' }
});

// Set YES today for test user
const midnight = new Date(today); midnight.setUTCHours(23, 59, 59, 0);
await prisma.availability.upsert({
  where: { userId_date: { userId: testUser.id, date: today } },
  update: { status: 'YES' },
  create: { userId: testUser.id, date: today, status: 'YES', expiresAt: midnight }
});
console.log('TestPlayer: Tennis + YES azi');

// Verify Andrei
const andreiAvail = await prisma.availability.findFirst({ where: { userId: andrei.id, date: today, status: 'YES' } });
console.log('Andrei YES azi:', !!andreiAvail);

// Final count
const count = await prisma.availability.count({ where: { date: today, status: 'YES' } });
console.log('\nTotal useri cu YES azi:', count);
console.log('Gata! Acum da Trigger Matching Engine.');

await prisma.$disconnect();
