import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const users = await prisma.user.findMany({
    where: { email: { in: ['elena@demo.com', 'maria@demo.com'] } },
    include: {
      sportProfiles: { include: { sport: true } },
      availability: { where: { date: today } },
      groupMembers: {
        include: { match: { include: { sport: true } } },
      },
    },
  });

  for (const u of users) {
    console.log(`\n=== ${u.name} (${u.email}) ===`);
    console.log('Sports:', u.sportProfiles.map(s => `${s.sport.name}/${s.skillLevel}`).join(', '));
    if (u.availability.length === 0) {
      console.log('Availability TODAY (UTC):', 'NONE — checked for', today.toISOString());
      // also show all availability
      const all = await prisma.availability.findMany({ where: { userId: u.id }, orderBy: { date: 'desc' }, take: 3 });
      console.log('  All recent availability:', all.map(a => `${a.status} on ${a.date.toISOString()}`).join(', '));
    } else {
      console.log('Availability TODAY:', u.availability.map(a => `${a.status} on ${a.date.toISOString()}`).join(', '));
    }
    const activeMatches = u.groupMembers.filter(m => ['FORMING', 'CONFIRMED', 'EVENT_SET'].includes(m.match.status));
    console.log('Active matches:', activeMatches.length === 0 ? 'none' : activeMatches.map(m => `${m.match.status}/${m.match.sport.name} matchId=${m.matchId}`).join(', '));
  }

  // Check all Tennis candidates
  const sport = await prisma.sport.findUnique({ where: { name: 'Tennis' } });
  if (sport) {
    const candidates = await prisma.user.findMany({
      where: {
        availability: { some: { date: today, status: 'YES' } },
        sportProfiles: { some: { sportId: sport.id } },
        groupMembers: { none: { match: { status: { in: ['FORMING', 'CONFIRMED', 'EVENT_SET'] } } } },
      },
    });
    console.log(`\nTennis matching candidates (UTC today=${today.toISOString()}): ${candidates.length}`);
    candidates.forEach(c => console.log(' -', c.name, c.email));
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
