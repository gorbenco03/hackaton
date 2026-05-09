import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding sports...');

  const sports = [
    { name: 'Football', icon: 'football', minPlayers: 10, maxPlayers: 22, description: 'The beautiful game' },
    { name: 'Basketball', icon: 'basketball', minPlayers: 6, maxPlayers: 10, description: 'Fast-paced court sport' },
    { name: 'Tennis', icon: 'tennis', minPlayers: 2, maxPlayers: 4, description: 'Singles or doubles' },
    { name: 'Volleyball', icon: 'volleyball', minPlayers: 6, maxPlayers: 12, description: 'Beach or indoor' },
    { name: 'Running', icon: 'running', minPlayers: 2, maxPlayers: 20, description: 'Group running sessions' },
    { name: 'Cycling', icon: 'cycling', minPlayers: 2, maxPlayers: 15, description: 'Group rides' },
    { name: 'Swimming', icon: 'swimming', minPlayers: 2, maxPlayers: 10, description: 'Lap swimming or open water' },
    { name: 'Badminton', icon: 'badminton', minPlayers: 2, maxPlayers: 4, description: 'Singles or doubles' },
    { name: 'Table Tennis', icon: 'table-tennis', minPlayers: 2, maxPlayers: 4, description: 'Ping pong' },
    { name: 'Rugby', icon: 'rugby', minPlayers: 10, maxPlayers: 30, description: 'Contact sport' },
  ];

  for (const sport of sports) {
    await prisma.sport.upsert({
      where: { name: sport.name },
      update: {},
      create: sport,
    });
  }

  const achievements = [
    { key: 'FIRST_MATCH', title: 'First Match!', description: 'Completed your first match', icon: 'medal', points: 10 },
    { key: 'STREAK_3', title: '3-Day Streak', description: 'Showed up 3 days in a row', icon: 'fire', points: 20 },
    { key: 'STREAK_7', title: 'Week Warrior', description: 'Showed up 7 days in a row', icon: 'lightning', points: 50 },
    { key: 'SPORT_VARIETY_3', title: 'All-Rounder', description: 'Played 3 different sports', icon: 'target', points: 30 },
    { key: 'CAPTAIN_FIRST', title: 'First Captain', description: 'Led your first group', icon: 'crown', points: 15 },
    { key: 'MATCHES_10', title: 'Regular', description: 'Completed 10 matches', icon: 'muscle', points: 40 },
  ];

  for (const achievement of achievements) {
    await prisma.achievement.upsert({
      where: { key: achievement.key },
      update: {},
      create: achievement,
    });
  }

  console.log('Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
