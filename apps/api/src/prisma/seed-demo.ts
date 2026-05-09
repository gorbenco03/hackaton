import { PrismaClient, SkillLevel, AvailabilityStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Timișoara center + nearby offsets
const TIMISOARA_USERS = [
  { name: 'Alex Popescu',    username: 'alex_pop',    email: 'alex@demo.com',    lat: 45.7489, lng: 21.2087, bio: 'Football fanatic, plays every weekend. I love team sport and fair play.' },
  { name: 'Maria Ionescu',   username: 'maria_io',    email: 'maria@demo.com',   lat: 45.7530, lng: 21.2200, bio: 'Tennis player and occasional runner. Looking for mixed doubles partners.' },
  { name: 'Bogdan Muresan',  username: 'bogdan_m',    email: 'bogdan@demo.com',  lat: 45.7412, lng: 21.2015, bio: 'Basketball point guard, intermediate level. Let\'s run some 3v3!' },
  { name: 'Ioana Stan',      username: 'ioana_s',     email: 'ioana@demo.com',   lat: 45.7560, lng: 21.1980, bio: 'Volleyball and football. Active every evening after work.' },
  { name: 'Cosmin Duca',     username: 'cosmin_d',    email: 'cosmin@demo.com',  lat: 45.7450, lng: 21.2300, bio: 'Semi-pro football player. Looking for competitive 11-a-side matches.' },
  { name: 'Elena Rusu',      username: 'elena_r',     email: 'elena@demo.com',   lat: 45.7600, lng: 21.2150, bio: 'Badminton and tennis enthusiast. Love quick matches after work.' },
  { name: 'Mihai Popa',      username: 'mihai_p',     email: 'mihai@demo.com',   lat: 45.7380, lng: 21.2250, bio: 'Football midfielder, plays 3x a week. Coach youth teams on weekends.' },
  { name: 'Andreea Ghe',     username: 'andreea_g',   email: 'andreea@demo.com', lat: 45.7510, lng: 21.1900, bio: 'Running and cycling fan. Looking for group workouts in Parcul Central.' },
  { name: 'Radu Filipescu',  username: 'radu_f',      email: 'radu@demo.com',    lat: 45.7472, lng: 21.2138, bio: 'Tennis player for 8 years, loves singles and doubles. Strong baseline game.' },
  { name: 'Diana Moldovan',  username: 'diana_m',     email: 'diana@demo.com',   lat: 45.7545, lng: 21.2062, bio: 'Competitive tennis enthusiast. Former university team player, now playing for fun.' },
];

const SPORT_PROFILES: Record<string, { sport: string; skill: SkillLevel }[]> = {
  'alex_pop':    [{ sport: 'Football',   skill: 'INTERMEDIATE' }, { sport: 'Running',    skill: 'BEGINNER' }],
  'maria_io':    [{ sport: 'Tennis',     skill: 'INTERMEDIATE' }, { sport: 'Running',    skill: 'INTERMEDIATE' }],
  'bogdan_m':    [{ sport: 'Basketball', skill: 'INTERMEDIATE' }, { sport: 'Football',   skill: 'BEGINNER' }],
  'ioana_s':     [{ sport: 'Volleyball', skill: 'INTERMEDIATE' }, { sport: 'Football',   skill: 'BEGINNER' }],
  'cosmin_d':    [{ sport: 'Football',   skill: 'ADVANCED' }],
  'elena_r':     [{ sport: 'Badminton', skill: 'INTERMEDIATE' }, { sport: 'Tennis',     skill: 'BEGINNER' }],
  'mihai_p':     [{ sport: 'Football',   skill: 'ADVANCED' }, { sport: 'Basketball',  skill: 'BEGINNER' }],
  'andreea_g':   [{ sport: 'Running',    skill: 'INTERMEDIATE' }, { sport: 'Cycling',   skill: 'INTERMEDIATE' }],
  'radu_f':      [{ sport: 'Tennis',    skill: 'ADVANCED' }],
  'diana_m':     [{ sport: 'Tennis',    skill: 'INTERMEDIATE' }, { sport: 'Badminton', skill: 'BEGINNER' }],
};

async function main() {
  console.log('Creating demo users in Timișoara...');

  const passwordHash = await bcrypt.hash('password123', 12);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  for (const u of TIMISOARA_USERS) {
    // Upsert user
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        latitude: u.lat,
        longitude: u.lng,
        city: 'Timișoara',
        bio: u.bio,
      },
      create: {
        email: u.email,
        passwordHash,
        name: u.name,
        username: u.username,
        bio: u.bio,
        latitude: u.lat,
        longitude: u.lng,
        city: 'Timișoara',
      },
    });

    console.log(`  User: ${u.name} (${u.email})`);

    // Add sport profiles
    const profiles = SPORT_PROFILES[u.username] || [];
    for (const p of profiles) {
      const sport = await prisma.sport.findUnique({ where: { name: p.sport } });
      if (!sport) continue;
      await prisma.userSport.upsert({
        where: { userId_sportId: { userId: user.id, sportId: sport.id } },
        update: { skillLevel: p.skill },
        create: { userId: user.id, sportId: sport.id, skillLevel: p.skill },
      });
    }

    // Clear any stale availability (wrong timezone), then set YES for today (UTC)
    await prisma.availability.deleteMany({ where: { userId: user.id } });
    await prisma.availability.create({
      data: {
        userId: user.id,
        date: today,
        status: 'YES' as AvailabilityStatus,
        expiresAt: tomorrow,
      },
    });
  }

  console.log('\nDemo users created! Login with any of:');
  for (const u of TIMISOARA_USERS) {
    console.log(`  ${u.email} / password123`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
