import { prisma } from '../lib/prisma';
import { redis, CACHE_KEYS, CACHE_TTL } from '../lib/redis';
import { AppError } from '../middleware/errorHandler';

export const availabilityService = {
  async setToday(userId: string, status: 'YES' | 'NO') {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const expiresAt = new Date(today);
    expiresAt.setUTCDate(today.getUTCDate() + 1);

    const availability = await prisma.availability.upsert({
      where: { userId_date: { userId, date: today } },
      update: { status, respondedAt: new Date() },
      create: { userId, date: today, status, expiresAt },
    });

    const dateStr = today.toISOString().split('T')[0];
    await redis.setex(CACHE_KEYS.availability(userId, dateStr), CACHE_TTL.availability, status);

    return availability;
  },

  async getToday(userId: string) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const dateStr = today.toISOString().split('T')[0];

    const cached = await redis.get(CACHE_KEYS.availability(userId, dateStr));
    if (cached) return { status: cached as 'YES' | 'NO' | 'PENDING', cached: true };

    const availability = await prisma.availability.findUnique({
      where: { userId_date: { userId, date: today } },
    });
    return availability || { status: 'PENDING', date: today };
  },

  async getWeek(userId: string) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setUTCDate(start.getUTCDate() + 7);

    return prisma.availability.findMany({
      where: { userId, date: { gte: start, lt: end } },
      orderBy: { date: 'asc' },
    });
  },

  async setForDate(userId: string, date: Date, status: 'YES' | 'NO') {
    date.setUTCHours(0, 0, 0, 0);
    const expiresAt = new Date(date);
    expiresAt.setUTCDate(date.getUTCDate() + 1);

    return prisma.availability.upsert({
      where: { userId_date: { userId, date } },
      update: { status, respondedAt: new Date() },
      create: { userId, date, status, expiresAt },
    });
  },
};
